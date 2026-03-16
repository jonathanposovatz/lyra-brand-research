import { MOCK_RESEARCH_DATA } from "@/lib/mock-data";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { demo } = body as { demo?: boolean };

    // Demo mode — return mock data with a short delay
    if (demo) {
      await new Promise((r) => setTimeout(r, 3000));
      return new Response(JSON.stringify(MOCK_RESEARCH_DATA), {
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ error: "Bitte verwende den Gemini- oder Manus-Workflow." }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Ein unbekannter Fehler ist aufgetreten." }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
