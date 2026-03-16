import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppState,
  BrandProfile,
  ResearchStatus,
  ResearchProvider,
  ClaudeModel,
  ApiKeys,
  ResearchResult,
  ResearchSectionKey,
  AnySectionData,
} from "@/lib/types";
import { generateMarkdownForSection } from "@/lib/parser";

type Theme = "light" | "dark";

interface AppStore {
  // App State
  state: AppState;
  setState: (state: AppState) => void;

  // API Keys (all providers + Claude model)
  apiKeys: ApiKeys;
  setApiKeys: (keys: Partial<ApiKeys>) => void;
  claudeModel: ClaudeModel;
  setClaudeModel: (model: ClaudeModel) => void;

  // Research Provider
  provider: ResearchProvider;
  setProvider: (provider: ResearchProvider) => void;

  // Brand Profile (nach Scraping, vor Research)
  brandProfile: BrandProfile | null;
  setBrandProfile: (profile: BrandProfile) => void;
  updateBrandProfile: (updates: Partial<BrandProfile>) => void;

  // Research
  currentResearch: ResearchResult | null;
  setCurrentResearch: (result: ResearchResult) => void;
  updateSection: (key: ResearchSectionKey, content: string) => void;
  updateSectionStructuredData: (
    key: ResearchSectionKey,
    data: AnySectionData,
  ) => void;
  setSectionLoading: (key: ResearchSectionKey, isLoading: boolean) => void;

  // Research Status (provider-agnostic)
  researchStatus: ResearchStatus | null;
  setResearchStatus: (status: ResearchStatus | null) => void;

  // UI
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  apiKeyModalOpen: boolean;
  setApiKeyModalOpen: (open: boolean) => void;

  // Theme
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;

  // Reset
  resetForNewResearch: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
  // App State
  state: "idle",
  setState: (state) => set({ state }),

  // API Keys
  apiKeys: { gemini: null, anthropic: null, manus: null },
  setApiKeys: (keys) =>
    set((s) => ({ apiKeys: { ...s.apiKeys, ...keys } })),
  claudeModel: "claude-sonnet-4-6",
  setClaudeModel: (claudeModel) => set({ claudeModel }),

  // Research Provider
  provider: "gemini",
  setProvider: (provider) => set({ provider }),

  // Brand Profile
  brandProfile: null,
  setBrandProfile: (profile) => set({ brandProfile: profile }),
  updateBrandProfile: (updates) =>
    set((s) => ({
      brandProfile: s.brandProfile
        ? { ...s.brandProfile, ...updates }
        : null,
    })),

  // Research
  currentResearch: null,
  setCurrentResearch: (result) => set({ currentResearch: result }),
  updateSection: (key, content) =>
    set((s) => {
      if (!s.currentResearch) return {};
      return {
        currentResearch: {
          ...s.currentResearch,
          sections: s.currentResearch.sections.map((section) =>
            section.key === key ? { ...section, content } : section,
          ),
        },
      };
    }),
  updateSectionStructuredData: (key, data) =>
    set((s) => {
      if (!s.currentResearch) return {};
      const content = generateMarkdownForSection(key, data);
      const summary = data.summary || "";
      return {
        currentResearch: {
          ...s.currentResearch,
          sections: s.currentResearch.sections.map((section) =>
            section.key === key
              ? { ...section, structuredData: data, content, summary }
              : section,
          ),
        },
      };
    }),
  setSectionLoading: (key, isLoading) =>
    set((s) => {
      if (!s.currentResearch) return {};
      return {
        currentResearch: {
          ...s.currentResearch,
          sections: s.currentResearch.sections.map((section) =>
            section.key === key ? { ...section, isLoading } : section,
          ),
        },
      };
    }),

  // Research Status
  researchStatus: null,
  setResearchStatus: (status) => set({ researchStatus: status }),

  // UI
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  apiKeyModalOpen: false,
  setApiKeyModalOpen: (open) => set({ apiKeyModalOpen: open }),

  // Theme
  theme: "light",
  setTheme: (theme) => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
      localStorage.setItem("theme", theme);
    }
    set({ theme });
  },
  toggleTheme: () => {
    const next = get().theme === "light" ? "dark" : "light";
    get().setTheme(next);
  },

  // Reset
  resetForNewResearch: () =>
    set({
      state: "idle",
      brandProfile: null,
      currentResearch: null,
      researchStatus: null,
    }),
    }),
    {
      name: "lyra-settings",
      partialize: (state) => ({
        apiKeys: state.apiKeys,
        claudeModel: state.claudeModel,
        provider: state.provider,
        theme: state.theme,
      }),
    },
  ),
);
