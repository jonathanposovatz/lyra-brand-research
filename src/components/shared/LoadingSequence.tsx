"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Package,
  BadgeCheck,
  Users,
  MessageSquare,
  Swords,
  Share2,
  Lightbulb,
  Grid3X3,
  FileCheck,
  Microscope,
  Search,
  Bot,
  Brain,
  Sparkles,
} from "lucide-react";
import type { ResearchStatus } from "@/lib/types";

const DEMO_PHASES = [
  {
    label: "Website wird analysiert...",
    icon: Globe,
    color: "text-blue-400",
    duration: 3000,
  },
  {
    label: "Recherchiere Produkt & Positionierung...",
    icon: Package,
    color: "text-purple-400",
    duration: 7000,
  },
  {
    label: "Bewerte Offer-Stärke...",
    icon: BadgeCheck,
    color: "text-emerald-400",
    duration: 10000,
  },
  {
    label: "Identifiziere Buyer Personas...",
    icon: Users,
    color: "text-violet-400",
    duration: 10000,
  },
  {
    label: "Analysiere Kundenbewertungen & Pain Points...",
    icon: MessageSquare,
    color: "text-amber-400",
    duration: 10000,
  },
  {
    label: "Scanne Wettbewerbslandschaft...",
    icon: Swords,
    color: "text-green-400",
    duration: 10000,
  },
  {
    label: "Analysiere organischen Content...",
    icon: Share2,
    color: "text-sky-400",
    duration: 15000,
  },
  {
    label: "Entwickle Ad-Konzepte für Andromeda...",
    icon: Lightbulb,
    color: "text-orange-400",
    duration: 15000,
  },
  {
    label: "Erstelle Creative Diversity Matrix...",
    icon: Grid3X3,
    color: "text-rose-400",
    duration: 20000,
  },
  {
    label: "Finalisiere Research-Briefing...",
    icon: FileCheck,
    color: "text-cyan-400",
    duration: Infinity,
  },
];

const PROVIDER_PHASES: Record<
  string,
  Record<ResearchStatus["phase"], { label: string; icon: typeof Globe; color: string }>
> = {
  gemini: {
    starting: {
      label: "Gemini Deep Research wird gestartet...",
      icon: Microscope,
      color: "text-purple-400",
    },
    researching: {
      label: "Recherchiert im Internet...",
      icon: Search,
      color: "text-blue-400",
    },
    synthesizing: {
      label: "Gemini strukturiert Ergebnisse...",
      icon: Sparkles,
      color: "text-cyan-400",
    },
    completed: {
      label: "Finalisiere Dashboard...",
      icon: FileCheck,
      color: "text-green-400",
    },
    failed: {
      label: "Fehler aufgetreten",
      icon: Globe,
      color: "text-red-400",
    },
  },
  claude: {
    starting: {
      label: "Claude Research wird gestartet...",
      icon: Brain,
      color: "text-orange-400",
    },
    researching: {
      label: "Claude analysiert die Brand...",
      icon: Brain,
      color: "text-orange-400",
    },
    synthesizing: {
      label: "Claude erstellt das Briefing...",
      icon: Sparkles,
      color: "text-cyan-400",
    },
    completed: {
      label: "Finalisiere Dashboard...",
      icon: FileCheck,
      color: "text-green-400",
    },
    failed: {
      label: "Fehler aufgetreten",
      icon: Globe,
      color: "text-red-400",
    },
  },
  manus: {
    starting: {
      label: "Manus AI Agent wird gestartet...",
      icon: Bot,
      color: "text-purple-400",
    },
    researching: {
      label: "Manus recherchiert autonom...",
      icon: Search,
      color: "text-blue-400",
    },
    synthesizing: {
      label: "Claude synthetisiert Ergebnisse...",
      icon: Sparkles,
      color: "text-cyan-400",
    },
    completed: {
      label: "Finalisiere Dashboard...",
      icon: FileCheck,
      color: "text-green-400",
    },
    failed: {
      label: "Fehler aufgetreten",
      icon: Globe,
      color: "text-red-400",
    },
  },
};

interface LoadingSequenceProps {
  researchStatus?: ResearchStatus | null;
}

export function LoadingSequence({ researchStatus }: LoadingSequenceProps) {
  if (researchStatus) {
    return <ProviderLoadingSequence status={researchStatus} />;
  }

  return <DemoLoadingSequence />;
}

