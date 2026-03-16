"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useHistoryStore } from "@/stores/useHistoryStore";
import type { HistoryEntry } from "@/lib/types";

interface HistoryItemProps {
  entry: HistoryEntry;
  onLoad: (entry: HistoryEntry) => void;
}

export function HistoryItem({ entry, onLoad }: HistoryItemProps) {
  const { removeEntry } = useHistoryStore();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const formattedDate = new Date(entry.createdAt).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });

  return (
    <>
      <div
        className="group flex cursor-pointer items-start gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-accent/50"
        onClick={() => onLoad(entry)}
      >
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium">{entry.brandName}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {entry.category}
            </Badge>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {entry.market}
            </Badge>
            <span className="text-[10px] text-muted-foreground">
              {formattedDate}
            </span>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={(e) => {
            e.stopPropagation();
            setConfirmDelete(true);
          }}
        >
          <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
        </Button>
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eintrag löschen?</DialogTitle>
            <DialogDescription>
              Die Research für &ldquo;{entry.brandName}&rdquo; wird unwiderruflich
              gelöscht.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Abbrechen
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                removeEntry(entry.id);
                setConfirmDelete(false);
              }}
            >
              Löschen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
