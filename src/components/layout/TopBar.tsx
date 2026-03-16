"use client";

import { useState } from "react";
import { Plus, Settings, History, Trash2, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAppStore } from "@/stores/useAppStore";
import { useHistoryStore } from "@/stores/useHistoryStore";
import { HistoryList } from "@/components/history/HistoryList";
import { HistoryFilters } from "@/components/history/HistoryFilters";
import type { HistoryEntry } from "@/lib/types";

interface TopBarProps {
  onLoadEntry: (entry: HistoryEntry) => void;
}

export function TopBar({ onLoadEntry }: TopBarProps) {
  const { state, resetForNewResearch, setApiKeyModalOpen, theme, toggleTheme } = useAppStore();
  const { entries, clearAll } = useHistoryStore();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const showNewResearch = state !== "idle";

  const handleLoadEntry = (entry: HistoryEntry) => {
    setHistoryOpen(false);
    onLoadEntry(entry);
  };

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/40 bg-card/40 px-4 backdrop-blur-sm">
      {/* Left: Branding */}
      <div className="flex items-center gap-2.5">
        <img
          src="/admkrs-logo.png"
          alt="ADMKRS"
          className="h-8 w-8 rounded-lg object-cover"
        />
        <h1 className="text-sm font-semibold tracking-tight">ADMKRS <span className="font-normal text-muted-foreground">| Lyra Research</span></h1>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* History Sheet */}
        <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <History className="h-3.5 w-3.5" />
              History
              {entries.length > 0 && (
                <span className="ml-0.5 rounded-full bg-primary/10 px-1.5 text-[10px] font-medium">
                  {entries.length}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[320px] sm:max-w-[320px] p-0">
            <SheetHeader className="px-4 pt-4 pb-2">
              <SheetTitle className="text-sm">Research History</SheetTitle>
              <SheetDescription className="text-xs">
                Vergangene Researches laden
              </SheetDescription>
            </SheetHeader>

            <div className="px-3 pb-2">
              <HistoryFilters />
            </div>

            <div className="mx-4 border-t border-border/30" />

            <ScrollArea className="flex-1">
              <HistoryList onLoadEntry={handleLoadEntry} />
            </ScrollArea>

            {entries.length > 0 && (
              <>
                <div className="mx-4 border-t border-border/30" />
                <div className="p-2">
                  <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
                    <DialogTrigger asChild>
                      <button className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                        Alle löschen
                      </button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Alle Einträge löschen?</DialogTitle>
                        <DialogDescription>
                          Alle gespeicherten Researches werden unwiderruflich gelöscht.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                          Abbrechen
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => {
                            clearAll();
                            setConfirmClear(false);
                          }}
                        >
                          Alle löschen
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>

        {/* Dark Mode Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={toggleTheme}
        >
          {theme === "light" ? (
            <Moon className="h-3.5 w-3.5" />
          ) : (
            <Sun className="h-3.5 w-3.5" />
          )}
        </Button>

        {/* Settings */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setApiKeyModalOpen(true)}
        >
          <Settings className="h-3.5 w-3.5" />
        </Button>

        {/* New Research */}
        {showNewResearch && (
          <Button size="sm" onClick={resetForNewResearch}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Neue Research
          </Button>
        )}
      </div>
    </header>
  );
}
