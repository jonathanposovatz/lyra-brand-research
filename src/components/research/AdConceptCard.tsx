"use client";

import { motion } from "framer-motion";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/shared/CopyButton";

const AWARENESS_COLORS: Record<string, { bg: string; text: string }> = {
  unaware: { bg: "bg-red-500/15", text: "text-red-400" },
  "problem-aware": { bg: "bg-orange-500/15", text: "text-orange-400" },
  "solution-aware": { bg: "bg-yellow-500/15", text: "text-yellow-400" },
  "product-aware": { bg: "bg-blue-500/15", text: "text-blue-400" },
  "most-aware": { bg: "bg-emerald-500/15", text: "text-emerald-400" },
};

function getAwarenessStyle(level?: string) {
  if (!level) return null;
  const key = level.toLowerCase().replace(/\s+/g, "-");
  return AWARENESS_COLORS[key] || null;
}

const FUNNEL_STAGES: Record<string, { label: string; color: string }> = {
  tofu: { label: "TOF", color: "bg-sky-500/15 text-sky-400" },
  mofu: { label: "MOF", color: "bg-amber-500/15 text-amber-400" },
  bofu: { label: "BOF", color: "bg-emerald-500/15 text-emerald-400" },
};

function inferFunnelStage(awarenessLevel?: string): { label: string; color: string } | null {
  if (!awarenessLevel) return null;
  const key = awarenessLevel.toLowerCase().replace(/\s+/g, "-");
  if (key === "unaware" || key === "problem-aware") return FUNNEL_STAGES.tofu;
  if (key === "solution-aware") return FUNNEL_STAGES.mofu;
  if (key === "product-aware" || key === "most-aware") return FUNNEL_STAGES.bofu;
  return null;
}

interface AdConceptCardProps {
  name: string;
  type?: string;
  targetPersona?: string;
  awarenessLevel?: string;
  hookLine?: string;
  visualHook?: string;
  coreMessage?: string;
  whyThisWorks?: string;
  suggestedFormat?: string;
  index: number;
}

export function AdConceptCard({
  name,
  type,
  targetPersona,
  awarenessLevel,
  hookLine,
  visualHook,
  coreMessage,
  whyThisWorks,
  suggestedFormat,
  index,
}: AdConceptCardProps) {
  const awarenessStyle = getAwarenessStyle(awarenessLevel);
  const funnelStage = inferFunnelStage(awarenessLevel);

  const fullText = [
    `Concept: ${name}`,
    type && `Type: ${type}`,
    targetPersona && `Persona: ${targetPersona}`,
    awarenessLevel && `Awareness: ${awarenessLevel}`,
    funnelStage && `Funnel: ${funnelStage.label}`,
    hookLine && `Hook: ${hookLine}`,
    visualHook && `Visual: ${visualHook}`,
    coreMessage && `Message: ${coreMessage}`,
    whyThisWorks && `Why: ${whyThisWorks}`,
    suggestedFormat && `Format: ${suggestedFormat}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative rounded-lg liquid-glass-sm p-4 card-hover"
    >
      {/* Title */}
      <h4 className="mb-2 pr-8 font-sans font-semibold">{name}</h4>

      {/* Badges row */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {type && (
          <Badge variant="secondary" className="font-mono text-xs">
            {type}
          </Badge>
        )}
        {awarenessLevel && awarenessStyle && (
          <Badge className={`text-xs border-0 ${awarenessStyle.bg} ${awarenessStyle.text}`}>
            {awarenessLevel}
          </Badge>
        )}
        {funnelStage && (
          <Badge className={`text-xs border-0 font-semibold ${funnelStage.color}`}>
            {funnelStage.label}
          </Badge>
        )}
        {suggestedFormat && (
          <Badge variant="outline" className="text-xs text-muted-foreground">
            {suggestedFormat}
          </Badge>
        )}
      </div>

      {targetPersona && (
        <Badge className="mb-2 text-xs bg-violet-500/15 text-violet-400 border-0">
          {targetPersona}
        </Badge>
      )}

      {hookLine && (
        <p className="mb-2 text-base font-semibold text-primary leading-snug">
          &ldquo;{hookLine}&rdquo;
        </p>
      )}

      {visualHook && (
        <p className="mb-2 flex items-start gap-1.5 text-xs italic text-muted-foreground">
          <Eye className="mt-0.5 h-3 w-3 shrink-0 text-primary/60" />
          Visuell: {visualHook}
        </p>
      )}

      {coreMessage && (
        <p className="mb-3 text-sm text-muted-foreground leading-relaxed">
          {coreMessage}
        </p>
      )}

      {whyThisWorks && (
        <p className="text-xs italic text-muted-foreground/70">
          {whyThisWorks}
        </p>
      )}

      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <CopyButton text={fullText} size="icon" variant="ghost" />
      </div>
    </motion.div>
  );
}
