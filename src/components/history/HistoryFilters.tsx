"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useHistoryStore } from "@/stores/useHistoryStore";
import type { BrandCategory } from "@/lib/types";

const CATEGORY_OPTIONS: { value: BrandCategory | "all"; label: string }[] = [
  { value: "all", label: "Alle" },
  { value: "skincare", label: "Skincare" },
  { value: "supplements", label: "Supplements" },
  { value: "fashion", label: "Fashion" },
  { value: "food", label: "Food" },
  { value: "tech", label: "Tech" },
  { value: "fitness", label: "Fitness" },
  { value: "beauty", label: "Beauty" },
  { value: "home", label: "Home" },
  { value: "pets", label: "Pets" },
  { value: "other", label: "Other" },
];

export function HistoryFilters() {
  const { searchQuery, setSearchQuery, categoryFilter, setCategoryFilter } =
    useHistoryStore();

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Suchen..."
          className="h-8 pl-8 text-xs"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        {CATEGORY_OPTIONS.map((cat) => (
          <Badge
            key={cat.value}
            variant={categoryFilter === cat.value ? "default" : "outline"}
            className="cursor-pointer text-xs"
            onClick={() => setCategoryFilter(cat.value)}
          >
            {cat.label}
          </Badge>
        ))}
      </div>
    </div>
  );
}
