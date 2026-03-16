import { startManusTask } from "@/lib/manus";
import { buildDeepResearchPrompt } from "@/lib/prompts";
import type { BrandProfile } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { brandProfile, manusKey } = body as {
      brandProfile: BrandProfile;
      manusKey: string;
    };

    if (!manusKey) {
      return new Response(
        JSON.stringify({ error: "Manus API Key erforderlich." }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    if (!brandProfile?.name) {
      return new Response(
        JSON.stringify({ error: "Brand Name ist erforderlich." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Reuse the deep research prompt — same comprehensive 14-section query
    const prompt = buildDeepResearchPrompt(brandProfile);
    const taskId = await startManusTask(manusKey, prompt);

    return new Response(JSON.stringify({ taskId }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ein unbekannter Fehler ist aufgetreten.";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
