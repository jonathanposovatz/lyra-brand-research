"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Package,
  AlertTriangle,
  MessageSquare,
  Users,
  Mic,
  Lightbulb,
  Quote,
  BadgeCheck,
  Brain,
  HeartCrack,
  Swords,
  Share2,
  Calendar,
  Grid3X3,
  CheckSquare,
  RefreshCw,
  Loader2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CopyButton } from "@/components/shared/CopyButton";
import type {
  ResearchSection,
  ProductAndBrandData,
  CustomerPainPointsData,
  ReviewsAndSentimentData,
  ToneOfVoiceData,
  AwarenessLevelData,
  SeasonalityData,
  OrganicContentData,
} from "@/lib/types";

const ICON_MAP: Record<string, React.ElementType> = {
  Package,
  AlertTriangle,
  MessageSquare,
  Users,
  Mic,
  Lightbulb,
  Quote,
  BadgeCheck,
  Brain,
  HeartCrack,
  Swords,
  Share2,
  Calendar,
  Grid3X3,
  CheckSquare,
};

interface SummaryCardProps {
  section: ResearchSection;
  onRegenerate: () => void;
  isRegenerating: boolean;
  customVisualization?: React.ReactNode;
}

function SentimentBar({ data }: { data: ReviewsAndSentimentData }) {
  const { sentimentSplit } = data;
  if (!sentimentSplit) return null;

  const total =
    (sentimentSplit.positive || 0) +
    (sentimentSplit.neutral || 0) +
    (sentimentSplit.negative || 0);
  if (total === 0) return null;

  const pos = Math.round(((sentimentSplit.positive || 0) / total) * 100);
  const neu = Math.round(((sentimentSplit.neutral || 0) / total) * 100);
  const neg = 100 - pos - neu;

  return (
    <div className="space-y-2">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="bg-emerald-400 transition-all"
          style={{ width: `${pos}%` }}
        />
        <div
          className="bg-amber-300 transition-all"
          style={{ width: `${neu}%` }}
        />
        <div
          className="bg-rose-400 transition-all"
          style={{ width: `${neg}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
          Positiv {pos}%
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-amber-300" />
          Neutral {neu}%
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-rose-400" />
          Negativ {neg}%
        </span>
      </div>
    </div>
  );
}

function PainPointList({ data }: { data: CustomerPainPointsData }) {
  if (!data.painPoints?.length) return null;

  return (
    <ul className="space-y-1.5">
      {data.painPoints.slice(0, 5).map((p, i) => (
        <li key={i} className="flex items-start gap-2 text-sm">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
          <span className="text-foreground/80">{p.problem}</span>
        </li>
      ))}
    </ul>
  );
}

function ToneOfVoiceTags({ data }: { data: ToneOfVoiceData }) {
  return (
    <div className="space-y-3">
      {data.recurringWords?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.recurringWords.slice(0, 8).map((word, i) => (
            <Badge key={i} variant="secondary" className="text-xs">
              {word}
            </Badge>
          ))}
        </div>
      )}
      {data.exampleSentences?.length > 0 && (
        <div className="space-y-1">
          {data.exampleSentences.slice(0, 2).map((s, i) => (
            <p key={i} className="text-xs italic text-muted-foreground">
              &ldquo;{s}&rdquo;
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductHighlights({ data }: { data: ProductAndBrandData }) {
  return (
    <div className="space-y-3">
      {data.usp && (
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            USP
          </span>
          <p className="mt-0.5 text-sm font-medium text-foreground/90 leading-snug">
            {data.usp}
          </p>
        </div>
      )}
      {data.products?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.products.slice(0, 5).map((p, i) => (
            <Badge key={i} variant="outline" className="text-xs">
              {p.name}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function AwarenessLevelDisplay({ data }: { data: AwarenessLevelData }) {
  const levelColors: Record<number, string> = {
    1: "bg-red-500",
    2: "bg-orange-500",
    3: "bg-yellow-500",
    4: "bg-blue-500",
    5: "bg-emerald-500",
  };
  const color = levelColors[data.levelNumber] || "bg-muted";

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={`h-2 w-6 rounded-sm ${
                n <= data.levelNumber ? color : "bg-muted"
              }`}
            />
          ))}
        </div>
        <span className="text-xs font-medium text-foreground/80">
          Stufe {data.levelNumber}: {data.overallLevel}
        </span>
      </div>
      {data.headlineGuidance && (
        <p className="text-xs text-muted-foreground">{data.headlineGuidance}</p>
      )}
    </div>
  );
}

function SeasonalityDisplay({ data }: { data: SeasonalityData }) {
  return (
    <div className="space-y-2">
      {data.seasonalPeaks?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.seasonalPeaks.map((peak, i) => (
            <Badge key={i} variant="secondary" className="text-xs">
              {peak}
            </Badge>
          ))}
        </div>
      )}
      {data.bestTimingForAds && (
        <p className="text-xs text-muted-foreground">{data.bestTimingForAds}</p>
      )}
    </div>
  );
}

function OrganicContentDisplay({ data }: { data: OrganicContentData }) {
  return (
    <div className="space-y-2">
      {data.contentTypes?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.contentTypes.slice(0, 6).map((t, i) => (
            <Badge key={i} variant="secondary" className="text-xs">
              {t}
            </Badge>
          ))}
        </div>
      )}
      {data.ugcPresence && (
        <p className="text-xs text-muted-foreground">UGC: {data.ugcPresence}</p>
      )}
    </div>
  );
}

export function SummaryCard({
  section,
  onRegenerate,
  isRegenerating,
  customVisualization,
}: SummaryCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const Icon = ICON_MAP[section.icon] || Package;
  const hasBody = section.content && section.content.length > 0;

  // Section-specific visualizations
  const renderVisualization = () => {
    if (customVisualization) return customVisualization;
    if (!section.structuredData) return null;

    switch (section.key) {
      case "reviews-and-sentiment":
        return (
          <SentimentBar data={section.structuredData as ReviewsAndSentimentData} />
        );
      case "customer-pain-points":
        return (
          <PainPointList data={section.structuredData as CustomerPainPointsData} />
        );
      case "tone-of-voice":
        return (
          <ToneOfVoiceTags data={section.structuredData as ToneOfVoiceData} />
        );
      case "product-and-brand":
        return (
          <ProductHighlights data={section.structuredData as ProductAndBrandData} />
        );
      case "awareness-level":
        return (
          <AwarenessLevelDisplay data={section.structuredData as AwarenessLevelData} />
        );
      case "seasonality":
        return (
          <SeasonalityDisplay data={section.structuredData as SeasonalityData} />
        );
      case "organic-content-analysis":
        return (
          <OrganicContentDisplay data={section.structuredData as OrganicContentData} />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-xl glass-card overflow-hidden ${hasBody ? "cursor-pointer" : ""}`}
        onClick={hasBody ? () => setDialogOpen(true) : undefined}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Icon className="h-4 w-4 text-primary" />
            <h3 className="font-sans text-sm font-semibold">{section.title}</h3>
          </div>
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            {section.content && (
              <CopyButton text={section.content} size="icon" variant="ghost" />
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onRegenerate}
              disabled={isRegenerating}
            >
              {isRegenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pb-4 space-y-3">
          {/* Section-specific visualization (above summary for product-and-brand) */}
          {section.key === "product-and-brand" && renderVisualization()}

          {/* Summary */}
          {section.summary && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {section.summary}
            </p>
          )}

          {/* Section-specific visualization (below summary for other sections) */}
          {section.key !== "product-and-brand" && renderVisualization()}
        </div>
      </motion.div>

      {/* Full-page overlay Dialog */}
      {hasBody && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent showCloseButton={false} className="flex max-w-3xl h-[85vh] flex-col p-0 gap-0">
            <DialogHeader className="flex flex-row items-center justify-between px-6 py-4 border-b border-border/40 shrink-0">
              <div className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-primary" />
                <DialogTitle className="font-sans text-base font-semibold">
                  {section.title}
                </DialogTitle>
              </div>
              <div className="flex items-center gap-1">
                {section.content && (
                  <CopyButton text={section.content} size="icon" variant="ghost" />
                )}
                <DialogClose asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7">
                    <X className="h-4 w-4" />
                  </Button>
                </DialogClose>
              </div>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="prose-research">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 underline"
                      >
                        {children}
                      </a>
                    ),
                  }}
                >
                  {section.content}
                </ReactMarkdown>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
