import { NextResponse } from "next/server";
import { scrapeUrl } from "@/lib/scraper";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let { url } = body as { url: string };

    if (!url) {
      return NextResponse.json(
        { success: false, error: "Bitte gib eine URL ein." },
        { status: 400 }
      );
    }

    // Auto-prepend https:// if missing
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `https://${url}`;
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { success: false, error: "Ungültiges URL-Format." },
        { status: 400 }
      );
    }

    const data = await scrapeUrl(url);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Scrape error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Website nicht erreichbar. Du kannst das Brand-Profil trotzdem manuell ausfüllen.",
      },
      { status: 200 } // 200 because scrape failure is not blocking
    );
  }
}
