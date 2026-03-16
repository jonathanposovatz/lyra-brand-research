"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/shared/CopyButton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PERSONA_ACCENT_COLORS } from "./PersonaCard";
import type { CreativeDiversityMatrixData, MatrixCell } from "@/lib/types";

const POTENTIAL_STYLES: Record<string, string> = {
  high: "bg-emerald-500/15 text-emerald-400",
  medium: "bg-amber-500/15 text-amber-400",
  low: "bg-muted text-muted-foreground",
};

// Matching border colors for persona rows
const PERSONA_ROW_COLORS = [
  "border-l-violet-400",
  "border-l-sky-400",
  "border-l-amber-400",
  "border-l-emerald-400",
  "border-l-rose-400",
];

interface DiversityMatrixProps {
  data: CreativeDiversityMatrixData;
}

export function DiversityMatrix({ data }: DiversityMatrixProps) {
  const { personas, angleTypes, matrix, minimumConcepts, highPotentialCombinations, testingPriority } = data;
  const [selectedCombo, setSelectedCombo] = useState<string | null>(null);

  if (!personas?.length || !angleTypes?.length) return null;

  const fullText = [
    "Creative Diversity Matrix",
    "",
    `Personas: ${personas.join(", ")}`,
    `Angle-Typen: ${angleTypes.join(", ")}`,
    "",
    ...personas.map((persona) => {
      const row = matrix?.[persona] || {};
      return `${persona}: ${angleTypes
        .map((angle) => {
          const cell = row[angle];
          if (!cell) return "-";
          return `#${cell.conceptNumber || "?"} (${cell.format || "?"})`;
        })
        .join(" | ")}`;
    }),
    "",
    `Mindestanzahl Konzepte: ${minimumConcepts}`,
    highPotentialCombinations?.length
      ? `Top-Kombinationen: ${highPotentialCombinations.join(", ")}`
      : "",
    testingPriority?.length
      ? `Test-Priorität: ${testingPriority.join(", ")}`
      : "",
  ]
    .filter((l) => l !== undefined)
    .join("\n");

  // Find matching matrix cells for a combination string
  const getComboExplanation = (combo: string): string => {
    // Try to find matching persona + angle in the matrix
    for (const persona of personas) {
      const row = matrix?.[persona] || {};
      for (const angle of angleTypes) {
        const cell = row[angle];
        if (!cell) continue;
        // Check if this combo references this concept
        if (
          combo.includes(persona) ||
          combo.includes(angle) ||
          combo.includes(`#${cell.conceptNumber}`)
        ) {
          return `${persona} × ${angle}: Konzept #${cell.conceptNumber} (${cell.format || "?"}) — Potenzial: ${cell.potential || "k.A."}. Diese Kombination nutzt die spezifischen Pain Points und Motivationen der Persona "${persona}" mit dem "${angle}"-Ansatz für maximale Wirkung.`;
        }
      }
    }
    return `Diese Kombination wurde als besonders wirksam identifiziert, da sie verschiedene Awareness-Level und Kreativformate optimal verbindet.`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Matrix table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground border-b border-border/40">
                Persona
              </th>
              {angleTypes.map((angle) => (
                <th
                  key={angle}
                  className="p-2 text-xs font-medium text-muted-foreground text-center border-b border-border/40"
                >
                  {angle}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {personas.map((persona, pIdx) => {
              const row = matrix?.[persona] || {};
              const rowColor = PERSONA_ROW_COLORS[pIdx % PERSONA_ROW_COLORS.length];
              return (
                <tr key={persona} className="border-b border-border/20">
                  <td className={`p-2 font-medium text-xs border-l-2 ${rowColor}`}>
                    {persona}
                  </td>
                  {angleTypes.map((angle) => {
                    const cell: MatrixCell | undefined = row[angle];
                    if (!cell) {
                      return (
                        <td key={angle} className="p-2 text-center">
                          <span className="text-muted-foreground/40">-</span>
                        </td>
                      );
                    }
                    const potentialStyle =
                      POTENTIAL_STYLES[cell.potential || "low"] || POTENTIAL_STYLES.low;
                    return (
                      <td key={angle} className="p-2 text-center">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs cursor-default ${potentialStyle}`}
                            >
                              <span className="font-semibold">
                                #{cell.conceptNumber || "?"}
                              </span>
                              {cell.format && (
                                <span className="text-[10px] opacity-80">
                                  {cell.format}
                                </span>
                              )}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">
                              Konzept #{cell.conceptNumber} &middot; {cell.format}
                              {cell.potential && ` &middot; Potenzial: ${cell.potential}`}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        {minimumConcepts > 0 && (
          <Badge variant="outline" className="text-xs">
            Mind. {minimumConcepts} Konzepte
          </Badge>
        )}
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500/40" />
          Hoch
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-amber-500/40" />
          Mittel
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-muted-foreground/40" />
          Niedrig
        </div>
      </div>

      {/* Top Combinations - clickable */}
      {highPotentialCombinations && highPotentialCombinations.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Top-Kombinationen:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {highPotentialCombinations.map((combo, i) => (
              <button
                key={i}
                onClick={() =>
                  setSelectedCombo(selectedCombo === combo ? null : combo)
                }
                className="transition-all"
              >
                <Badge
                  variant="secondary"
                  className={`text-xs cursor-pointer transition-colors hover:bg-primary/10 ${
                    selectedCombo === combo
                      ? "ring-1 ring-primary bg-primary/10"
                      : ""
                  }`}
                >
                  {combo}
                </Badge>
              </button>
            ))}
          </div>
          <AnimatePresence>
            {selectedCombo && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                  <p className="text-xs font-medium text-foreground/80 mb-1">
                    {selectedCombo}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {getComboExplanation(selectedCombo)}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {testingPriority && testingPriority.length > 0 && (
        <div className="rounded-lg border border-primary/15 bg-primary/5 p-3 space-y-2">
          <p className="text-xs font-semibold text-foreground">
            Test-Reihenfolge
          </p>
          <ol className="space-y-1.5">
            {testingPriority.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                  {i + 1}
                </span>
                <span className="text-foreground/80 leading-relaxed">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex justify-end">
        <CopyButton text={fullText} label="Matrix kopieren" variant="outline" size="sm" />
      </div>
    </motion.div>
  );
}
