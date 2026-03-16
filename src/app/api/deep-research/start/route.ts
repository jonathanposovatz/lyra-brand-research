import { buildDeepResearchPrompt } from "@/lib/prompts";
import { setJob } from "@/lib/research-store";
import type { BrandProfile } from "@/lib/types";
import { spawn } from "child_process";
import { writeFileSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";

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

    const jobId = `dr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const prompt = buildDeepResearchPrompt(brandProfile);

    // Write prompt to temp file for the worker
    const promptFile = join(tmpdir(), `lyra-prompt-${jobId}.txt`);
    writeFileSync(promptFile, prompt, "utf-8");

    // Set initial job state
    setJob(jobId, { status: "researching" });

    // Spawn worker process (runs independently of Next.js)
    const workerPath = join(process.cwd(), "scripts", "deep-research-worker.mjs");
    const child = spawn("node", [workerPath, jobId, apiKey, promptFile], {
      detached: true,
      stdio: "ignore",
    });
    child.unref();

    return new Response(
      JSON.stringify({ jobId }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
