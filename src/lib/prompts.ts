import type { BrandProfile, ResearchSectionKey } from "@/lib/types";

/**
 * Single-call research prompt — JSON mode, 14 sections, Andromeda-optimiert.
 */
export function buildResearchPrompt(profile: BrandProfile): string {
  return `
Du bist ein erfahrener Performance-Marketing-Stratege und erstellst ein Ad-Research-Briefing als strukturiertes JSON.

KONTEXT: Seit Metas Andromeda-Update (2025) ist Creative Diversity der wichtigste Performance-Hebel. Der Algorithmus braucht grundverschiedene Ads für verschiedene Personas, Motivationen und Awareness-Stufen. Dieses Briefing muss Persona-spezifisch und Diversity-optimiert sein.

MARKE: ${profile.name} (${profile.url})
KATEGORIE: ${profile.category}
ZIELMARKT: ${profile.market}
PREISSEGMENT: ${profile.priceSegment}
PRODUKTE: ${profile.products.join(", ") || "Noch nicht identifiziert"}

WEBSITE-DATEN:
---
${profile.rawScrapedData}
---

ANTWORTE AUSSCHLIESSLICH mit einem einzelnen validen JSON-Objekt. Kein Text davor oder danach. Kein Markdown-Codeblock.

Das JSON muss exakt diese Struktur haben:

{
  "productAndBrand": {
    "summary": "2-3 Sätze Zusammenfassung",
    "products": [
      { "name": "Produktname", "ingredients": "Inhaltsstoffe oder Features", "price": "Preis falls verfügbar" }
    ],
    "usp": "Unique Selling Proposition im Vergleich zum Wettbewerb",
    "positioning": "Positionierung (premium, natürlich, klinisch, lifestyle etc.)",
    "brandStory": "Brand-Story oder Herkunft falls verfügbar",
    "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints: Was verkauft die Brand? Wie positionieren sie sich?"
  },
  "offerAssessment": {
    "summary": "2-3 Sätze Gesamtbewertung des Offers",
    "criteria": [
      { "name": "Problem-Größe", "rating": "strong", "explanation": "Begründung" },
      { "name": "Lösungs-Klarheit", "rating": "medium", "explanation": "Begründung" },
      { "name": "Preis-Rechtfertigung", "rating": "strong", "explanation": "Begründung" },
      { "name": "Social Proof", "rating": "medium", "explanation": "Begründung" },
      { "name": "Vertrauenswürdigkeit", "rating": "strong", "explanation": "Begründung" },
      { "name": "Risk Reversal", "rating": "weak", "explanation": "Begründung" }
    ],
    "improvements": [
      { "title": "Bundle-Angebot", "description": "Konkreter Vorschlag..." },
      { "title": "Garantie-Strategie", "description": "Konkreter Vorschlag..." }
    ],
    "offerWarning": "Nur ausfüllen wenn Offer fundamental schwach ist (mehrere weak-Bewertungen). Sonst leerer String.",
    "body": "Strukturierte Offer-Analyse: ## Kriterien-Bewertung mit - Bulletpoints pro Kriterium, ## Verbesserungsvorschläge als Liste, ## Fazit"
  },
  "buyerPersonas": {
    "summary": "2-3 Sätze Zusammenfassung der Zielgruppen-Segmente",
    "personas": [
      {
        "name": "Griffiger Persona-Name z.B. Die gestresste Berufstätige",
        "demographics": "Alter, Geschlecht, Lebenssituation, Beruf",
        "coreMotivation": "Was will diese Person wirklich? Tieferer Wunsch.",
        "mainPainPoint": "Größtes spezifisches Problem",
        "purchaseBarrier": "Was hält sie vom Kauf ab?",
        "awarenessLevel": "Unaware / Problem-Aware / Solution-Aware / Product-Aware / Most-Aware",
        "tonOfVoice": "Wie sollte man diese Persona ansprechen?",
        "informationSources": ["Plattform1", "Plattform2"]
      }
    ],
    "body": "Strukturierte Personas-Analyse mit ### pro Persona, - Bulletpoints für Eigenschaften, Motivationen, Barrieren"
  },
  "awarenessLevel": {
    "summary": "2-3 Sätze Einordnung des Marktes",
    "overallLevel": "z.B. Solution-Aware",
    "levelNumber": 3,
    "reasoning": "Warum diese Einordnung",
    "headlineGuidance": "Welche Art von Headlines funktioniert auf dieser Stufe",
    "claimsToAvoid": "Welche Claims vermeiden",
    "directnessLevel": "Wie direkt/indirekt sollte die Werbung sein",
    "body": "Strukturierte Awareness-Analyse: ## Einordnung, ## Begründung als Bulletpoints, ## Empfehlungen für Headlines/Claims"
  },
  "customerPainPoints": {
    "summary": "2-3 Sätze Zusammenfassung der Kunden-Pain-Points",
    "painPoints": [
      { "problem": "Beschreibung", "emotionalDriver": "Frustration/Unsicherheit/Angst/Aspiration", "frequency": "sehr häufig/häufig/gelegentlich", "persona": "Name der zugeordneten Persona aus buyerPersonas" }
    ],
    "body": "Strukturierte Pain-Point-Analyse: ### pro Pain Point mit - Beschreibung, - Emotionaler Treiber, - Persona-Zuordnung"
  },
  "reviewsAndSentiment": {
    "summary": "2-3 Sätze Zusammenfassung des Kundenfeedbacks",
    "sentimentSplit": { "positive": 65, "neutral": 20, "negative": 15 },
    "highlights": {
      "positive": ["Positives Feedback 1", "Positives Feedback 2"],
      "negative": ["Negatives Feedback 1", "Negatives Feedback 2"],
      "neutral": ["Fehlende Aspekte 1", "Fehlende Aspekte 2"]
    },
    "body": "Strukturierte Sentiment-Analyse: ## Positives Feedback (Bulletpoints), ## Negatives Feedback (Bulletpoints), ## Neutrale Aspekte, ## Handlungsempfehlungen"
  },
  "competitorLandscape": {
    "summary": "2-3 Sätze Zusammenfassung der Wettbewerbslandschaft",
    "competitors": [
      {
        "name": "Wettbewerbername",
        "website": "https://example.com",
        "differentiator": "Wichtigster Unterschied zu ${profile.name}",
        "priceComparison": "Preisvergleich",
        "adLibraryUrl": "https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ALL&q=WETTBEWERBERNAME"
      }
    ],
    "commonClaims": ["Häufigste Claims"],
    "strengths": "Wo ${profile.name} stärker ist",
    "weaknesses": "Wo ${profile.name} schwächer ist",
    "body": "Strukturierte Wettbewerbsanalyse: ### pro Wettbewerber mit - Bulletpoints, ## Stärken/Schwächen-Vergleich, ## Strategische Empfehlungen"
  },
  "toneOfVoice": {
    "summary": "2-3 Sätze Zusammenfassung des Kommunikationsstils",
    "style": "Detaillierte Beschreibung des Kommunikationsstils",
    "recurringWords": ["Wort1", "Wort2", "Wort3"],
    "emotionalRegister": "z.B. klinisch-wissenschaftlich, warm-freundlich",
    "recommendedAdTone": "Empfohlener Ton für authentische Ads",
    "exampleSentences": ["Beispielsatz 1", "Beispielsatz 2", "Beispielsatz 3"],
    "body": "Strukturierte Tone-of-Voice-Analyse: ## Aktueller Stil (Bulletpoints), ## Empfohlener Ad-Ton, ## Do's und Don'ts als Listen"
  },
  "organicContentAnalysis": {
    "summary": "2-3 Sätze Zusammenfassung der Social-Media-Präsenz",
    "contentTypes": ["Produktfotos", "UGC", "Edukativ", "Behind-the-Scenes"],
    "topPerforming": ["Beschreibung der bestperformenden Posts"],
    "ugcPresence": "Beschreibung der UGC- und Influencer-Erwähnungen",
    "adaptableForAds": ["Content-Ideen die als Paid Ad adaptierbar wären"],
    "existingAssets": ["Fotos", "Videos", "UGC", "Testimonials"],
    "missingAssets": ["Was fehlt und müsste produziert werden"],
    "body": "Strukturierte Content-Analyse: ## Vorhandene Assets (Bulletpoints), ## Fehlende Assets, ## Adaptierbare Inhalte, ## Empfehlungen"
  },
  "seasonality": {
    "summary": "2-3 Sätze zum Saisonalitätsprofil",
    "seasonalPeaks": ["Q4 Weihnachtsgeschäft", "Januar Neujahrsvorsätze"],
    "relevantEvents": ["BFCM", "Prime Day", "Valentinstag"],
    "bestTimingForAds": "Empfehlung zum besten Timing",
    "seasonalAngles": ["Welche Ad-Angles passen zu welcher Saison"],
    "body": "Strukturiertes Saisonalitätsprofil: ## Saisonale Peaks (Bulletpoints), ## Relevante Events, ## Timing-Empfehlungen, ## Saisonale Ad-Angles"
  },
  "adAngleOpportunities": {
    "summary": "2-3 Sätze zu den besten Ad-Angles",
    "concepts": [
      {
        "name": "Konzeptname z.B. Der Inhaltsstoff-Spotlight",
        "targetPersona": "Name der Ziel-Persona aus buyerPersonas",
        "awarenessLevel": "Für welche Schwartz-Stufe dieses Konzept ist",
        "type": "wir-vs-die / vorher-nachher / Social Proof / angstbasiert / aspirationsbasiert / Mythen-Buster / Gründer-Story / UGC-Style / Vergleich / Edukativ / Dringlichkeit",
        "hookLine": "Erster Satz der den Scroll stoppt. Auf Deutsch.",
        "visualHook": "Was sieht man in den ersten 3 Sekunden? z.B. Post-It-Note-Reveal, Split-Screen-Vergleich, Unboxing, Talking-Head",
        "coreMessage": "2-3 Sätze Kernbotschaft auf Deutsch.",
        "whyThisWorks": "1 Satz warum dieser Angle zur Brand und Persona passt",
        "suggestedFormat": "statisches Bild / Karussell / Video UGC 15s / Video UGC 30s / Video Gründer / Story Ad / Reel / Text-Only-Static"
      }
    ]
  },
  "creativeDiversityMatrix": {
    "summary": "2-3 Sätze zur Creative Diversity Strategie",
    "personas": ["Persona-Name 1", "Persona-Name 2", "Persona-Name 3"],
    "angleTypes": ["Problem/Solution", "Social Proof", "Vergleich", "Aspiration", "Edukativ"],
    "matrix": {
      "Persona-Name 1": {
        "Problem/Solution": { "conceptNumber": 1, "format": "Video UGC 30s", "potential": "high" },
        "Social Proof": { "conceptNumber": 3, "format": "Karussell", "potential": "medium" }
      }
    },
    "minimumConcepts": 10,
    "highPotentialCombinations": ["Persona X + Problem/Solution", "Persona Y + Social Proof"],
    "testingPriority": ["Zuerst Konzept 1 und 3 testen", "Dann Konzept 5 und 7"],
    "body": "Strukturierte Diversity-Strategie: ## Matrix-Erklärung, ## Top-Kombinationen (Bulletpoints), ## Test-Reihenfolge als nummerierte Liste, ## Produktionsempfehlungen"
  },
  "painPointQuotes": {
    "summary": "2-3 Sätze Zusammenfassung der Kundenstimmen",
    "quotes": [
      {
        "quote": "Kundenstimme oder realistische Paraphrase",
        "source": "Quelle z.B. Amazon, Reddit, Instagram",
        "persona": "Name der Persona die dieses Zitat repräsentiert",
        "reason": "Warum für UGC-Style-Ads nützlich"
      }
    ]
  },
  "funnelChecklist": {
    "summary": "2-3 Sätze zur Funnel-Readiness",
    "items": [
      { "label": "Ladezeit Mobile", "description": "Unter 2 Sekunden?", "link": "https://pagespeed.web.dev/analysis?url=${encodeURIComponent(profile.url)}", "warning": "Nur ausfüllen wenn ein Problem erkannt wurde, sonst leerer String" },
      { "label": "Mobile-Optimierung", "description": "Sieht die Seite auf dem Handy gut aus?" },
      { "label": "Above the Fold", "description": "Headline, Hero-Bild und CTA sofort sichtbar?" },
      { "label": "Social Proof sichtbar", "description": "Reviews/Sterne in den ersten 2 Screen-Höhen?" },
      { "label": "Checkout-Prozess", "description": "Guest Checkout? Wenig Felder?" },
      { "label": "Trust-Elemente", "description": "Garantie, Versandinfos, Zahlungsmethoden sichtbar?" },
      { "label": "Meta Pixel / CAPI", "description": "Korrekt installiert?" },
      { "label": "UTM-Parameter", "description": "Tracking-Struktur definiert?" }
    ],
    "benchmarks": "Landing Page → Add to Cart >3%, Add to Cart → Checkout >50%, Checkout → Purchase >60%",
    "body": "Strukturierte Funnel-Analyse: ## Checklisten-Ergebnisse (Bulletpoints), ## Kritische Punkte, ## Konkrete Empfehlungen als nummerierte Liste"
  }
}

WICHTIGE REGELN:
- 3-5 Buyer Personas in buyerPersonas.personas
- Genau 10 Ad-Konzepte in adAngleOpportunities.concepts — ALLE müssen grundverschieden sein (verschiedene Personas, Awareness-Stufen, Typen)
- 10-15 Zitate in painPointQuotes.quotes — mit Persona-Zuordnung
- 3-5 Wettbewerber in competitorLandscape.competitors
- 5-7 Pain Points in customerPainPoints.painPoints — mit Persona-Zuordnung
- 6 Kriterien in offerAssessment.criteria (Problem-Größe, Lösungs-Klarheit, Preis-Rechtfertigung, Social Proof, Vertrauenswürdigkeit, Risk Reversal)
- offerAssessment.criteria[].rating muss "strong", "medium" oder "weak" sein
- creativeDiversityMatrix.matrix muss die Personas aus buyerPersonas referenzieren
- Alle "body"-Felder: ausführlich, IMMER mit klarer Markdown-Struktur: Überschriften (## / ###), Aufzählungslisten (- oder *), **fett markierte** Schlüsselbegriffe. KEINE langen Fließtextblöcke — stattdessen kurze Absätze und Bulletpoints für Lesbarkeit
- Alle "summary"-Felder: genau 2-3 Sätze
- sentimentSplit: Prozentangaben die sich zu 100 addieren
- Sektionen verknüpfen: Pain Points → Personas, Personas → Ad-Konzepte → Matrix
- Alles auf Deutsch
- Valides JSON. Keine Kommentare. Strings mit Sonderzeichen korrekt escapen.
`.trim();
}

