import type {
  ResearchSection,
  ResearchSectionKey,
  StructuredResearchData,
  AnySectionData,
  BrandProfile,
  AdAngleOpportunitiesData,
  PainPointQuotesData,
  OfferAssessmentData,
  BuyerPersonasData,
  AwarenessLevelData,
  OrganicContentData,
  SeasonalityData,
  CreativeDiversityMatrixData,
  FunnelChecklistData,
} from "@/lib/types";
import { SECTION_META, SECTION_KEY_TO_JSON_KEY, SECTION_GROUPS } from "@/lib/types";

// ---- JSON-based parsing ----

export function validateStructuredData(raw: unknown): StructuredResearchData | null {
  if (!raw || typeof raw !== "object") return null;

  const data = raw as Record<string, unknown>;
  const requiredKeys: (keyof StructuredResearchData)[] = [
    "productAndBrand",
    "offerAssessment",
    "buyerPersonas",
    "awarenessLevel",
    "customerPainPoints",
    "reviewsAndSentiment",
    "competitorLandscape",
    "toneOfVoice",
    "organicContentAnalysis",
    "seasonality",
    "adAngleOpportunities",
    "creativeDiversityMatrix",
    "painPointQuotes",
    "funnelChecklist",
  ];

  // Be lenient: only require at least 7 core keys to be present
  let foundCount = 0;
  for (const key of requiredKeys) {
    if (data[key] && typeof data[key] === "object") {
      foundCount++;
      const section = data[key] as Record<string, unknown>;
      if (typeof section.summary !== "string") {
        section.summary = "";
      }
    }
  }

  // Require at least 7 sections (the original core set)
  if (foundCount < 7) {
    return null;
  }

  return data as unknown as StructuredResearchData;
}

export function parseJsonToSections(data: StructuredResearchData): ResearchSection[] {
  return SECTION_META.map((meta) => {
    const jsonKey = SECTION_KEY_TO_JSON_KEY[meta.key];
    const sectionData = data[jsonKey] as AnySectionData | undefined;

    return {
      key: meta.key,
      title: meta.title,
      icon: meta.icon,
      content: generateMarkdownForSection(meta.key, sectionData),
      isLoading: false,
      isCollapsed: false,
      structuredData: sectionData,
      summary: sectionData?.summary || "",
    };
  });
}

