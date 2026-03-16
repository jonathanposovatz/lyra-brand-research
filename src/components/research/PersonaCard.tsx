"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/shared/CopyButton";
import type { BuyerPersonaInfo } from "@/lib/types";

const AWARENESS_COLORS: Record<string, { bg: string; text: string }> = {
  unaware: { bg: "bg-red-500/15", text: "text-red-400" },
  "problem-aware": { bg: "bg-orange-500/15", text: "text-orange-400" },
  "solution-aware": { bg: "bg-yellow-500/15", text: "text-yellow-400" },
  "product-aware": { bg: "bg-blue-500/15", text: "text-blue-400" },
  "most-aware": { bg: "bg-emerald-500/15", text: "text-emerald-400" },
};

export const PERSONA_ACCENT_COLORS = [
  "border-l-violet-400",
  "border-l-sky-400",
  "border-l-amber-400",
  "border-l-emerald-400",
  "border-l-rose-400",
];

function getAwarenessStyle(level?: string) {
  if (!level) return null;
  const key = level.toLowerCase().replace(/\s+/g, "-");
  return AWARENESS_COLORS[key] || null;
}

interface PersonaCardProps {
  persona: BuyerPersonaInfo;
  index: number;
}

export function PersonaCard({ persona, index }: PersonaCardProps) {
  const accentColor = PERSONA_ACCENT_COLORS[index % PERSONA_ACCENT_COLORS.length];
  const awarenessStyle = getAwarenessStyle(persona.awarenessLevel);

  const fullText = [
    `Persona: ${persona.name}`,
    persona.demographics && `Demografisch: ${persona.demographics}`,
    persona.coreMotivation && `Kernmotivation: ${persona.coreMotivation}`,
    persona.mainPainPoint && `Pain Point: ${persona.mainPainPoint}`,
    persona.purchaseBarrier && `Kaufbarriere: ${persona.purchaseBarrier}`,
    persona.awarenessLevel && `Awareness: ${persona.awarenessLevel}`,
    persona.tonOfVoice && `Tonfall: ${persona.tonOfVoice}`,
    persona.informationSources?.length &&
      `Informationsquellen: ${persona.informationSources.join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`group relative rounded-lg liquid-glass-sm p-4 card-hover border-l-[3px] ${accentColor}`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h4 className="font-sans font-semibold">{persona.name}</h4>
          {persona.demographics && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {persona.demographics}
            </p>
          )}
        </div>
        {persona.awarenessLevel && awarenessStyle && (
          <Badge
            className={`shrink-0 text-xs font-medium ${awarenessStyle.bg} ${awarenessStyle.text} border-0`}
          >
            {persona.awarenessLevel}
          </Badge>
        )}
      </div>

      <div className="space-y-2.5 text-sm">
        {persona.coreMotivation && (
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              Kernmotivation
            </span>
            <p className="text-foreground/80">{persona.coreMotivation}</p>
          </div>
        )}

        {persona.mainPainPoint && (
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              Pain Point
            </span>
            <p className="text-foreground/80">{persona.mainPainPoint}</p>
          </div>
        )}

        {persona.purchaseBarrier && (
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              Kaufbarriere
            </span>
            <p className="text-foreground/80">{persona.purchaseBarrier}</p>
          </div>
        )}

        {persona.tonOfVoice && (
          <p className="text-xs italic text-muted-foreground/70">
            Tonfall: {persona.tonOfVoice}
          </p>
        )}

        {persona.informationSources && persona.informationSources.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {persona.informationSources.map((src, i) => (
              <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">
                {src}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <CopyButton text={fullText} size="icon" variant="ghost" />
      </div>
    </motion.div>
  );
}