const SECTION_JSON_TEMPLATES: Record<ResearchSectionKey, string> = {
  "product-and-brand": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "products": [{ "name": "...", "ingredients": "...", "price": "..." }],
  "usp": "...",
  "positioning": "...",
  "brandStory": "...",
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "offer-assessment": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "criteria": [{ "name": "...", "rating": "strong/medium/weak", "explanation": "..." }],
  "improvements": [{ "title": "...", "description": "..." }],
  "offerWarning": "",
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "buyer-personas": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "personas": [{ "name": "...", "demographics": "...", "coreMotivation": "...", "mainPainPoint": "...", "purchaseBarrier": "...", "awarenessLevel": "...", "tonOfVoice": "...", "informationSources": ["..."] }],
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "awareness-level": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "overallLevel": "...",
  "levelNumber": 3,
  "reasoning": "...",
  "headlineGuidance": "...",
  "claimsToAvoid": "...",
  "directnessLevel": "...",
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "customer-pain-points": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "painPoints": [{ "problem": "...", "emotionalDriver": "...", "frequency": "...", "persona": "..." }],
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "reviews-and-sentiment": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "sentimentSplit": { "positive": 65, "neutral": 20, "negative": 15 },
  "highlights": { "positive": ["..."], "negative": ["..."], "neutral": ["..."] },
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "competitor-landscape": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "competitors": [{ "name": "...", "website": "...", "differentiator": "...", "priceComparison": "...", "adLibraryUrl": "..." }],
  "commonClaims": ["..."],
  "strengths": "...",
  "weaknesses": "...",
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "tone-of-voice": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "style": "...",
  "recurringWords": ["..."],
  "emotionalRegister": "...",
  "recommendedAdTone": "...",
  "exampleSentences": ["..."],
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "organic-content-analysis": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "contentTypes": ["..."],
  "topPerforming": ["..."],
  "ugcPresence": "...",
  "adaptableForAds": ["..."],
  "existingAssets": ["..."],
  "missingAssets": ["..."],
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "seasonality": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "seasonalPeaks": ["..."],
  "relevantEvents": ["..."],
  "bestTimingForAds": "...",
  "seasonalAngles": ["..."],
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "ad-angle-opportunities": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "concepts": [{ "name": "...", "targetPersona": "...", "awarenessLevel": "...", "type": "...", "hookLine": "...", "visualHook": "...", "coreMessage": "...", "whyThisWorks": "...", "suggestedFormat": "..." }]
}`,
  "creative-diversity-matrix": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "personas": ["..."],
  "angleTypes": ["..."],
  "matrix": {},
  "minimumConcepts": 10,
  "highPotentialCombinations": ["..."],
  "testingPriority": ["..."],
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
  "pain-point-quotes": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "quotes": [{ "quote": "...", "source": "...", "persona": "...", "reason": "..." }]
}`,
  "funnel-checklist": `{
  "summary": "2-3 Sätze Zusammenfassung",
  "items": [{ "label": "...", "description": "...", "link": "...", "warning": "" }],
  "benchmarks": "...",
  "body": "Strukturierter Markdown-Text mit ## Überschriften und - Bulletpoints..."
}`,
};

