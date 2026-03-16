import { getManusTaskStatus } from "@/lib/manus";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: taskId } = await params;
    const url = new URL(request.url);
    const manusKey = url.searchParams.get("manusKey");

    if (!manusKey) {
      return new Response(
        JSON.stringify({ error: "Manus API Key erforderlich." }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }

    const result = await getManusTaskStatus(manusKey, taskId);

    // Manus returns: { status: "running" | "completed" | "failed", output?: string }
    if (result.status === "completed") {
      return new Response(
        JSON.stringify({
          status: "completed",
          rawMarkdown: result.output || "",
        }),
        { headers: { "Content-Type": "application/json" } },
      );
    }

    if (result.status === "failed") {
      return new Response(
        JSON.stringify({ status: "failed" }),
        { headers: { "Content-Type": "application/json" } },
      );
    }

    // Still running
    return new Response(
      JSON.stringify({ status: "running" }),
      { headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ein unbekannter Fehler ist aufgetreten.";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
