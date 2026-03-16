"use client";

import { TopBar } from "./TopBar";
import { ApiKeyModal } from "@/components/shared/ApiKeyModal";
import { Aurora } from "@/components/ui/aurora";
import type { HistoryEntry } from "@/lib/types";

interface AppShellProps {
  children: React.ReactNode;
  onLoadEntry: (entry: HistoryEntry) => void;
}

export function AppShell({ children, onLoadEntry }: AppShellProps) {
  return (
    <div className="bento-outer flex h-screen flex-col overflow-hidden">
      {/* Aurora background */}
      <div className="fixed inset-0 -z-10 opacity-30 pointer-events-none">
        <Aurora
          colorStops={["#5227FF", "#7cff67", "#5227FF"]}
          amplitude={0.8}
          blend={0.6}
          speed={0.5}
          baseColor="#f5f4f0"
        />
      </div>

      <div className="m-3 flex flex-1 flex-col overflow-hidden bento-shell">
        <TopBar onLoadEntry={onLoadEntry} />
        <main className="flex-1 overflow-y-auto bg-background/60 backdrop-blur-sm">
          <div className="mx-auto max-w-[1400px] px-6 py-8 md:px-8">
            {children}
          </div>
        </main>
      </div>
      <ApiKeyModal />
    </div>
  );
}
