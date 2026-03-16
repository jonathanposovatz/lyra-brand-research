"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { DashboardGrid } from "./DashboardGrid";
import { ExportButtons } from "@/components/export/ExportButtons";
import { LoadingSequence } from "@/components/shared/LoadingSequence";
import type { ResearchSectionKey, AnySectionData } from "@/lib/types";
import { toast } from "@/stores/toast-store";

export function ResearchView() {
  const {
    state,
    currentResearch,
    brandProfile,
    apiKeys,
    claudeModel,
    researchStatus,
    updateSectionStructuredData,
    setSectionLoading,
  } = useAppStore();
  const [regeneratingKey, setRegeneratingKey] =
    useState<ResearchSectionKey | null>(null);

  const isResearching = state === "researching";
  const isDone = state === "done";

  const handleRegenerate = async (sectionKey: ResearchSectionKey) => {
    if (!brandProfile || !apiKeys.anthropic || !currentResearch) {
      if (!apiKeys.anthropic) {
        useAppStore.getState().setApiKeyModalOpen(true);
        toast.error("Bitte Anthropic API Key eingeben.");
      }
      return;
    }

    setRegeneratingKey(sectionKey);
    setSectionLoading(sectionKey, true);

    // Build context from other sections
    const existingContext = currentResearch.sections
      .filter((s) => s.key !== sectionKey && s.content)
      .map((s) => `### ${s.title}\n${s.content}`)
      .join("\n\n");

    try {
      const response = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandProfile,
          sectionKey,
          existingContext,
          anthropicKey: apiKeys.anthropic,
          claudeModel,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Fehler bei der Regenerierung.");
      }

      const result = await response.json();
      const sectionData = result.data as AnySectionData;

      if (sectionData) {
        updateSectionStructuredData(sectionKey, sectionData);
      }

      setSectionLoading(sectionKey, false);
      toast.success("Sektion aktualisiert");
    } catch (error) {
      setSectionLoading(sectionKey, false);
      toast.error(
        error instanceof Error
          ? error.message
          : "Fehler bei der Regenerierung.",
      );
    } finally {
      setRegeneratingKey(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      {/* Header */}
      {brandProfile && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(brandProfile.url)}&sz=64`}
              alt=""
              className="h-10 w-10 rounded-lg bg-muted object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            <div>
              <h2 className="font-sans text-2xl font-bold tracking-tight">
                {brandProfile.name}
              </h2>
              <a
                href={brandProfile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
              >
                {brandProfile.url}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {isDone && currentResearch && (
            <ExportButtons research={currentResearch} />
          )}
        </div>
      )}

      {/* Loading state */}
      {isResearching && (
        <LoadingSequence researchStatus={researchStatus} />
      )}

      {/* Dashboard */}
      {currentResearch && (
        <DashboardGrid
          sections={currentResearch.sections}
          onRegenerate={handleRegenerate}
          regeneratingKey={regeneratingKey}
        />
      )}
    </motion.div>
  );
}
