"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { ExternalLink, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/shared/CopyButton";
import type { FunnelChecklistData } from "@/lib/types";

interface FunnelChecklistProps {
  data: FunnelChecklistData;
  researchId?: string;
}

function getStorageKey(researchId: string) {
  return `funnel-checklist-${researchId}`;
}

export function FunnelChecklist({ data, researchId }: FunnelChecklistProps) {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  // Load from localStorage
  useEffect(() => {
    if (!researchId) return;
    try {
      const stored = localStorage.getItem(getStorageKey(researchId));
      if (stored) {
        setCheckedItems(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, [researchId]);

  // Save to localStorage
  const updateChecked = useCallback(
    (index: number, checked: boolean) => {
      setCheckedItems((prev) => {
        const next = { ...prev, [index]: checked };
        if (researchId) {
          try {
            localStorage.setItem(getStorageKey(researchId), JSON.stringify(next));
          } catch {
            // ignore
          }
        }
        return next;
      });
    },
    [researchId]
  );

  if (!data.items?.length) return null;

  const total = data.items.length;
  const checked = Object.values(checkedItems).filter(Boolean).length;
  const progress = Math.round((checked / total) * 100);

  const fullText = data.items
    .map((item, i) => {
      const check = checkedItems[i] ? "[x]" : "[ ]";
      return `${check} ${item.label}${item.description ? ` — ${item.description}` : ""}${item.warning ? ` (Warning: ${item.warning})` : ""}`;
    })
    .join("\n");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {checked} von {total} Punkte geprüft
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Checklist items */}
      <div className="space-y-2">
        {data.items.map((item, i) => (
          <label
            key={i}
            className={`flex items-start gap-3 rounded-lg p-3 transition-colors cursor-pointer ${
              checkedItems[i]
                ? "bg-primary/5 opacity-70"
                : "liquid-glass-sm hover:bg-accent/30"
            }`}
          >
            <input
              type="checkbox"
              checked={!!checkedItems[i]}
              onChange={(e) => updateChecked(i, e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border/60 text-primary accent-primary shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-start gap-2">
                <span
                  className={`text-sm font-medium ${
                    checkedItems[i] ? "line-through text-muted-foreground" : ""
                  }`}
                >
                  {item.label}
                </span>
                {item.warning && (
                  <Badge
                    variant="outline"
                    className="shrink-0 text-[10px] border-amber-500/40 text-amber-400 gap-0.5"
                  >
                    <AlertTriangle className="h-2.5 w-2.5" />
                    {item.warning}
                  </Badge>
                )}
              </div>
              {item.description && (
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
              )}
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80"
                  onClick={(e) => e.stopPropagation()}
                >
                  Testen
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </label>
        ))}
      </div>

      {/* Benchmarks */}
      {data.benchmarks && (
        <p className="text-xs text-muted-foreground/60 italic">
          {data.benchmarks}
        </p>
      )}

      <div className="flex justify-end">
        <CopyButton text={fullText} label="Checkliste kopieren" variant="outline" size="sm" />
      </div>
    </motion.div>
  );
}
