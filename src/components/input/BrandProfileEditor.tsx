"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, ArrowLeft, Rocket, AlertCircle, Microscope, Bot, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/stores/useAppStore";
import type { BrandCategory, ClaudeModel, PriceSegment } from "@/lib/types";

const CATEGORIES: { value: BrandCategory; label: string }[] = [
  { value: "skincare", label: "Skincare" },
  { value: "supplements", label: "Supplements" },
  { value: "fashion", label: "Fashion" },
  { value: "food", label: "Food & Beverages" },
  { value: "tech", label: "Tech" },
  { value: "fitness", label: "Fitness" },
  { value: "beauty", label: "Beauty" },
  { value: "home", label: "Home & Living" },
  { value: "pets", label: "Pets" },
  { value: "other", label: "Other" },
];

const PRICE_SEGMENTS: { value: PriceSegment; label: string }[] = [
  { value: "budget", label: "Budget" },
  { value: "mid-range", label: "Mid-Range" },
  { value: "premium", label: "Premium" },
  { value: "luxury", label: "Luxury" },
];

interface BrandProfileEditorProps {
  scrapeFailed: boolean;
  onStartResearch: () => void;
  onGoBack: () => void;
}

export function BrandProfileEditor({
  scrapeFailed,
  onStartResearch,
  onGoBack,
}: BrandProfileEditorProps) {
  const { brandProfile, updateBrandProfile, provider, setProvider, claudeModel, setClaudeModel } = useAppStore();
  const [newProduct, setNewProduct] = useState("");

  if (!brandProfile) return null;

  const addProduct = () => {
    if (newProduct.trim() && !brandProfile.products.includes(newProduct.trim())) {
      updateBrandProfile({
        products: [...brandProfile.products, newProduct.trim()],
      });
      setNewProduct("");
    }
  };

  const removeProduct = (product: string) => {
    updateBrandProfile({
      products: brandProfile.products.filter((p) => p !== product),
    });
  };

  const canStart = brandProfile.name.trim().length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="glass-card border-none">
        <CardHeader>
          <CardTitle className="font-sans text-lg">Brand-Profil</CardTitle>
          {scrapeFailed && (
            <div className="flex items-center gap-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Website konnte nicht analysiert werden – bitte manuell ausfüllen.
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Brand Name */}
          <div className="space-y-2">
            <Label htmlFor="brand-name">Brand Name *</Label>
            <Input
              id="brand-name"
              value={brandProfile.name}
              onChange={(e) => updateBrandProfile({ name: e.target.value })}
              placeholder="z.B. NIVEA"
              className="font-medium"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Category */}
            <div className="space-y-2">
              <Label>Kategorie</Label>
              <Select
                value={brandProfile.category}
                onValueChange={(value: BrandCategory) =>
                  updateBrandProfile({ category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Market — fixed to DACH */}
            <div className="space-y-2">
              <Label>Zielmarkt</Label>
              <Input value="DACH" disabled className="bg-muted/50" />
            </div>
          </div>

          {/* Price Segment */}
          <div className="space-y-2">
            <Label>Preissegment</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {PRICE_SEGMENTS.map((seg) => (
                <Button
                  key={seg.value}
                  variant={
                    brandProfile.priceSegment === seg.value
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  className="text-xs"
                  onClick={() =>
                    updateBrandProfile({ priceSegment: seg.value })
                  }
                >
                  {seg.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Products */}
          <div className="space-y-2">
            <Label>Erkannte Produkte</Label>
            <div className="flex flex-wrap gap-2">
              {brandProfile.products.map((product) => (
                <Badge
                  key={product}
                  variant="secondary"
                  className="gap-1 pr-1"
                >
                  {product}
                  <button
                    onClick={() => removeProduct(product)}
                    className="ml-1 rounded-full p-0.5 hover:bg-muted"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newProduct}
                onChange={(e) => setNewProduct(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addProduct();
                  }
                }}
                placeholder="Produkt hinzufügen..."
                className="text-sm"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={addProduct}
                disabled={!newProduct.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Research Provider Toggle */}
          <div className="space-y-2">
            <Label>Research-Provider</Label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setProvider("claude")}
                className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors ${
                  provider === "claude"
                    ? "border-primary bg-primary/10"
                    : "border-border/40 bg-card/40 hover:border-border"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Brain className={`h-4 w-4 ${provider === "claude" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-sm font-medium">Claude</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  ~1-2 Min · Nur Claude
                </span>
              </button>
              <button
                type="button"
                onClick={() => setProvider("gemini")}
                className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors ${
                  provider === "gemini"
                    ? "border-primary bg-primary/10"
                    : "border-border/40 bg-card/40 hover:border-border"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Microscope className={`h-4 w-4 ${provider === "gemini" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-sm font-medium">Gemini</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  ~3-5 Min · Nur Gemini
                </span>
              </button>
              <button
                type="button"
                onClick={() => setProvider("manus")}
                className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors ${
                  provider === "manus"
                    ? "border-primary bg-primary/10"
                    : "border-border/40 bg-card/40 hover:border-border"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Bot className={`h-4 w-4 ${provider === "manus" ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="text-sm font-medium">Manus AI</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  ~5-10 Min · Manus + Claude
                </span>
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              {provider === "claude"
                ? "Claude macht Research + Strukturierung in einem Schritt. Nur Anthropic Key nötig."
                : provider === "gemini"
                  ? "Gemini macht Deep Research + Strukturierung. Nur Gemini Key nötig."
                  : "Manus recherchiert, Claude strukturiert. Beide Keys nötig."}
            </p>
          </div>

          {/* Claude Model Selector — only for providers that use Claude */}
          {provider !== "gemini" && (
          <div className="space-y-2">
            <Label>Claude Modell</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setClaudeModel("claude-sonnet-4-6")}
                className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors ${
                  claudeModel === "claude-sonnet-4-6"
                    ? "border-primary bg-primary/10"
                    : "border-border/40 bg-card/40 hover:border-border"
                }`}
              >
                <span className="text-sm font-medium">Sonnet 4.6</span>
                <span className="text-xs text-muted-foreground">
                  Schnell & günstig · ~$0.30
                </span>
              </button>
              <button
                type="button"
                onClick={() => setClaudeModel("claude-opus-4-6")}
                className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors ${
                  claudeModel === "claude-opus-4-6"
                    ? "border-primary bg-primary/10"
                    : "border-border/40 bg-card/40 hover:border-border"
                }`}
              >
                <span className="text-sm font-medium">Opus 4.6</span>
                <span className="text-xs text-muted-foreground">
                  Tiefere Analyse · ~$1.50
                </span>
              </button>
            </div>
          </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onGoBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              URL ändern
            </Button>
            <Button onClick={onStartResearch} disabled={!canStart}>
              {provider === "manus" ? (
                <Bot className="mr-2 h-4 w-4" />
              ) : provider === "claude" ? (
                <Brain className="mr-2 h-4 w-4" />
              ) : (
                <Rocket className="mr-2 h-4 w-4" />
              )}
              {provider === "claude"
                ? "Claude Research starten"
                : provider === "manus"
                  ? "Manus Research starten"
                  : "Gemini Research starten"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
