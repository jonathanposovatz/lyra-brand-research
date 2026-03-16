"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Loader2, Play } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

interface URLInputBarProps {
  onSubmit: (url: string) => void;
  onDemo?: () => void;
}

export function URLInputBar({ onSubmit, onDemo }: URLInputBarProps) {
  const { state } = useAppStore();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const isIdle = state === "idle";
  const isScraping = state === "scraping";
  const isDisabled = state === "researching" || state === "done";

  const validateUrl = (value: string): boolean => {
    if (!value.trim()) {
      setError("Bitte gib eine URL ein.");
      return false;
    }

    let testUrl = value.trim();
    if (!testUrl.startsWith("http://") && !testUrl.startsWith("https://")) {
      testUrl = `https://${testUrl}`;
    }

    try {
      new URL(testUrl);
      setError("");
      return true;
    } catch {
      setError("Bitte gib eine gültige URL ein.");
      return false;
    }
  };

  const handleSubmit = () => {
    if (validateUrl(url)) {
      let submitUrl = url.trim();
      if (
        !submitUrl.startsWith("http://") &&
        !submitUrl.startsWith("https://")
      ) {
        submitUrl = `https://${submitUrl}`;
      }
      onSubmit(submitUrl);
    }
  };

  return (
    <motion.div
      layout
      className={`w-full ${isIdle ? "flex min-h-[60vh] flex-col items-center justify-center" : ""}`}
    >
      {isIdle && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col items-center gap-3"
        >
          <h1
            className="font-sans text-5xl font-bold tracking-tight bg-clip-text text-transparent pb-1 leading-tight"
            style={{
              backgroundImage: "linear-gradient(135deg, #16a34a, #22c55e, #4ade80)",
            }}
          >
            Lyra Research
          </h1>
          <p className="text-sm text-muted-foreground">
            Gib eine Brand-URL ein um eine Ad-Research zu starten
          </p>
        </motion.div>
      )}

      <div className={`${isIdle ? "mx-auto w-full max-w-lg" : "w-full"}`}>
        <div className="flex w-full items-center rounded-xl border border-border bg-background shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring/20">
          <Search className="ml-4 h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="url"
            placeholder="Brand URL"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError("");
            }}
            onBlur={() => {
              if (url) validateUrl(url);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isScraping && !isDisabled) {
                handleSubmit();
              }
            }}
            disabled={isDisabled}
            className="h-12 flex-1 bg-transparent px-3 font-mono text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
          />
          <button
            onClick={handleSubmit}
            disabled={isScraping || isDisabled || !url.trim()}
            className="m-1.5 flex h-9 items-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed"
            style={{ backgroundColor: "#000000" }}
          >
            {isScraping ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analysiere...
              </>
            ) : (
              "Analysieren"
            )}
          </button>
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-sm text-destructive"
          >
            {error}
          </motion.p>
        )}
      </div>

      {isIdle && onDemo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 flex justify-center"
        >
          <button
            onClick={onDemo}
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Play className="h-3 w-3" />
            Demo ausprobieren
          </button>
        </motion.div>
      )}

    </motion.div>
  );
}
