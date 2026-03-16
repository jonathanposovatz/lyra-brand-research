import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import type { BrandCategory, HistoryEntry } from "@/lib/types";

// Custom storage that catches quota errors
const safeLocalStorage: PersistStorage<Pick<HistoryStore, "entries">> = {
  getItem: (name) => {
    try {
      const raw = localStorage.getItem(name);
      return raw ? (JSON.parse(raw) as StorageValue<Pick<HistoryStore, "entries">>) : null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch {
      // localStorage full — trim to 10 entries and retry
      try {
        if (value.state?.entries?.length > 5) {
          value.state.entries = value.state.entries.slice(0, 10);
          localStorage.setItem(name, JSON.stringify(value));
        }
      } catch {
        // Give up silently
      }
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

interface HistoryStore {
  entries: HistoryEntry[];
  addEntry: (entry: HistoryEntry) => void;
  removeEntry: (id: string) => void;
  clearAll: () => void;
  getEntry: (id: string) => HistoryEntry | undefined;

  // Filter
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  categoryFilter: BrandCategory | "all";
  setCategoryFilter: (cat: BrandCategory | "all") => void;
  filteredEntries: () => HistoryEntry[];
}

const MAX_ENTRIES = 50;

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      entries: [],

      addEntry: (entry) =>
        set((s) => {
          const updated = [entry, ...s.entries];
          if (updated.length > MAX_ENTRIES) {
            updated.pop();
          }
          return { entries: updated };
        }),

      removeEntry: (id) =>
        set((s) => ({
          entries: s.entries.filter((e) => e.id !== id),
        })),

      clearAll: () => set({ entries: [] }),

      getEntry: (id) => get().entries.find((e) => e.id === id),

      // Filter
      searchQuery: "",
      setSearchQuery: (query) => set({ searchQuery: query }),
      categoryFilter: "all",
      setCategoryFilter: (cat) => set({ categoryFilter: cat }),

      filteredEntries: () => {
        const { entries, searchQuery, categoryFilter } = get();
        return entries.filter((entry) => {
          const matchesSearch =
            !searchQuery ||
            entry.brandName
              .toLowerCase()
              .includes(searchQuery.toLowerCase()) ||
            entry.brandUrl.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesCategory =
            categoryFilter === "all" || entry.category === categoryFilter;
          return matchesSearch && matchesCategory;
        });
      },
    }),
    {
      name: "brand-research-history",
      storage: safeLocalStorage,
      partialize: (state) => ({ entries: state.entries }),
    }
  )
);
