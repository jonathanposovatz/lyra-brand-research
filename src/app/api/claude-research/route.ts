import { createAnthropicClient } from "@/lib/anthropic";
import { buildResearchPrompt } from "@/lib/prompts";
import type { BrandProfile, ClaudeModel } from "@/lib/types";

// Allow up to 5 minutes for the full research generation
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { brandProfile, anthropicKey, claudeModel } = body as {
      brandProfile: BrandProfile;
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
    const prompt = buildResearchPrompt(brandProfile);

    // Use low-level streaming API (create with stream: true) for better
    // compatibility with Next.js API routes. The higher-level .stream()
    // method can cause issues with ReadableStream error propagation.
    const stream = await client.messages.create({
      model: claudeModel || "claude-sonnet-4-6",
      max_tokens: 32768,
      stream: true,
      system:
        "Du bist ein erfahrener Performance-Marketing-Stratege. Antworte ausschließlich mit validem JSON. Das JSON muss vollständig sein — alle 14 Sektionen mit allen Feldern.",
      messages: [{ role: "user", content: prompt }],
    });

    // Stream text chunks to keep the connection alive
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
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
          // Send error as in-band marker so the client can detect it.
          // Using controller.error() can produce unhelpful generic messages
          // in some browsers / Next.js dev server.
          const msg =
            err instanceof Error ? err.message : "Stream-Fehler aufgetreten";
          controller.enqueue(
            encoder.encode(`\n\n__STREAM_ERROR__:${msg}`),
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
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