export function generateMarkdownForSection(
  key: ResearchSectionKey,
  data: AnySectionData | undefined
): string {
  if (!data) return "";

  switch (key) {
    // Sections with body text
    case "product-and-brand":
    case "customer-pain-points":
    case "reviews-and-sentiment":
    case "competitor-landscape":
    case "tone-of-voice":
    case "organic-content-analysis":
    case "seasonality":
    case "creative-diversity-matrix":
    case "funnel-checklist": {
      const d = data as { body?: string; summary?: string };
      return d.body || d.summary || "";
    }

    case "offer-assessment": {
      const d = data as OfferAssessmentData;
      const parts: string[] = [];
      if (d.criteria?.length) {
        parts.push("### Bewertungskriterien\n");
        for (const c of d.criteria) {
          const icon = c.rating === "strong" ? "✅" : c.rating === "weak" ? "❌" : "⚠️";
          parts.push(`${icon} **${c.name}**: ${c.explanation}`);
        }
      }
      if (d.improvements?.length) {
        parts.push("\n### Verbesserungsvorschläge\n");
        for (const imp of d.improvements) {
          parts.push(`- **${imp.title}**: ${imp.description}`);
        }
      }
      if (d.offerWarning) {
        parts.push(`\n⚠️ ${d.offerWarning}`);
      }
      return parts.join("\n") || d.body || d.summary || "";
    }

    case "buyer-personas": {
      const d = data as BuyerPersonasData;
      if (!d.personas?.length) return d.body || d.summary || "";
      return d.personas
        .map((p, i) =>
          [
            `### ${i + 1}. ${p.name}`,
            p.demographics ? `**Demografisch:** ${p.demographics}` : "",
            p.coreMotivation ? `**Kernmotivation:** ${p.coreMotivation}` : "",
            p.mainPainPoint ? `**Pain Point:** ${p.mainPainPoint}` : "",
            p.purchaseBarrier ? `**Kaufbarriere:** ${p.purchaseBarrier}` : "",
            p.awarenessLevel ? `**Awareness:** ${p.awarenessLevel}` : "",
            p.tonOfVoice ? `*Tonfall: ${p.tonOfVoice}*` : "",
          ]
            .filter(Boolean)
            .join("\n\n")
        )
        .join("\n\n---\n\n");
    }

    case "awareness-level": {
      const d = data as AwarenessLevelData;
      const parts: string[] = [];
      if (d.overallLevel) parts.push(`**Stufe ${d.levelNumber}: ${d.overallLevel}**`);
      if (d.reasoning) parts.push(d.reasoning);
      if (d.headlineGuidance) parts.push(`**Headlines:** ${d.headlineGuidance}`);
      if (d.claimsToAvoid) parts.push(`**Claims vermeiden:** ${d.claimsToAvoid}`);
      if (d.directnessLevel) parts.push(`**Direktheit:** ${d.directnessLevel}`);
      return parts.join("\n\n") || d.body || d.summary || "";
    }

    case "ad-angle-opportunities": {
      const d = data as AdAngleOpportunitiesData;
      if (!d.concepts?.length) return d.summary || "";
      return d.concepts
        .map(
          (c, i) =>
            [
              `### ${i + 1}. ${c.name}`,
              c.type ? `**Typ:** ${c.type}` : "",
              c.targetPersona ? `**Persona:** ${c.targetPersona}` : "",
              c.awarenessLevel ? `**Awareness:** ${c.awarenessLevel}` : "",
              c.hookLine ? `**Hook:** „${c.hookLine}"` : "",
              c.visualHook ? `**Visuell:** ${c.visualHook}` : "",
              c.coreMessage ? `**Kernbotschaft:** ${c.coreMessage}` : "",
              c.whyThisWorks ? `*${c.whyThisWorks}*` : "",
              c.suggestedFormat ? `**Format:** ${c.suggestedFormat}` : "",
            ]
              .filter(Boolean)
              .join("\n\n")
        )
        .join("\n\n---\n\n");
    }

    case "pain-point-quotes": {
      const d = data as PainPointQuotesData;
      if (!d.quotes?.length) return d.summary || "";
      return d.quotes
        .map(
          (q, i) =>
            [
              `**${i + 1}.** „${q.quote}"`,
              q.source ? `*Quelle: ${q.source}*` : "",
              q.persona ? `*Persona: ${q.persona}*` : "",
              q.reason ? `Warum nützlich: ${q.reason}` : "",
            ]
              .filter(Boolean)
              .join("\n")
        )
        .join("\n\n");
    }

    default:
      return (data as { body?: string; summary?: string }).body ||
        (data as { summary?: string }).summary || "";
  }
}

export function generateFullMarkdown(
  brandProfile: BrandProfile,
  sections: ResearchSection[]
): string {
  const header = [
    `# ${brandProfile.name} – Ad Research Briefing`,
    "",
    `**URL:** ${brandProfile.url}`,
    `**Kategorie:** ${brandProfile.category}`,
    `**Markt:** ${brandProfile.market}`,
    `**Preissegment:** ${brandProfile.priceSegment}`,
    "",
  ].join("\n");

  const parts: string[] = [];

  for (const group of SECTION_GROUPS) {
    const groupSections = group.sections
      .map((key) => sections.find((s) => s.key === key))
      .filter((s): s is ResearchSection => !!s && !!s.content);

    if (groupSections.length === 0) continue;

    parts.push(`\n## ${group.title}\n`);
    for (const s of groupSections) {
      parts.push(`### ${s.title}\n\n${s.content}`);
    }
  }

  return header + parts.join("\n\n---\n\n");
}

// ---- Legacy markdown parsing (for old history entries) ----

