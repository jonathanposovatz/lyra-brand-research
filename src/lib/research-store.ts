import { readFileSync, writeFileSync, unlinkSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";

interface ResearchJob {
  status: "researching" | "completed" | "failed";
  rawMarkdown?: string;
  error?: string;
}

const DIR = join(tmpdir(), "lyra-research");

function ensureDir() {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
}

function jobPath(id: string): string {
  // Sanitize id to prevent path traversal
  return join(DIR, `${id.replace(/[^a-zA-Z0-9_-]/g, "")}.json`);
}

export function setJob(id: string, job: ResearchJob) {
  ensureDir();
  writeFileSync(jobPath(id), JSON.stringify(job), "utf-8");
}

export function getJob(id: string): ResearchJob | undefined {
  const p = jobPath(id);
  if (!existsSync(p)) return undefined;
  try {
    return JSON.parse(readFileSync(p, "utf-8"));
  } catch {
    return undefined;
  }
}

export function deleteJob(id: string) {
  const p = jobPath(id);
  try { unlinkSync(p); } catch { /* ignore */ }
}
