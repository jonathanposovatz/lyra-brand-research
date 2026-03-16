import { getJob, deleteJob } from "@/lib/research-store";
import { NextRequest } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: jobId } = await params;
  const job = getJob(jobId);

  if (!job) {
    return new Response(
      JSON.stringify({ error: "Job nicht gefunden." }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  // Clean up completed/failed jobs after returning the result
  if (job.status === "completed" || job.status === "failed") {
    deleteJob(jobId);
  }

  return new Response(
    JSON.stringify({
      status: job.status,
      rawMarkdown: job.rawMarkdown,
      error: job.error,
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}