/**
 * Prompt for the Deep Research Agent — broad research query, no JSON requirement.
 * Now covers all 14 sections.
 */
export function buildDeepResearchPrompt(profile: BrandProfile): string {
  return `
Erstelle ein umfassendes Ad-Research-Briefing für die Marke "${profile.name}" (${profile.url}).

KONTEXT: Seit Metas Andromeda-Update (2025) ist Creative Diversity der wichtigste Performance-Hebel. Dieses Briefing muss Persona-spezifisch und Diversity-optimiert sein.

Brand-Details:
- Kategorie: ${profile.category}
- Zielmarkt: ${profile.market}
- Preissegment: ${profile.priceSegment}
- Produkte: ${profile.products.join(", ") || "Noch nicht identifiziert"}
${profile.description ? `- Beschreibung: ${profile.description}` : ""}

Recherchiere und schreibe die folgenden 14 Sektionen:

## 1. Produkt & Brand
Was verkauft ${profile.name}? Produkte, Inhaltsstoffe, Preise, USP, Positionierung, Brand-Story.

## 2. Offer-Bewertung
Bewerte das Offer: Problem-Größe, Lösungs-Klarheit, Preis-Rechtfertigung, Social Proof, Vertrauenswürdigkeit, Risk Reversal. Offer-Verbesserungsvorschläge (Bundles, Garantien, Urgency, Anker-Effekte).

## 3. Buyer Personas (PDA Framework)
3-5 detaillierte Buyer Personas: Name, Demografie, Kernmotivation, Pain Point, Kaufbarriere, Awareness-Stufe (Schwartz), Ansprache-Tonfall, Informationsquellen.

## 4. Market Awareness Level (Eugene Schwartz)
Gesamtmarkt auf Schwartz-Skala einordnen (Stufe 1-5). Headline-Guidance, Claims to Avoid, Direktheitslevel.

## 5. Kunden-Pain-Points
Top 5-7 Pain Points mit emotionalem Treiber und Häufigkeit. Jedem Pain Point eine Persona zuordnen.

## 6. Kundenbewertungen & Stimmung
Echte Bewertungen von Amazon, Trustpilot, Reddit. Sentiment-Split. Positive/Negative/Neutrale Highlights.

## 7. Wettbewerbslandschaft
3-5 Wettbewerber: Website, Differenzierung, Preis, Ad-Strategie, Meta Ad Library Links.

## 8. Tone-of-Voice-Analyse
Kommunikationsstil, wiederkehrende Wörter, emotionaler Register, empfohlener Ad-Ton, Beispielsätze.

## 9. Organischer Content & Social-Media-Analyse
Content-Typen, Top-Performer, UGC-Präsenz, adaptierbare Inhalte, vorhandene/fehlende Assets.

## 10. Saisonalitäts- und Timing-Profil
Saisonale Peaks, Shopping-Events, bestes Timing, saisonale Ad-Angles.

## 11. Ad-Angle-Möglichkeiten (Andromeda-optimiert)
10 GRUNDVERSCHIEDENE Ad-Konzepte: Persona, Awareness-Stufe, Typ, Hook-Zeile, visueller Hook, Kernbotschaft, Format.

## 12. Creative Diversity Matrix
Personas × Angle-Typen Matrix als Produktionsplan. Höchstes Potenzial, Test-Prioritäten.

## 13. Pain-Point-Zitate-Sammlung
10-15 echte/realistische Zitate mit Quelle, Persona-Zuordnung und Begründung.

## 14. Website & Funnel-Checkliste
Ladezeit, Mobile-Optimierung, Above the Fold, Social Proof, Checkout, Trust, Pixel, UTM.

Schreibe alles auf Deutsch. Sei spezifisch und detailliert. Verknüpfe die Sektionen (Personas → Pain Points → Ad-Konzepte → Matrix).
`.trim();
}

