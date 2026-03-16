"use client";

import { useHistoryStore } from "@/stores/useHistoryStore";
import { useAppStore } from "@/stores/useAppStore";
import { HistoryList } from "@/components/history/HistoryList";
import { HistoryFilters } from "@/components/history/HistoryFilters";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Trash2, FlaskConical, Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import type { HistoryEntry } from "@/lib/types";

interface SidebarProps {
  onLoadEntry: (entry: HistoryEntry) => void;
}

export function Sidebar({ onLoadEntry }: SidebarProps) {
  const { entries, clearAll } = useHistoryStore();
  const { setApiKeyModalOpen } = useAppStore();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-border/40 bg-card/40 backdrop-blur-sm">
      {/* App branding */}
      <div className="flex h-14 items-center gap-2.5 border-b border-border/40 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
          <FlaskConical className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-tight">
            Lyra Research
          </h1>
        </div>
      </div>

      {/* Research History section */}
      <div className="px-4 pt-5 pb-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Research History
        </span>
      </div>

      <div className="px-3">
        <HistoryFilters />
      </div>

      <div className="mx-4 my-2 border-t border-border/30" />

      <ScrollArea className="flex-1">
        <HistoryList onLoadEntry={onLoadEntry} />
      </ScrollArea>

      {entries.length > 0 && (
        <>
          <div className="mx-4 border-t border-border/30" />
          <div className="p-2">
            <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
              <DialogTrigger asChild>
                <button className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                  Alle l&ouml;schen
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Alle Eintr&auml;ge l&ouml;schen?</DialogTitle>
                  <DialogDescription>
                    Alle gespeicherten Researches werden unwiderruflich gel&ouml;scht.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="ghost"
                    onClick={() => setConfirmClear(false)}
                  >
                    Abbrechen
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      clearAll();
                      setConfirmClear(false);
                    }}
                  >
                    Alle l&ouml;schen
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </>
      )}

      {/* Bottom actions */}
      <div className="border-t border-border/30 p-2 space-y-0.5">
        <button
          onClick={() => setApiKeyModalOpen(true)}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Settings className="h-3.5 w-3.5" />
          Einstellungen
        </button>
      </div>
    </aside>
  );
}
