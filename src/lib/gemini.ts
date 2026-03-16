import { GoogleGenAI } from "@google/genai";

export const DEEP_RESEARCH_AGENT = "deep-research-pro-preview-12-2025";

export function createDeepResearchClient(apiKey: string) {
  return new GoogleGenAI({ apiKey });
}

export function getErrorMessage(error: unknown): {
  status: number;
  message: string;
} {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();

    if (msg.includes("api key") || msg.includes("api_key") || msg.includes("401") || msg.includes("unauthorized")) {
      return {
        status: 401,
        message:
          "Ungültiger API Key. Gehe zu ai.google.dev um einen Key zu erstellen.",
      };
    }

    if (msg.includes("403") || msg.includes("permission_denied") || msg.includes("permission denied")) {
      return {
        status: 403,
        message:
          "Zugriff verweigert (403). Dein API Key hat keine Berechtigung für Deep Research. Erstelle einen neuen Key unter aistudio.google.com/apikey und stelle sicher, dass die Generative Language API aktiviert ist.",
      };
    }

    if (msg.includes("429") || msg.includes("rate") || msg.includes("quota")) {
      return {
        status: 429,
        message: "Rate Limit erreicht. Bitte warte einen Moment.",
      };
    }

    return { status: 500, message: error.message };
  }

  return { status: 500, message: "Ein unbekannter Fehler ist aufgetreten." };
}
