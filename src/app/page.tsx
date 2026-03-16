"use client";

import { useEffect, useCallback } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { URLInputBar } from "@/components/input/URLInputBar";
import { BrandProfileEditor } from "@/components/input/BrandProfileEditor";
import { ResearchView } from "@/components/research/ResearchView";
import { useAppStore } from "@/stores/useAppStore";
import { useResearch } from "@/hooks/useResearch";
import { toast } from "@/stores/toast-store";
import type { BrandProfile, ClaudeModel, HistoryEntry, ScrapeResponse } from "@/lib/types";

export default function Home() {
  const {
    state,
    setState,
    apiKeys,
    setBrandProfile,
    brandProfile,
    setApiKeyModalOpen,
    setCurrentResearch,
    resetForNewResearch,
    currentResearch,
  } = useAppStore();

  const { startResearch } = useResearch();

  // Open modal if Anthropic key is missing (always required)
  useEffect(() => {
    // Small delay to let Zustand persist hydrate from localStorage
    const timer = setTimeout(() => {
      const keys = useAppStore.getState().apiKeys;
      if (!keys.anthropic) {
        setApiKeyModalOpen(true);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [setApiKeyModalOpen]);

  // Handle URL submission (scraping)
  const handleUrlSubmit = useCallback(
    async (url: string) => {
      setState("scraping");

      try {
        const response = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });

        const result: ScrapeResponse = await response.json();

        const profile: BrandProfile = {
          url,
          name: result.data?.suggestedName || "",
          category: result.data?.suggestedCategory || "other",
          market: "DACH",
          priceSegment: result.data?.suggestedPriceSegment || "mid-range",
          products: result.data?.detectedProducts || [],
          description: result.data?.description || "",
          rawScrapedData: result.data?.rawScrapedData || "",
        };

        setBrandProfile(profile);
        setState("confirming");

        if (!result.success) {
          toast.info(
            result.error ||
              "Website konnte nicht analysiert werden. Bitte fülle das Profil manuell aus.",
          );
        }
      } catch {
        // Even on error, allow manual entry
        const profile: BrandProfile = {
          url,
          name: "",
          category: "other",
          market: "DACH",
          priceSegment: "mid-range",
          products: [],
          description: "",
          rawScrapedData: "",
        };

        setBrandProfile(profile);
        setState("confirming");
        toast.info(
          "Website konnte nicht analysiert werden. Bitte fülle das Profil manuell aus.",
        );
      }
    },
    [setState, setBrandProfile],
  );

  // Handle research start
  const handleStartResearch = useCallback(() => {
    if (!brandProfile) return;

    if (!brandProfile.name.trim()) {
      toast.error("Bitte gib einen Brand-Namen ein.");
      return;
    }

    startResearch(brandProfile);
  }, [brandProfile, startResearch]);

  // Handle demo
  const handleDemo = useCallback(() => {
    const demoProfile = {
      url: "https://drinkag1.com",
      name: "Athletic Greens (AG1)",
      category: "supplements" as const,
      market: "DACH" as const,
      priceSegment: "premium" as const,
      products: ["AG1"],
      description: "Premium Greens Supplement",
      rawScrapedData: "",
    };
    setBrandProfile(demoProfile);
    startResearch(demoProfile, { demo: true });
  }, [setBrandProfile, startResearch]);

  // Handle go back
  const handleGoBack = useCallback(() => {
    resetForNewResearch();
  }, [resetForNewResearch]);

  // Handle loading a history entry
  const handleLoadEntry = useCallback(
    (entry: HistoryEntry) => {
      const profile: BrandProfile = {
        url: entry.brandUrl,
        name: entry.brandName,
        category: entry.category,
        market: entry.market,
        priceSegment: entry.priceSegment,
        products: [],
        description: "",
        rawScrapedData: "",
      };

      setBrandProfile(profile);
      setCurrentResearch({
        id: entry.id,
        brandProfile: profile,
        sections: entry.sections,
        fullMarkdown: entry.fullMarkdown,
        structuredData: entry.structuredData,
        createdAt: entry.createdAt,
        tags: {
          category: entry.category,
          market: entry.market,
          priceSegment: entry.priceSegment,
        },
      });
      setState("done");
    },
    [setBrandProfile, setCurrentResearch, setState],
  );

  return (
    <AppShell onLoadEntry={handleLoadEntry}>
      <div className="space-y-6">
        {/* URL Input - only visible in idle/scraping/confirming states */}
        {(state === "idle" || state === "scraping" || state === "confirming") && (
          <URLInputBar onSubmit={handleUrlSubmit} onDemo={handleDemo} />
        )}

        {/* Brand Profile Editor - visible in "confirming" state */}
        {state === "confirming" && brandProfile && (
          <BrandProfileEditor
            scrapeFailed={!brandProfile.rawScrapedData}
            onStartResearch={handleStartResearch}
            onGoBack={handleGoBack}
          />
        )}

        {/* Research View - visible during researching and done */}
        {(state === "researching" ||
          state === "done" ||
          state === "error") && <ResearchView />}

        {/* Error retry */}
        {state === "error" && !currentResearch && (
          <div className="flex flex-col items-center gap-3 py-8">
            <p className="text-sm text-muted-foreground">
              Ein Fehler ist aufgetreten.
            </p>
            <button
              onClick={handleGoBack}
              className="text-sm text-primary hover:underline"
            >
              Neue Research starten
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
