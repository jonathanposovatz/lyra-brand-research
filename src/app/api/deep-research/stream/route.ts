import { createDeepResearchClient, DEEP_RESEARCH_AGENT, getErrorMessage } from "@/lib/gemini";
import { buildDeepResearchPrompt } from "@/lib/prompts";
import type { BrandProfile } from "@/lib/types";

export const maxDuration = 600; // 10 minutes max for deep research

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { brandProfile, apiKey } = body as {
      brandProfile: BrandProfile;
      apiKey: string;
    };

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API Key erforderlich." }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!brandProfile?.name) {
      return new Response(
        JSON.stringify({ error: "Brand Name ist erforderlich." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const client = createDeepResearchClient(apiKey);
    const prompt = buildDeepResearchPrompt(brandProfile);

    // Use streaming to avoid interactions.get 403 issue
    // Consume entire stream server-side and return final result
    const stream = await client.interactions.create({
      input: prompt,
      agent: DEEP_RESEARCH_AGENT,
      background: true,
      stream: true,
    });

    let rawMarkdown = "";
    let finalStatus = "failed";

    for await (const chunk of stream as AsyncIterable<Record<string, unknown>>) {
      const status = chunk.status as string | undefined;
      console.log("[Deep Research] chunk status:", status);

      if (status === "completed") {
        finalStatus = "completed";
        const outputs = chunk.outputs as Array<{ text?: string }> | undefined;
        if (outputs && outputs.length > 0) {
          const lastOutput = outputs[outputs.length - 1];
          if (lastOutput && "text" in lastOutput && typeof lastOutput.text === "string") {
            rawMarkdown = lastOutput.text;
          }
        }
        break;
      }

      if (status === "failed" || status === "cancelled") {
        console.log("[Deep Research] failed/cancelled");
        finalStatus = "failed";
        break;
      }
    }

    console.log("[Deep Research] done, status:", finalStatus, "markdown length:", rawMarkdown.length);

    return new Response(
      JSON.stringify({ status: finalStatus, rawMarkdown }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[Deep Research] error:", error instanceof Error ? error.message : error);
    const { status, message } = getErrorMessage(error);
    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }
}
