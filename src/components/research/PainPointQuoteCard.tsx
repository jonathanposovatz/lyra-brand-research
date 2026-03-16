"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/shared/CopyButton";

interface PainPointQuoteCardProps {
  quote: string;
  source?: string;
  persona?: string;
  reason?: string;
  index: number;
}

export function PainPointQuoteCard({
  quote,
  source,
  persona,
  reason,
  index,
}: PainPointQuoteCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative rounded-lg liquid-glass-sm p-4 card-hover"
    >
      <Quote className="mb-2 h-5 w-5 text-primary/40" />

      <p className="mb-3 text-sm italic leading-relaxed text-foreground/80">
        &ldquo;{quote}&rdquo;
      </p>

      <div className="flex flex-wrap gap-1.5 mb-2">
        {source && (
          <Badge variant="secondary" className="font-mono text-xs">
            {source}
          </Badge>
        )}
        {persona && (
          <Badge className="text-xs bg-violet-500/15 text-violet-400 border-0">
            {persona}
          </Badge>
        )}
      </div>

      {reason && (
        <p className="text-xs text-muted-foreground">{reason}</p>
      )}

      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <CopyButton text={quote} size="icon" variant="ghost" />
      </div>
    </motion.div>
  );
}
