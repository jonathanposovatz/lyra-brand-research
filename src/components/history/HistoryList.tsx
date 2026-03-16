"use client";

import { useState, useEffect } from "react";
import { useHistoryStore } from "@/stores/useHistoryStore";
import { HistoryItem } from "./HistoryItem";
import type { HistoryEntry } from "@/lib/types";

interface HistoryListProps {
  onLoadEntry: (entry: HistoryEntry) => void;
}

export function HistoryList({ onLoadEntry }: HistoryListProps) {
  const { filteredEntries } = useHistoryStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const entries = mounted ? filteredEntries() : [];

  if (entries.length === 0) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-xs text-muted-foreground">
          Noch keine Researches durchgeführt.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-0.5 px-1 py-1">
      {entries.map((entry) => (
        <HistoryItem key={entry.id} entry={entry} onLoad={onLoadEntry} />
      ))}
    </div>
  );
}
