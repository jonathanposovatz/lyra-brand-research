"use client";

import { motion } from "framer-motion";
import { Search, BarChart3, Target } from "lucide-react";
import { SummaryCard } from "./SummaryCard";
import { DashboardSection } from "./DashboardSection";
import { ResearchSection as ResearchSectionComponent } from "./ResearchSection";
import { CompetitorCard } from "./CompetitorCard";
import { AdConceptCard } from "./AdConceptCard";
import { PainPointQuoteCard } from "./PainPointQuoteCard";
import { PersonaCard } from "./PersonaCard";
import { DiversityMatrix } from "./DiversityMatrix";
import { FunnelChecklist } from "./FunnelChecklist";
import {
  SECTION_GROUPS,
  type ResearchSection,
  type ResearchSectionKey,
  type CompetitorLandscapeData,
  type AdAngleOpportunitiesData,
  type PainPointQuotesData,
  type BuyerPersonasData,
  type CreativeDiversityMatrixData,
  type FunnelChecklistData,
  type OfferAssessmentData,
} from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/stores/useAppStore";

const GROUP_ICONS: Record<string, React.ElementType> = {
  Search,
  BarChart3,
  Target,
};

interface DashboardGridProps {
  sections: ResearchSection[];
  onRegenerate: (key: ResearchSectionKey) => void;
  regeneratingKey: ResearchSectionKey | null;
}

function getSectionByKey(
  sections: ResearchSection[],
  key: ResearchSectionKey
): ResearchSection | undefined {
  return sections.find((s) => s.key === key);
}

const OFFER_RATING_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  strong: { bg: "bg-emerald-500/15", text: "text-emerald-400", label: "Stark" },
  medium: { bg: "bg-amber-500/15", text: "text-amber-400", label: "Mittel" },
  weak: { bg: "bg-red-500/15", text: "text-red-400", label: "Schwach" },
};

const RATING_ORDER: Record<string, number> = { strong: 0, medium: 1, weak: 2 };

