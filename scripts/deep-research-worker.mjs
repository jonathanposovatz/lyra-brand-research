#!/usr/bin/env node
// Standalone worker script for Gemini Deep Research
// Runs independently of Next.js to avoid route termination
// Usage: node scripts/deep-research-worker.mjs <jobId> <apiKey> <promptFile>

import { GoogleGenAI } from "@google/genai";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";

const AGENT = "deep-research-pro-preview-12-2025";
const DIR = join(tmpdir(), "lyra-research");

function ensureDir() {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
}

function saveJob(id, data) {
  ensureDir();
  writeFileSync(join(DIR, `${id}.json`), JSON.stringify(data), "utf-8");
}

async function main() {
  const [jobId, apiKey, promptFile] = process.argv.slice(2);

  if (!jobId || !apiKey || !promptFile) {
    console.error("Usage: deep-research-worker.mjs <jobId> <apiKey> <promptFile>");
    process.exit(1);
  }

  const prompt = readFileSync(promptFile, "utf-8");
  console.log(`[Worker ${jobId}] Starting deep research...`);

  saveJob(jobId, { status: "researching" });

  try {
    const client = new GoogleGenAI({ apiKey });

    const stream = await client.interactions.create({
      input: prompt,
      agent: AGENT,
      background: true,
      stream: true,
    });

    let rawMarkdown = "";

    for await (const chunk of stream) {
      const eventType = chunk.event_type;
      console.log(`[Worker ${jobId}] event: ${eventType}`);

      // Collect text content from delta chunks
      if (eventType === "content.delta" || (chunk.delta && chunk.delta.text)) {
        rawMarkdown += chunk.delta.text;
        console.log(`[Worker ${jobId}] received text, total length: ${rawMarkdown.length}`);
      }

      // Check for completion via interaction status
      if (chunk.interaction && chunk.interaction.status === "completed") {
        console.log(`[Worker ${jobId}] completed! Markdown length: ${rawMarkdown.length}`);
        saveJob(jobId, { status: "completed", rawMarkdown });
        process.exit(0);
      }

      if (chunk.interaction && (chunk.interaction.status === "failed" || chunk.interaction.status === "cancelled")) {
        console.log(`[Worker ${jobId}] ${chunk.interaction.status}`);
        saveJob(jobId, { status: "failed", error: `Research ${chunk.interaction.status}` });
        process.exit(1);
      }

      // Also check top-level status for status_update events
      if (chunk.status === "failed" || chunk.status === "cancelled") {
        console.log(`[Worker ${jobId}] ${chunk.status}`);
        saveJob(jobId, { status: "failed", error: `Research ${chunk.status}` });
        process.exit(1);
      }
    }

    // Stream ended — if we collected text, treat as success
    if (rawMarkdown.length > 0) {
      console.log(`[Worker ${jobId}] stream ended with content, length: ${rawMarkdown.length}`);
      saveJob(jobId, { status: "completed", rawMarkdown });
      process.exit(0);
    }

    saveJob(jobId, { status: "failed", error: "Stream beendet ohne Ergebnis" });
    process.exit(1);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error(`[Worker ${jobId}] error: ${msg}`);
    saveJob(jobId, { status: "failed", error: msg });
    process.exit(1);
  }
}

main();