/**
 * Claude Synthesis — System Prompt containing JSON schema + rules.
 * Used for both Gemini Deep Research and Manus AI raw output.
 */
export function buildClaudeSynthesisSystemPrompt(profile: BrandProfile): string {
  const basePrompt = buildResearchPrompt(profile);
  const jsonStart = basePrompt.indexOf("{");
  const jsonSchemaSection = basePrompt.slice(jsonStart);

  return `Du bist ein erfahrener Performance-Marketing-Stratege. Du strukturierst Research-Ergebnisse in ein exaktes JSON-Format für ein Ad-Research-Dashboard.

MARKE: ${profile.name} (${profile.url})
KATEGORIE: ${profile.category}
ZIELMARKT: ${profile.market}
PREISSEGMENT: ${profile.priceSegment}

AUFGABE: Du bekommst rohes Research-Material. Strukturiere es in das folgende JSON-Format. Übernimm so viele konkrete Details, Zitate und Beispiele wie möglich aus der Research. Ergänze fehlende Sektionen mit fundierten Analysen basierend auf deinem Wissen.

WICHTIG FÜR "body"-FELDER: Verwende IMMER klare Markdown-Strukturierung mit ## Überschriften, - Bulletpoints und **fett markierten** Schlüsselbegriffen. KEINE langen Fließtextblöcke — stattdessen kurze Absätze und Aufzählungslisten für optimale Lesbarkeit im Dashboard.

ANTWORTE AUSSCHLIESSLICH mit einem einzelnen validen JSON-Objekt. Kein Text davor oder danach. Kein Markdown-Codeblock.

Das JSON muss exakt diese Struktur haben:

${jsonSchemaSection}`;
}

