import type { ResearchResult } from "@/lib/types";

export function generateMarkdown(research: ResearchResult): string {
  const header = `# ${research.brandProfile.name} – Ad Research Briefing

**URL:** ${research.brandProfile.url}
**Kategorie:** ${research.brandProfile.category}
**Markt:** ${research.brandProfile.market}
**Preissegment:** ${research.brandProfile.priceSegment}
**Erstellt am:** ${new Date(research.createdAt).toLocaleDateString("de-DE", { year: "numeric", month: "long", day: "numeric" })}

---

`;

  const sections = research.sections
    .filter((s) => s.content)
    .map((s) => `## ${s.title}\n\n${s.content}`)
    .join("\n\n---\n\n");

  return header + sections;
}

export async function copyMarkdownToClipboard(
  research: ResearchResult
): Promise<boolean> {
  try {
    const md = generateMarkdown(research);
    await navigator.clipboard.writeText(md);
    return true;
  } catch {
    return false;
  }
}
