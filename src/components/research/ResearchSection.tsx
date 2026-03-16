"use client";

import { useState } from "react";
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
  RefreshCw,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CopyButton } from "@/components/shared/CopyButton";
import { ChevronDown } from "lucide-react";
import type { ResearchSection as ResearchSectionType } from "@/lib/types";

const ICON_MAP: Record<string, React.ElementType> = {
  Package,
  AlertTriangle,
  MessageSquare,
  Users,
  Mic,
  Lightbulb,
  Quote,
};

interface ResearchSectionProps {
  section: ResearchSectionType;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

export function ResearchSection({
  section,
  onRegenerate,
  isRegenerating,
}: ResearchSectionProps) {
  const [isOpen, setIsOpen] = useState(!section.isCollapsed);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const Icon = ICON_MAP[section.icon] || Package;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="rounded-lg glass-card">
        <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/50 transition-colors">
          <div className="flex items-center gap-3">
            <Icon className="h-4 w-4 text-primary" />
            <span className="font-sans font-medium text-sm">
              {section.title}
            </span>
            <Badge
              variant={
                section.isLoading || isRegenerating
                  ? "outline"
                  : section.content
                    ? "secondary"
                    : "destructive"
              }
              className="text-xs"
            >
              {section.isLoading || isRegenerating
                ? "Loading..."
                : section.content
                  ? "Done"
                  : "Error"}
            </Badge>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t border-border px-4 py-4">
            {section.isLoading || isRegenerating ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[90%]" />
                <Skeleton className="h-4 w-[80%]" />
                <Skeleton className="h-4 w-[85%]" />
                <Skeleton className="h-4 w-[70%]" />
              </div>
            ) : section.content ? (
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
            ) : (
              <p className="text-sm text-muted-foreground">
                Kein Inhalt für diese Sektion verfügbar.
              </p>
            )}

            {/* Footer bar */}
            {!section.isLoading && !isRegenerating && section.content && (
              <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                <CopyButton text={section.content} label="Kopieren" />

                <Dialog
                  open={confirmRegenerate}
                  onOpenChange={setConfirmRegenerate}
                >
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <RefreshCw className="mr-1 h-4 w-4" />
                      Neu generieren
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Sektion neu generieren?</DialogTitle>
                      <DialogDescription>
                        Diese Sektion wird neu recherchiert. Die aktuelle Version
                        wird überschrieben.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button
                        variant="ghost"
                        onClick={() => setConfirmRegenerate(false)}
                      >
                        Abbrechen
                      </Button>
                      <Button
                        onClick={() => {
                          setConfirmRegenerate(false);
                          onRegenerate();
                        }}
                      >
                        Neu generieren
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            )}

            {isRegenerating && (
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Sektion wird neu generiert...
              </div>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
