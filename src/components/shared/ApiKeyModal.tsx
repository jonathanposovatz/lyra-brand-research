"use client";

import { useState, useEffect } from "react";
import { KeyRound, ExternalLink, Eye, EyeOff, Sun, Moon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/stores/useAppStore";
import { toast } from "@/stores/toast-store";
import type { ClaudeModel } from "@/lib/types";

interface KeyFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  helpUrl: string;
  helpText: string;
  required?: boolean;
}

function KeyField({
  id,
  label,
  placeholder,
  value,
  onChange,
  helpUrl,
  helpText,
  required,
}: KeyFieldProps) {
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm">
        {label}
        {required && (
          <span className="ml-1 text-xs text-muted-foreground">
            (erforderlich)
          </span>
        )}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={showKey ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pr-10 font-mono text-sm"
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0 h-full px-3"
          onClick={() => setShowKey(!showKey)}
        >
          {showKey ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
      </div>
      <a
        href={helpUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-primary hover:underline"
      >
        <ExternalLink className="h-3 w-3" />
        {helpText}
      </a>
    </div>
  );
}

export function ApiKeyModal() {
  const {
    apiKeyModalOpen,
    setApiKeyModalOpen,
    apiKeys,
    setApiKeys,
    claudeModel,
    setClaudeModel,
    theme,
    toggleTheme,
  } = useAppStore();

  const [geminiKey, setGeminiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [manusKey, setManusKey] = useState("");
  const [selectedModel, setSelectedModel] = useState<ClaudeModel>(claudeModel);

  // Sync with store when modal opens
  useEffect(() => {
    if (apiKeyModalOpen) {
      setGeminiKey(apiKeys.gemini || "");
      setAnthropicKey(apiKeys.anthropic || "");
      setManusKey(apiKeys.manus || "");
      setSelectedModel(claudeModel);
    }
  }, [apiKeyModalOpen, apiKeys, claudeModel]);

  const handleSave = () => {
    const trimmedGemini = geminiKey.trim();
    const trimmedAnthropic = anthropicKey.trim();
    const trimmedManus = manusKey.trim();

    // Validate Gemini format if provided
    if (
      trimmedGemini &&
      (!trimmedGemini.startsWith("AIza") || trimmedGemini.length < 30)
    ) {
      toast.error(
        "Ungültiges Gemini Key-Format. Keys beginnen mit 'AIza...'.",
      );
      return;
    }

    // Validate Anthropic format if provided
    if (trimmedAnthropic && !trimmedAnthropic.startsWith("sk-ant-")) {
      toast.error(
        "Ungültiges Anthropic Key-Format. Keys beginnen mit 'sk-ant-...'.",
      );
      return;
    }

    // Update store (Zustand persist saves to localStorage automatically)
    setApiKeys({
      gemini: trimmedGemini || null,
      anthropic: trimmedAnthropic || null,
      manus: trimmedManus || null,
    });
    setClaudeModel(selectedModel);

    setApiKeyModalOpen(false);
    toast.success("API Keys gespeichert!");
  };

  return (
    <Dialog open={apiKeyModalOpen} onOpenChange={setApiKeyModalOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-sans">
            <KeyRound className="h-5 w-5 text-primary" />
            API Keys & Modell
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Konfiguriere die API Keys für die Research-Provider und das
            Claude-Modell für die Synthese.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Anthropic (always required) */}
          <KeyField
            id="anthropic-key"
            label="Anthropic API Key"
            placeholder="sk-ant-..."
            value={anthropicKey}
            onChange={setAnthropicKey}
            helpUrl="https://console.anthropic.com/settings/keys"
            helpText="API Key bei Anthropic Console erstellen"
            required
          />

          {/* Claude Model */}
          <div className="space-y-1.5">
            <Label className="text-sm">Claude Modell</Label>
            <Select
              value={selectedModel}
              onValueChange={(v) => setSelectedModel(v as ClaudeModel)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="claude-sonnet-4-6">
                  Claude Sonnet 4.6 (Empfohlen)
                </SelectItem>
                <SelectItem value="claude-opus-4-6">
                  Claude Opus 4.6 (Premium)
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Sonnet ist schneller und günstiger. Opus liefert tiefere Analysen.
            </p>
          </div>

          <div className="border-t border-border/40 pt-4" />

          {/* Gemini */}
          <KeyField
            id="gemini-key"
            label="Gemini API Key"
            placeholder="AIza..."
            value={geminiKey}
            onChange={setGeminiKey}
            helpUrl="https://aistudio.google.com/apikey"
            helpText="API Key bei Google AI Studio erstellen"
          />

          {/* Manus */}
          <KeyField
            id="manus-key"
            label="Manus AI API Key"
            placeholder="Key eingeben..."
            value={manusKey}
            onChange={setManusKey}
            helpUrl="https://manus.im/settings"
            helpText="API Key bei Manus.im erstellen"
          />

          <div className="border-t border-border/40 pt-4" />

          {/* Dark Mode */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm">Erscheinungsbild</Label>
              <p className="text-xs text-muted-foreground">
                {theme === "light" ? "Light Mode aktiv" : "Dark Mode aktiv"}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "light" ? (
                <Moon className="mr-1.5 h-3.5 w-3.5" />
              ) : (
                <Sun className="mr-1.5 h-3.5 w-3.5" />
              )}
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Alle Keys werden nur lokal in deinem Browser gespeichert und nie an
            unsere Server gesendet.
          </p>

          <Button onClick={handleSave} className="w-full">
            Speichern
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