function DemoLoadingSequence() {
  const [currentPhase, setCurrentPhase] = useState(0);

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];
    let accumulated = 0;

    for (let i = 0; i < DEMO_PHASES.length - 1; i++) {
      accumulated += DEMO_PHASES[i].duration;
      const timer = setTimeout(() => {
        setCurrentPhase(i + 1);
      }, accumulated);
      timers.push(timer);
    }

    return () => timers.forEach(clearTimeout);
  }, []);

  const phase = DEMO_PHASES[currentPhase];
  const Icon = phase.icon;

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPhase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative">
            <Icon className={`h-8 w-8 ${phase.color}`} />
            <motion.div
              className={`absolute -right-1 -top-1 h-3 w-3 rounded-full bg-current ${phase.color}`}
              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>

          <p className="text-sm font-medium text-muted-foreground">
            {phase.label}
          </p>

          {/* Progress bar */}
          <div className="h-1 w-48 overflow-hidden rounded-full bg-accent">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{
                duration: phase.duration === Infinity ? 30 : phase.duration / 1000,
                ease: "linear",
              }}
            />
          </div>

          {/* Phase indicators */}
          <div className="flex gap-1.5 mt-2">
            {DEMO_PHASES.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                  i <= currentPhase ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ClaudeLoadingSequence({ status }: { status: ResearchStatus }) {
  const percent = status.progressPercent ?? 0;
  const currentSection = status.currentSection || "Starte...";
  const lastDone = status.progress || "";

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-5 w-full max-w-xs"
      >
        {/* Icon */}
        <div className="relative">
          <Brain className="h-8 w-8 text-orange-400" />
          <motion.div
            className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-orange-400"
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </div>

        {/* Current action */}
        <div className="flex flex-col items-center gap-1">
          <AnimatePresence mode="wait">
            <motion.p
              key={lastDone}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="text-sm font-medium text-foreground/80"
            >
              {lastDone || "Starte Research..."}
            </motion.p>
          </AnimatePresence>
          {percent > 5 && (
            <p className="text-xs text-muted-foreground">
              Nächste: {currentSection}
            </p>
          )}
        </div>

        {/* Determinate progress bar */}
        <div className="w-full space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-accent">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-400"
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground/60">
            <span>{percent}%</span>
            <span>14 Sektionen</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground/50">
          Claude Research dauert ca. 1-2 Minuten
        </p>
      </motion.div>
    </div>
  );
}

function ProviderLoadingSequence({ status }: { status: ResearchStatus }) {
  // Claude gets its own specialized loading sequence
  if (status.provider === "claude") {
    return <ClaudeLoadingSequence status={status} />;
  }

  const phases = PROVIDER_PHASES[status.provider] || PROVIDER_PHASES.gemini;
  const phase = phases[status.phase];
  const Icon = phase.icon;
  const steps: ResearchStatus["phase"][] = [
    "starting",
    "researching",
    "synthesizing",
    "completed",
  ];
  const currentIndex = steps.indexOf(status.phase);

  const providerLabel =
    status.provider === "gemini"
      ? "Gemini Deep Research"
      : "Manus AI Research";

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <AnimatePresence mode="wait">
        <motion.div
          key={status.phase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative">
            <Icon className={`h-8 w-8 ${phase.color}`} />
            <motion.div
              className={`absolute -right-1 -top-1 h-3 w-3 rounded-full bg-current ${phase.color}`}
              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>

          <div className="flex flex-col items-center gap-1">
            <p className="text-sm font-medium text-muted-foreground">
              {phase.label}
            </p>
            {status.progress && status.phase === "researching" && (
              <p className="text-xs text-muted-foreground/70">
                {status.progress}
              </p>
            )}
          </div>

          {/* Indeterminate progress bar */}
          <div className="h-1 w-48 overflow-hidden rounded-full bg-accent">
            <motion.div
              className="h-full w-1/3 rounded-full bg-primary"
              animate={{ x: ["-100%", "250%"] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>

          {/* Step indicators */}
          <div className="flex gap-1.5 mt-2">
            {steps.map((step, i) => (
              <div
                key={step}
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                  i <= currentIndex ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>

          <p className="mt-2 text-xs text-muted-foreground/50">
            {providerLabel} dauert ca.{" "}
            {status.provider === "gemini" ? "3-5" : "5-10"} Minuten
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
