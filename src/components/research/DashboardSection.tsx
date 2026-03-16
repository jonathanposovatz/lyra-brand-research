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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CopyButton } from "@/components/shared/CopyButton";
import type { ResearchSection } from "@/lib/types";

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

interface DashboardSectionProps {
  section: ResearchSection;
  onRegenerate: () => void;
  isRegenerating: boolean;
  children: React.ReactNode;
  hideAnalysis?: boolean;
}

export function DashboardSection({
  section,
  onRegenerate,
  isRegenerating,
  children,
  hideAnalysis = false,
}: DashboardSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const Icon = ICON_MAP[section.icon] || Package;
  const hasBody = section.content && section.content.length > 0;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl glass-card overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Icon className="h-4 w-4 text-primary" />
            <h3 className="font-sans text-sm font-semibold">{section.title}</h3>
          </div>
          <div className="flex items-center gap-1">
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

        {/* Summary */}
        {section.summary && (
          <p className="px-4 pb-2 text-sm text-muted-foreground leading-relaxed">
            {section.summary}
          </p>
        )}

        {/* Card grid */}
        <div className="px-4 pb-4">{children}</div>

        {/* Click to open full analysis */}
        {hasBody && !hideAnalysis && (
          <div className="px-4 pb-3">
            <button
              onClick={() => setDialogOpen(true)}
              className="text-xs text-primary hover:text-primary/80 transition-colors"
            >
              Vollständige Analyse anzeigen
            </button>
          </div>
        )}
      </motion.div>

      {/* Full-page overlay Dialog */}
      {hasBody && !hideAnalysis && (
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
