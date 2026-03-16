"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CompetitorCardProps {
  name: string;
  website?: string;
  differentiator?: string;
  priceComparison?: string;
  adLibraryUrl?: string;
  index: number;
}

export function CompetitorCard({
  name,
  website,
  differentiator,
  priceComparison,
  adLibraryUrl,
  index,
}: CompetitorCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative rounded-lg liquid-glass-sm p-4 card-hover"
    >
      <div className="mb-2 flex items-start gap-3">
        {website && (
          <img
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(website)}&sz=32`}
            alt=""
            className="mt-0.5 h-6 w-6 shrink-0 rounded bg-muted object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        )}
        <div className="min-w-0 flex-1">
          <h4 className="font-sans font-semibold">{name}</h4>
          {website && (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-primary truncate block"
            >
              {website.replace(/https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </a>
          )}
        </div>
      </div>

      {differentiator && (
        <p className="mb-2 text-sm text-muted-foreground">{differentiator}</p>
      )}

      {priceComparison && (
        <Badge variant="secondary" className="mb-3 text-xs">
          {priceComparison}
        </Badge>
      )}

      {adLibraryUrl && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          asChild
        >
          <a href={adLibraryUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="mr-2 h-3 w-3" />
            Ads ansehen
          </a>
        </Button>
      )}
    </motion.div>
  );
}
