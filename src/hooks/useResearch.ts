"use client";

import { useCallback, useRef } from "react";
import { useAppStore } from "@/stores/useAppStore";
import {
  parseJsonToSections,
  validateStructuredData,
  generateFullMarkdown,
} from "@/lib/parser";
import { useHistoryStore } from "@/stores/useHistoryStore";
import type {
  BrandProfile,
  ResearchResult,
  StructuredResearchData,
} from "@/lib/types";
import { toast } from "@/stores/toast-store";

const POLL_INTERVAL = 10_000;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useResearch() {
  const {
    apiKeys,
    claudeModel,
    setCurrentResearch,
    setState,
    setResearchStatus,
  } = useAppStore();
  const { addEntry } = useHistoryStore();
  const abortRef = useRef<AbortController | null>(null);

  // Shared: finalize research result from structured data
  const finalizeResearch = useCallback(
    (brandProfile: BrandProfile, structuredData: StructuredResearchData) => {
      const sections = parseJsonToSections(structuredData);
      const fullMarkdown = generateFullMarkdown(brandProfile, sections);
      const researchId = crypto.randomUUID();

      const result: ResearchResult = {
        id: researchId,
        brandProfile,
        sections,
        fullMarkdown,
        structuredData,
        createdAt: new Date().toISOString(),
        tags: {
          category: brandProfile.category,
          market: brandProfile.market,
          priceSegment: brandProfile.priceSegment,
        },
      };

      setCurrentResearch(result);
      setState("done");
      toast.success("Research abgeschlossen!");

      addEntry({
        id: researchId,
        brandName: brandProfile.name,
        brandUrl: brandProfile.url,
        category: brandProfile.category,
        market: brandProfile.market,
        priceSegment: brandProfile.priceSegment,
        createdAt: new Date().toISOString(),
        sections,
        fullMarkdown,
        structuredData,
      });
    },
    [setCurrentResearch, setState, addEntry],
  );

  // Shared: Claude synthesis step
  const synthesize = useCallback(
    async (
      brandProfile: BrandProfile,
      rawMarkdown: string,
      signal: AbortSignal,
    ): Promise<StructuredResearchData> => {
      const response = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandProfile,
          rawMarkdown,
          anthropicKey: apiKeys.anthropic,
          claudeModel,
        }),
        signal,
      });

      if (!response.ok) {
        let errorMsg = `Synthesis fehlgeschlagen: HTTP ${response.status}`;
        try {
          const errorData = await response.json();
          if (errorData.raw) console.error("Claude raw output:", errorData.raw);
          if (errorData.error) errorMsg = errorData.error;
        } catch {
          // Response wasn't JSON
        }
        throw new Error(errorMsg);
      }

      // Read streamed text response
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Kein Response-Stream verfügbar.");

      const decoder = new TextDecoder();
      let fullText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
      }

      // Check for in-band error
      if (fullText.includes("__STREAM_ERROR__:")) {
        const errorStart = fullText.indexOf("__STREAM_ERROR__:") + "__STREAM_ERROR__:".length;
        throw new Error(fullText.slice(errorStart).trim() || "Stream-Fehler bei Synthese.");
      }

      // Parse JSON
      let jsonText = fullText.trim();
      if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
      }

      let rawJson;
      try {
        rawJson = JSON.parse(jsonText);
      } catch {
        console.error("Synthesis raw output (first 500 chars):", jsonText.slice(0, 500));
        throw new Error("Claude hat kein valides JSON zurückgegeben. Bitte versuche es erneut.");
      }

      const structuredData = validateStructuredData(rawJson);

      if (!structuredData) {
        throw new Error(
          "Claude hat eine ungültige Datenstruktur zurückgegeben. Bitte versuche es erneut.",
        );
      }

      return structuredData;
    },
    [apiKeys.anthropic, claudeModel],
  );

  // Gemini Deep Research flow
  const startGeminiResearch = useCallback(
    async (brandProfile: BrandProfile) => {
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;

      try {
        // Step 1: Start Deep Research (background stream, returns jobId immediately)
        setResearchStatus({
          provider: "gemini",
          phase: "starting",
        });

        const startResponse = await fetch("/api/deep-research/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brandProfile,
            apiKey: apiKeys.gemini,
          }),
          signal,
        });

        if (!startResponse.ok) {
          const errorData = await startResponse.json();
          throw new Error(
            errorData.error || `HTTP ${startResponse.status}`,
          );
        }

        const { jobId } = await startResponse.json();

        setResearchStatus({
          provider: "gemini",
          phase: "researching",
          progress: "Deep Research läuft... (kann einige Minuten dauern)",
        });

        // Step 2: Poll in-memory store for completion
        let rawMarkdown: string | undefined;

        while (true) {
          if (signal.aborted) return;
          await wait(POLL_INTERVAL);
          if (signal.aborted) return;

          const statusResponse = await fetch(
            `/api/deep-research/status/${jobId}`,
            { signal },
          );

          if (!statusResponse.ok) {
            const errorData = await statusResponse.json();
            throw new Error(
              errorData.error ||
                `Polling fehlgeschlagen: HTTP ${statusResponse.status}`,
            );
          }

          const statusData = await statusResponse.json();

          if (statusData.status === "completed") {
            rawMarkdown = statusData.rawMarkdown;
            break;
          }

          if (statusData.status === "failed") {
            throw new Error(
              statusData.error || "Gemini Deep Research ist fehlgeschlagen. Bitte versuche es erneut.",
            );
          }

          setResearchStatus({
            provider: "gemini",
            phase: "researching",
            progress: "Recherchiert im Internet...",
          });
        }

        if (!rawMarkdown) {
          throw new Error("Deep Research hat kein Ergebnis geliefert.");
        }

        // Step 3: Gemini synthesis (streamed via /api/synthesize)
        setResearchStatus({
          provider: "gemini",
          phase: "synthesizing",
          rawMarkdown,
          progress: "Gemini strukturiert Ergebnisse...",
        });

        const synthResponse = await fetch("/api/synthesize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brandProfile,
            rawMarkdown,
            geminiKey: apiKeys.gemini,
            synthesisProvider: "gemini",
          }),
          signal,
        });

        if (!synthResponse.ok) {
          let errorMsg = `Synthesis fehlgeschlagen: HTTP ${synthResponse.status}`;
          try {
            const errorData = await synthResponse.json();
            if (errorData.error) errorMsg = errorData.error;
          } catch {
            // Response wasn't JSON
          }
          throw new Error(errorMsg);
        }

        // Read streamed synthesis response
        const synthReader = synthResponse.body?.getReader();
        if (!synthReader) throw new Error("Kein Response-Stream verfügbar.");

        const synthDecoder = new TextDecoder();
        let synthText = "";
        while (true) {
          const { done, value } = await synthReader.read();
          if (done) break;
          synthText += synthDecoder.decode(value, { stream: true });
        }

        // Check for in-band error
        if (synthText.includes("__STREAM_ERROR__:")) {
          const errorStart = synthText.indexOf("__STREAM_ERROR__:") + "__STREAM_ERROR__:".length;
          throw new Error(synthText.slice(errorStart).trim() || "Stream-Fehler bei Gemini Synthese.");
        }

        // Parse JSON
        let jsonText = synthText.trim();
        if (jsonText.startsWith("```")) {
          jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
        }

        let rawJson;
        try {
          rawJson = JSON.parse(jsonText);
        } catch {
          console.error("Gemini synthesis raw (first 500 chars):", jsonText.slice(0, 500));
          throw new Error("Gemini hat kein valides JSON zurückgegeben. Bitte versuche es erneut.");
        }

        const structuredData = validateStructuredData(rawJson);
        if (!structuredData) {
          throw new Error("Gemini hat eine ungültige Datenstruktur zurückgegeben. Bitte versuche es erneut.");
        }

        setResearchStatus(null);
        finalizeResearch(brandProfile, structuredData);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          setResearchStatus(null);
          return;
        }

        const errorMsg =
          error instanceof Error ? error.message : String(error);
        console.error("Gemini Research error:", errorMsg);
        setResearchStatus(null);
        setState("error");
        toast.error(errorMsg || "Fehler bei der Gemini Research.");
      }
    },
    [
      apiKeys.gemini,
      setState,
      setResearchStatus,
      finalizeResearch,
    ],
  );

  // Manus AI Research flow
  const startManusResearch = useCallback(
    async (brandProfile: BrandProfile) => {
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;

      try {
        // Step 1: Start Manus task
        setResearchStatus({
          provider: "manus",
          phase: "starting",
        });

        const startResponse = await fetch("/api/manus-research/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brandProfile,
            manusKey: apiKeys.manus,
          }),
          signal,
        });

        if (!startResponse.ok) {
          const errorData = await startResponse.json();
          throw new Error(
            errorData.error || `HTTP ${startResponse.status}`,
          );
        }

        const { taskId } = await startResponse.json();

        setResearchStatus({
          provider: "manus",
          phase: "researching",
          taskId,
          progress: "Manus AI Agent gestartet...",
        });

        // Step 2: Poll for completion
        let rawMarkdown: string | undefined;

        while (true) {
          if (signal.aborted) return;
          await wait(POLL_INTERVAL);
          if (signal.aborted) return;

          const statusResponse = await fetch(
            `/api/manus-research/status/${taskId}?manusKey=${encodeURIComponent(apiKeys.manus!)}`,
            { signal },
          );

          if (!statusResponse.ok) {
            const errorData = await statusResponse.json();
            throw new Error(
              errorData.error ||
                `Polling fehlgeschlagen: HTTP ${statusResponse.status}`,
            );
          }

          const statusData = await statusResponse.json();

          if (statusData.status === "completed") {
            rawMarkdown = statusData.rawMarkdown;
            break;
          }

          if (statusData.status === "failed") {
            throw new Error(
              "Manus AI Research ist fehlgeschlagen. Bitte versuche es erneut.",
            );
          }

          setResearchStatus({
            provider: "manus",
            phase: "researching",
            taskId,
            progress: "Manus recherchiert autonom...",
          });
        }

        if (!rawMarkdown) {
          throw new Error("Manus AI hat kein Ergebnis geliefert.");
        }

        // Step 3: Claude synthesis
        setResearchStatus({
          provider: "manus",
          phase: "synthesizing",
          rawMarkdown,
          progress: "Claude synthetisiert Ergebnisse...",
        });

        const structuredData = await synthesize(
          brandProfile,
          rawMarkdown,
          signal,
        );

        setResearchStatus(null);
        finalizeResearch(brandProfile, structuredData);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          setResearchStatus(null);
          return;
        }

        const errorMsg =
          error instanceof Error ? error.message : String(error);
        console.error("Manus Research error:", errorMsg);
        setResearchStatus(null);
        setState("error");
        toast.error(errorMsg || "Fehler bei der Manus Research.");
      }
    },
    [
      apiKeys.manus,
      setState,
      setResearchStatus,
      synthesize,
      finalizeResearch,
    ],
  );

  // Section keys in the order Claude generates them, with labels
  const CLAUDE_SECTIONS = [
    { key: '"productAndBrand"', label: "Produkt & Brand" },
    { key: '"offerAssessment"', label: "Offer-Bewertung" },
    { key: '"buyerPersonas"', label: "Buyer Personas" },
    { key: '"awarenessLevel"', label: "Awareness Level" },
    { key: '"customerPainPoints"', label: "Pain Points" },
    { key: '"reviewsAndSentiment"', label: "Bewertungen & Sentiment" },
    { key: '"competitorLandscape"', label: "Wettbewerbslandschaft" },
    { key: '"toneOfVoice"', label: "Tone of Voice" },
    { key: '"organicContentAnalysis"', label: "Content-Analyse" },
    { key: '"seasonality"', label: "Saisonalität" },
    { key: '"adAngleOpportunities"', label: "Ad-Konzepte" },
    { key: '"creativeDiversityMatrix"', label: "Diversity Matrix" },
    { key: '"painPointQuotes"', label: "Pain-Point-Zitate" },
    { key: '"funnelChecklist"', label: "Funnel-Checkliste" },
  ];

  // Claude-only flow — streaming to prevent timeout
  const startClaudeResearch = useCallback(
    async (brandProfile: BrandProfile) => {
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;

      try {
        setResearchStatus({
          provider: "claude",
          phase: "starting",
          progress: "Claude Research wird gestartet...",
          progressPercent: 0,
        });

        const response = await fetch("/api/claude-research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brandProfile,
            anthropicKey: apiKeys.anthropic,
            claudeModel,
          }),
          signal,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `HTTP ${response.status}`,
          );
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("Kein Response-Stream verfügbar.");

        const decoder = new TextDecoder();
        let fullText = "";
        let lastDetectedSection = -1;

        setResearchStatus({
          provider: "claude",
          phase: "researching",
          progress: "Claude analysiert die Brand...",
          progressPercent: 2,
          currentSection: "Produkt & Brand",
        });

        // Read the stream chunk by chunk
        let streamDone = false;
        while (!streamDone) {
          let readResult;
          try {
            readResult = await reader.read();
          } catch (readErr) {
            // Stream read error — might be network or connection issue
            throw new Error(
              `Stream-Verbindung unterbrochen: ${readErr instanceof Error ? readErr.message : String(readErr)}`,
            );
          }

          const { done, value } = readResult;
          if (done) {
            streamDone = true;
            break;
          }

          fullText += decoder.decode(value, { stream: true });

          // Detect which section Claude is currently writing
          for (let i = lastDetectedSection + 1; i < CLAUDE_SECTIONS.length; i++) {
            if (fullText.includes(CLAUDE_SECTIONS[i].key)) {
              lastDetectedSection = i;
              const percent = Math.round(((i + 1) / CLAUDE_SECTIONS.length) * 95) + 2;
              const nextLabel = i + 1 < CLAUDE_SECTIONS.length
                ? CLAUDE_SECTIONS[i + 1].label
                : "Finalisierung";
              setResearchStatus({
                provider: "claude",
                phase: "researching",
                progress: CLAUDE_SECTIONS[i].label,
                progressPercent: percent,
                currentSection: nextLabel,
              });
            }
          }
        }

        // Check for in-band error marker from the API route
        if (fullText.includes("__STREAM_ERROR__:")) {
          const errorStart = fullText.indexOf("__STREAM_ERROR__:") + "__STREAM_ERROR__:".length;
          const streamError = fullText.slice(errorStart).trim();
          throw new Error(streamError || "Stream-Fehler beim Generieren.");
        }

        setResearchStatus({
          provider: "claude",
          phase: "researching",
          progress: "JSON wird verarbeitet...",
          progressPercent: 98,
          currentSection: "Finalisierung",
        });

        // Extract JSON from streamed text
        let jsonText = fullText.trim();
        if (jsonText.startsWith("```")) {
          jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
        }

        let rawJson;
        try {
          rawJson = JSON.parse(jsonText);
        } catch {
          console.error("Claude raw output (first 500 chars):", jsonText.slice(0, 500));
          throw new Error(
            "Claude hat kein valides JSON zurückgegeben. Bitte versuche es erneut.",
          );
        }

        const structuredData = validateStructuredData(rawJson);

        if (!structuredData) {
          throw new Error(
            "Claude hat eine ungültige Datenstruktur zurückgegeben. Bitte versuche es erneut.",
          );
        }

        setResearchStatus(null);
        finalizeResearch(brandProfile, structuredData);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          setResearchStatus(null);
          return;
        }

        const errorMsg =
          error instanceof Error ? error.message : String(error);
        console.error("Claude Research error:", errorMsg);
        setResearchStatus(null);
        setState("error");
        toast.error(errorMsg || "Fehler bei der Claude Research.");
      }
    },
    [
      apiKeys.anthropic,
      claudeModel,
      setState,
      setResearchStatus,
      finalizeResearch,
    ],
  );

  // Demo flow — simulates provider phases with mock data
  const startDemoResearch = useCallback(
    async (brandProfile: BrandProfile) => {
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;
      const provider = useAppStore.getState().provider;

      try {
        // Phase 1: Starting
        setResearchStatus({
          provider,
          phase: "starting",
        });
        await wait(1500);
        if (signal.aborted) {
          setResearchStatus(null);
          return;
        }

        // Phase 2: Researching
        const researchingMsg =
          provider === "claude"
            ? "Claude analysiert die Brand..."
            : provider === "gemini"
              ? "Deep Research gestartet..."
              : "Manus AI Agent gestartet...";
        setResearchStatus({
          provider,
          phase: "researching",
          progress: researchingMsg,
        });
        await wait(3000);
        if (signal.aborted) {
          setResearchStatus(null);
          return;
        }

        const progressMsg =
          provider === "claude"
            ? "Claude erstellt das Briefing..."
            : provider === "gemini"
              ? "Recherchiert im Internet..."
              : "Manus recherchiert autonom...";
        setResearchStatus({
          provider,
          phase: "researching",
          progress: progressMsg,
        });
        await wait(3000);
        if (signal.aborted) {
          setResearchStatus(null);
          return;
        }

        // Phase 3: Synthesizing
        setResearchStatus({
          provider,
          phase: "synthesizing",
          progress: provider === "gemini"
            ? "Gemini strukturiert Ergebnisse..."
            : provider === "claude"
              ? "Claude strukturiert Ergebnisse..."
              : "Claude synthetisiert Ergebnisse...",
        });

        // Fetch mock data from demo endpoint
        const response = await fetch("/api/research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brandProfile,
            apiKey: null,
            demo: true,
          }),
          signal,
        });

        if (!response.ok)
          throw new Error("Demo-Daten konnten nicht geladen werden.");

        const rawJson = await response.json();
        const structuredData = validateStructuredData(rawJson);

        if (!structuredData) throw new Error("Demo-Daten ungültig.");

        setResearchStatus(null);
        finalizeResearch(brandProfile, structuredData);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          setResearchStatus(null);
          return;
        }
        setResearchStatus(null);
        setState("error");
        toast.error(
          error instanceof Error ? error.message : "Demo-Fehler.",
        );
      }
    },
    [setState, setResearchStatus, finalizeResearch],
  );

  // Main entry point
  const startResearch = useCallback(
    async (
      brandProfile: BrandProfile,
      options?: { demo?: boolean },
    ) => {
      const isDemo = options?.demo === true;
      const provider = useAppStore.getState().provider;

      if (!isDemo) {
        if (provider === "claude") {
          // Claude-only mode: only Anthropic key needed
          if (!apiKeys.anthropic) {
            useAppStore.getState().setApiKeyModalOpen(true);
            toast.error("Bitte Anthropic API Key eingeben.");
            return;
          }
        } else if (provider === "gemini") {
          // Gemini-only mode: only Gemini key needed
          if (!apiKeys.gemini) {
            useAppStore.getState().setApiKeyModalOpen(true);
            toast.error("Bitte Gemini API Key eingeben.");
            return;
          }
        } else {
          // Manus: need Manus key + Anthropic key for synthesis
          if (!apiKeys.manus) {
            useAppStore.getState().setApiKeyModalOpen(true);
            toast.error("Bitte Manus API Key eingeben.");
            return;
          }

          if (!apiKeys.anthropic) {
            useAppStore.getState().setApiKeyModalOpen(true);
            toast.error("Bitte Anthropic API Key eingeben (für Claude Synthesis).");
            return;
          }
        }
      }

      setState("researching");

      if (isDemo) {
        await startDemoResearch(brandProfile);
      } else if (provider === "claude") {
        await startClaudeResearch(brandProfile);
      } else if (provider === "gemini") {
        await startGeminiResearch(brandProfile);
      } else {
        await startManusResearch(brandProfile);
      }
    },
    [
      apiKeys,
      setState,
      startClaudeResearch,
      startGeminiResearch,
      startManusResearch,
      startDemoResearch,
    ],
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setResearchStatus(null);
  }, [setResearchStatus]);

  return { startResearch, abort };
}