/**
 * Claude Synthesis — User message with raw markdown from the research provider.
 */
export function buildClaudeSynthesisUserPrompt(rawMarkdown: string): string {
  return `Hier ist das rohe Research-Ergebnis. Strukturiere es in das JSON-Format aus deinen Instruktionen:

---
${rawMarkdown}
---`;
}

/**
 * Claude Regeneration — System prompt for regenerating a single section.
 */
export function buildClaudeRegenerationSystemPrompt(
  profile: BrandProfile,
  sectionKey: ResearchSectionKey,
): string {
  return `Du bist ein erfahrener Performance-Marketing-Stratege. Generiere eine einzelne Research-Sektion für ${profile.name} (${profile.url}) neu.

KATEGORIE: ${profile.category}
ZIELMARKT: ${profile.market}
PREISSEGMENT: ${profile.priceSegment}

Gehe tiefer als zuvor. Finde spezifischere Details, mehr realistische Kundenstimmen, mehr umsetzbare Insights.
Schreibe auf Deutsch.

ANTWORTE AUSSCHLIESSLICH mit einem einzelnen validen JSON-Objekt in dieser Struktur:

${SECTION_JSON_TEMPLATES[sectionKey]}

Valides JSON. Kein Text davor oder danach. Kein Markdown-Codeblock.`;
}

/**
 * Claude Regeneration — User message with existing context.
 */
export function buildClaudeRegenerationUserPrompt(existingContext: string): string {
  return `Hier ist der bestehende Research-Kontext aus anderen Sektionen:
---
${existingContext}
---

Generiere die Sektion neu mit frischer, verbesserter Research basierend auf diesem Kontext.`;
}
