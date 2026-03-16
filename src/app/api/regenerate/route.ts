import { createAnthropicClient, synthesizeWithClaude } from "@/lib/anthropic";
import {
  buildClaudeRegenerationSystemPrompt,
  buildClaudeRegenerationUserPrompt,
} from "@/lib/prompts";
import type { BrandProfile, ClaudeModel, ResearchSectionKey } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { brandProfile, sectionKey, existingContext, anthropicKey, claudeModel } =
      body as {
        brandProfile: BrandProfile;
        sectionKey: ResearchSectionKey;
        existingContext: string;
        anthropicKey: string;
        claudeModel: ClaudeModel;
      };

    if (!anthropicKey) {
      return new Response(
        JSON.stringify({ error: "Anthropic API Key erforderlich." }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const client = createAnthropicClient(anthropicKey);
    const systemPrompt = buildClaudeRegenerationSystemPrompt(
      brandProfile,
      sectionKey,
    );
    const userMessage = buildClaudeRegenerationUserPrompt(existingContext);

    const responseText = await synthesizeWithClaude(
      client,
      claudeModel || "claude-sonnet-4-6",
      systemPrompt,
      userMessage,
    );

    // Extract JSON from response
    let jsonText = responseText.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText
        .replace(/^```(?:json)?\n?/, "")
        .replace(/\n?```$/, "");
    }

    // Validate JSON
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return new Response(
        JSON.stringify({
          error: "Ungültige JSON-Antwort bei Regenerierung.",
          raw: responseText.slice(0, 500),
        }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(JSON.stringify({ sectionKey, data: parsed }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Ein unbekannter Fehler ist aufgetreten.";
    const status =
      message.includes("401") || message.includes("authentication")
        ? 401
        : message.includes("429") || message.includes("rate")
          ? 429
          : 500;

    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }
}
