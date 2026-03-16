import { createAnthropicClient } from "@/lib/anthropic";
import { createDeepResearchClient, getErrorMessage } from "@/lib/gemini";
import {
  buildClaudeSynthesisSystemPrompt,
  buildClaudeSynthesisUserPrompt,
} from "@/lib/prompts";
import type { BrandProfile, ClaudeModel } from "@/lib/types";

export const maxDuration = 300;

const GEMINI_SYNTHESIS_MODEL = "gemini-2.0-flash";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      brandProfile,
      rawMarkdown,
      anthropicKey,
      claudeModel,
      geminiKey,
      synthesisProvider,
    } = body as {
      brandProfile: BrandProfile;
      rawMarkdown: string;
      anthropicKey?: string;
      claudeModel?: ClaudeModel;
      geminiKey?: string;
      synthesisProvider?: "claude" | "gemini";
    };

    if (!rawMarkdown) {
      return new Response(
        JSON.stringify({ error: "Research-Ergebnis fehlt." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const systemPrompt = buildClaudeSynthesisSystemPrompt(brandProfile);
    const userMessage = buildClaudeSynthesisUserPrompt(rawMarkdown);
    const encoder = new TextEncoder();

    let readable: ReadableStream;

    if (synthesisProvider === "gemini" && geminiKey) {
      // Gemini synthesis
      const client = createDeepResearchClient(geminiKey);

      const streamResult = await client.models.generateContentStream({
        model: GEMINI_SYNTHESIS_MODEL,
        contents: userMessage,
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: 65536,
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      });

      readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamResult) {
              const text = chunk.text;
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            }
            controller.close();
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : "Stream-Fehler aufgetreten";
            controller.enqueue(encoder.encode(`\n\n__STREAM_ERROR__:${msg}`));
            controller.close();
          }
        },
      });
    } else {
      // Claude synthesis (default)
      if (!anthropicKey) {
        return new Response(
          JSON.stringify({ error: "Anthropic API Key erforderlich." }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        );
      }

      const client = createAnthropicClient(anthropicKey);

      const stream = await client.messages.create({
        model: claudeModel || "claude-sonnet-4-6",
        max_tokens: 32768,
        stream: true,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      });

      readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const event of stream) {
              if (
                event.type === "content_block_delta" &&
                event.delta.type === "text_delta"
              ) {
                controller.enqueue(encoder.encode(event.delta.text));
              }
            }
            controller.close();
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : "Stream-Fehler aufgetreten";
            controller.enqueue(encoder.encode(`\n\n__STREAM_ERROR__:${msg}`));
            controller.close();
          }
        },
      });
    }

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    // Try Gemini-style error first
    const geminiErr = getErrorMessage(error);
    const message =
      error instanceof Error ? error.message : geminiErr.message;
    const status = message.includes("401") || message.includes("authentication")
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