function OfferCriteriaList({ data }: { data: OfferAssessmentData }) {
  if (!data.criteria?.length) return null;
  const sorted = [...data.criteria].sort(
    (a, b) => (RATING_ORDER[a.rating] ?? 1) - (RATING_ORDER[b.rating] ?? 1)
  );
  return (
    <div className="space-y-2">
      {sorted.map((c, i) => {
        const style = OFFER_RATING_STYLES[c.rating] || OFFER_RATING_STYLES.medium;
        return (
          <div key={i} className="flex items-start gap-2 text-sm">
            <Badge className={`shrink-0 text-[10px] px-1.5 py-0 border-0 ${style.bg} ${style.text}`}>
              {style.label}
            </Badge>
            <div>
              <span className="font-medium text-foreground/80">{c.name}</span>
              {c.explanation && (
                <span className="text-muted-foreground"> — {c.explanation}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DashboardGrid({
  sections,
  onRegenerate,
  regeneratingKey,
}: DashboardGridProps) {
  const researchId = useAppStore((s) => s.currentResearch?.id);

  // Check if we have structured data — if not, fall back to old rendering
  const hasStructuredData = sections.some((s) => s.structuredData);

  if (!hasStructuredData) {
    return (
      <div className="space-y-3">
        {sections.map((section) => (
          <ResearchSectionComponent
            key={section.key}
            section={section}
            onRegenerate={() => onRegenerate(section.key)}
            isRegenerating={regeneratingKey === section.key}
          />
        ))}
      </div>
    );
  }

  // Render a section based on its key — custom rendering for special sections
  const renderSection = (sectionKey: ResearchSectionKey) => {
    const section = getSectionByKey(sections, sectionKey);
    if (!section) return null;

    switch (sectionKey) {
      case "competitor-landscape": {
        const data = section.structuredData as CompetitorLandscapeData | undefined;
        return (
          <DashboardSection
            key={sectionKey}
            section={section}
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
            hideAnalysis
          >
            {data?.competitors?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {data.competitors.map((comp, i) => (
                  <CompetitorCard key={i} index={i} {...comp} />
                ))}
              </div>
            ) : null}
          </DashboardSection>
        );
      }

      case "buyer-personas": {
        const data = section.structuredData as BuyerPersonasData | undefined;
        return (
          <DashboardSection
            key={sectionKey}
            section={section}
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
          >
            {data?.personas?.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {data.personas.map((persona, i) => (
                  <PersonaCard key={i} index={i} persona={persona} />
                ))}
              </div>
            ) : null}
          </DashboardSection>
        );
      }

      case "offer-assessment": {
        const data = section.structuredData as OfferAssessmentData | undefined;
        return (
          <SummaryCard
            key={sectionKey}
            section={section}
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
            customVisualization={data ? <OfferCriteriaList data={data} /> : undefined}
          />
        );
      }

      case "ad-angle-opportunities": {
        const data = section.structuredData as AdAngleOpportunitiesData | undefined;
        return (
          <DashboardSection
            key={sectionKey}
            section={section}
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
            hideAnalysis
          >
            {data?.concepts?.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {data.concepts.map((concept, i) => (
                  <AdConceptCard key={i} index={i} {...concept} />
                ))}
              </div>
            ) : null}
          </DashboardSection>
        );
      }

      case "creative-diversity-matrix": {
        const data = section.structuredData as CreativeDiversityMatrixData | undefined;
        return (
          <DashboardSection
            key={sectionKey}
            section={section}
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
            hideAnalysis
          >
            {data ? <DiversityMatrix data={data} /> : null}
          </DashboardSection>
        );
      }

      case "pain-point-quotes": {
        const data = section.structuredData as PainPointQuotesData | undefined;
        return (
          <DashboardSection
            key={sectionKey}
            section={section}
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
          >
            {data?.quotes?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {data.quotes.map((q, i) => (
                  <PainPointQuoteCard key={i} index={i} {...q} />
                ))}
              </div>
            ) : null}
          </DashboardSection>
        );
      }

      case "funnel-checklist": {
        const data = section.structuredData as FunnelChecklistData | undefined;
        return (
          <DashboardSection
            key={sectionKey}
            section={section}
            hideAnalysis
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
          >
            {data ? <FunnelChecklist data={data} researchId={researchId} /> : null}
          </DashboardSection>
        );
      }

      // Default: SummaryCard for all other sections
      default:
        return (
          <SummaryCard
            key={sectionKey}
            section={section}
            onRegenerate={() => onRegenerate(sectionKey)}
            isRegenerating={regeneratingKey === sectionKey}
          />
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ staggerChildren: 0.05 }}
      className="space-y-8"
    >
      {SECTION_GROUPS.map((group) => {
        const GroupIcon = GROUP_ICONS[group.icon] || Search;
        const groupSections = group.sections.filter((key) =>
          getSectionByKey(sections, key)
        );
        if (groupSections.length === 0) return null;

        // Determine layout: sections that get SummaryCard go in a 2-col grid,
        // sections with custom rendering (cards/tables) go full-width
        const summaryKeys = new Set<ResearchSectionKey>([
          "product-and-brand",
          "offer-assessment",
          "awareness-level",
          "customer-pain-points",
          "reviews-and-sentiment",
          "tone-of-voice",
          "organic-content-analysis",
          "seasonality",
        ]);

        const pairedSections: ResearchSectionKey[] = [];
        const fullWidthSections: ResearchSectionKey[] = [];

        for (const key of groupSections) {
          if (summaryKeys.has(key)) {
            pairedSections.push(key);
          } else {
            fullWidthSections.push(key);
          }
        }

        return (
          <div key={group.key} className="space-y-4">
            {/* Group heading */}
            <div className="flex items-center gap-2 pt-2">
              <GroupIcon className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </h2>
              <div className="flex-1 h-px bg-border/40" />
            </div>

            {/* Summary cards in responsive grid */}
            {pairedSections.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                {pairedSections.map((key) => renderSection(key))}
              </div>
            )}

            {/* Full-width sections */}
            {fullWidthSections.map((key) => renderSection(key))}
          </div>
        );
      })}
    </motion.div>
  );
}