const SECTION_HEADER_PATTERNS: { key: ResearchSectionKey; patterns: RegExp[] }[] = [
  {
    key: "product-and-brand",
    patterns: [/^##?\s*1[\.\):]?\s*/i, /^##?\s*Produkt/i, /^##?\s*Product/i],
  },
  {
    key: "offer-assessment",
    patterns: [/^##?\s*2[\.\):]?\s*/i, /^##?\s*Offer/i],
  },
  {
    key: "buyer-personas",
    patterns: [/^##?\s*3[\.\):]?\s*/i, /^##?\s*Buyer/i, /^##?\s*Persona/i],
  },
  {
    key: "awareness-level",
    patterns: [/^##?\s*4[\.\):]?\s*/i, /^##?\s*Market\s*Awareness/i, /^##?\s*Awareness/i],
  },
  {
    key: "customer-pain-points",
    patterns: [/^##?\s*5[\.\):]?\s*/i, /^##?\s*Kunden/i, /^##?\s*Customer\s*Pain/i],
  },
  {
    key: "reviews-and-sentiment",
    patterns: [/^##?\s*6[\.\):]?\s*/i, /^##?\s*Bewertungen/i, /^##?\s*Customer\s*Reviews/i, /^##?\s*Reviews/i, /^##?\s*Kundenbewertungen/i],
  },
  {
    key: "competitor-landscape",
    patterns: [/^##?\s*7[\.\):]?\s*/i, /^##?\s*Wettbewerb/i, /^##?\s*Competitor/i],
  },
  {
    key: "tone-of-voice",
    patterns: [/^##?\s*8[\.\):]?\s*/i, /^##?\s*Tone/i],
  },
  {
    key: "organic-content-analysis",
    patterns: [/^##?\s*9[\.\):]?\s*/i, /^##?\s*Organischer/i, /^##?\s*Organic/i],
  },
  {
    key: "seasonality",
    patterns: [/^##?\s*10[\.\):]?\s*/i, /^##?\s*Saisonali/i, /^##?\s*Seasonality/i],
  },
  {
    key: "ad-angle-opportunities",
    patterns: [/^##?\s*11[\.\):]?\s*/i, /^##?\s*Ad[\s-]*Angle/i, /^##?\s*Ad[\s-]*Konzept/i],
  },
  {
    key: "creative-diversity-matrix",
    patterns: [/^##?\s*12[\.\):]?\s*/i, /^##?\s*Creative\s*Diversity/i, /^##?\s*Diversity/i],
  },
  {
    key: "pain-point-quotes",
    patterns: [/^##?\s*13[\.\):]?\s*/i, /^##?\s*Pain[\s-]*Point[\s-]*Zitat/i, /^##?\s*Zitat/i],
  },
  {
    key: "funnel-checklist",
    patterns: [/^##?\s*14[\.\):]?\s*/i, /^##?\s*Website/i, /^##?\s*Funnel/i],
  },
];

function detectSectionKey(line: string): ResearchSectionKey | null {
  for (const section of SECTION_HEADER_PATTERNS) {
    if (section.patterns.some((p) => p.test(line.trim()))) {
      return section.key;
    }
  }
  return null;
}

/** @deprecated Use parseJsonToSections for new research results */
export function parseStreamToSections(fullMarkdown: string): ResearchSection[] {
  const lines = fullMarkdown.split("\n");
  const sectionContents: Partial<Record<ResearchSectionKey, string[]>> = {};
  let currentKey: ResearchSectionKey | null = null;

  for (const line of lines) {
    if (line.startsWith("#")) {
      const detected = detectSectionKey(line);
      if (detected) {
        currentKey = detected;
        if (!sectionContents[currentKey]) {
          sectionContents[currentKey] = [];
        }
        continue;
      }
    }

    if (currentKey && sectionContents[currentKey]) {
      sectionContents[currentKey]!.push(line);
    }
  }

  return SECTION_META.map((meta) => {
    const contentLines = sectionContents[meta.key];
    const content = contentLines ? contentLines.join("\n").trim() : "";
    return {
      key: meta.key,
      title: meta.title,
      icon: meta.icon,
      content,
      isLoading: false,
      isCollapsed: false,
    };
  });
}
