export interface BrandProfile {
  url: string;
  name: string;
  category: BrandCategory;
  market: TargetMarket;
  priceSegment: PriceSegment;
  products: string[];
  description: string;
  rawScrapedData: string;
}

export type BrandCategory =
  | "skincare"
  | "supplements"
  | "fashion"
  | "food"
  | "tech"
  | "fitness"
  | "beauty"
  | "home"
  | "pets"
  | "other";

export type TargetMarket = "DACH" | "US" | "UK" | "EU" | "Global";

export type PriceSegment = "budget" | "mid-range" | "premium" | "luxury";

export type ResearchSectionKey =
  | "product-and-brand"
  | "offer-assessment"
  | "buyer-personas"
  | "awareness-level"
  | "customer-pain-points"
  | "reviews-and-sentiment"
  | "competitor-landscape"
  | "tone-of-voice"
  | "organic-content-analysis"
  | "seasonality"
  | "ad-angle-opportunities"
  | "creative-diversity-matrix"
  | "pain-point-quotes"
  | "funnel-checklist";

// ---- Structured data types from Gemini JSON ----

export interface ProductInfo {
  name: string;
  ingredients?: string;
  price?: string;
}

export interface PainPointInfo {
  problem: string;
  emotionalDriver?: string;
  frequency?: string;
  persona?: string;
}

export interface SentimentSplit {
  positive: number;
  neutral: number;
  negative: number;
}

export interface SentimentHighlights {
  positive: string[];
  negative: string[];
  neutral: string[];
}

export interface CompetitorInfo {
  name: string;
  website?: string;
  differentiator?: string;
  priceComparison?: string;
  adLibraryUrl?: string;
}

export interface AdConceptInfo {
  name: string;
  type?: string;
  targetPersona?: string;
  awarenessLevel?: string;
  hookLine?: string;
  visualHook?: string;
  coreMessage?: string;
  whyThisWorks?: string;
  suggestedFormat?: string;
}

export interface PainPointQuoteInfo {
  quote: string;
  source?: string;
  persona?: string;
  reason?: string;
}

// New: Offer Assessment
export type OfferRating = "strong" | "medium" | "weak";

export interface OfferCriterion {
  name: string;
  rating: OfferRating;
  explanation: string;
}

export interface OfferImprovement {
  title: string;
  description: string;
}

// New: Buyer Persona
export interface BuyerPersonaInfo {
  name: string;
  demographics?: string;
  coreMotivation?: string;
  mainPainPoint?: string;
  purchaseBarrier?: string;
  awarenessLevel?: string;
  tonOfVoice?: string;
  informationSources?: string[];
}

// New: Diversity Matrix Cell
export interface MatrixCell {
  conceptNumber?: number;
  format?: string;
  potential?: "high" | "medium" | "low";
}

// New: Funnel Check Item
export interface FunnelCheckItem {
  label: string;
  description?: string;
  link?: string;
  warning?: string;
}

// ---- Per-section structured data ----

export interface ProductAndBrandData {
  summary: string;
  products: ProductInfo[];
  usp: string;
  positioning: string;
  brandStory?: string;
  body: string;
}

export interface OfferAssessmentData {
  summary: string;
  criteria: OfferCriterion[];
  improvements: OfferImprovement[];
  offerWarning?: string;
  body: string;
}

export interface BuyerPersonasData {
  summary: string;
  personas: BuyerPersonaInfo[];
  body: string;
}

export interface AwarenessLevelData {
  summary: string;
  overallLevel: string;
  levelNumber: number;
  reasoning: string;
  headlineGuidance: string;
  claimsToAvoid: string;
  directnessLevel: string;
  body: string;
}

export interface CustomerPainPointsData {
  summary: string;
  painPoints: PainPointInfo[];
  body: string;
}

export interface ReviewsAndSentimentData {
  summary: string;
  sentimentSplit: SentimentSplit;
  highlights: SentimentHighlights;
  body: string;
}

export interface CompetitorLandscapeData {
  summary: string;
  competitors: CompetitorInfo[];
  commonClaims: string[];
  strengths: string;
  weaknesses: string;
  body: string;
}

export interface ToneOfVoiceData {
  summary: string;
  style: string;
  recurringWords: string[];
  emotionalRegister: string;
  recommendedAdTone: string;
  exampleSentences: string[];
  body: string;
}

export interface OrganicContentData {
  summary: string;
  contentTypes: string[];
  topPerforming: string[];
  ugcPresence: string;
  adaptableForAds: string[];
  existingAssets: string[];
  missingAssets: string[];
  body: string;
}

export interface SeasonalityData {
  summary: string;
  seasonalPeaks: string[];
  relevantEvents: string[];
  bestTimingForAds: string;
  seasonalAngles: string[];
  body: string;
}

export interface AdAngleOpportunitiesData {
  summary: string;
  concepts: AdConceptInfo[];
}

export interface CreativeDiversityMatrixData {
  summary: string;
  personas: string[];
  angleTypes: string[];
  matrix: Record<string, Record<string, MatrixCell>>;
  minimumConcepts: number;
  highPotentialCombinations: string[];
  testingPriority: string[];
  body: string;
}

export interface PainPointQuotesData {
  summary: string;
  quotes: PainPointQuoteInfo[];
}

export interface FunnelChecklistData {
  summary: string;
  items: FunnelCheckItem[];
  benchmarks?: string;
  body: string;
}

// Full structured response from Gemini
export interface StructuredResearchData {
  productAndBrand: ProductAndBrandData;
  offerAssessment: OfferAssessmentData;
  buyerPersonas: BuyerPersonasData;
  awarenessLevel: AwarenessLevelData;
  customerPainPoints: CustomerPainPointsData;
  reviewsAndSentiment: ReviewsAndSentimentData;
  competitorLandscape: CompetitorLandscapeData;
  toneOfVoice: ToneOfVoiceData;
  organicContentAnalysis: OrganicContentData;
  seasonality: SeasonalityData;
  adAngleOpportunities: AdAngleOpportunitiesData;
  creativeDiversityMatrix: CreativeDiversityMatrixData;
  painPointQuotes: PainPointQuotesData;
  funnelChecklist: FunnelChecklistData;
}

// Union of all section data types
export type AnySectionData =
  | ProductAndBrandData
  | OfferAssessmentData
  | BuyerPersonasData
  | AwarenessLevelData
  | CustomerPainPointsData
  | ReviewsAndSentimentData
  | CompetitorLandscapeData
  | ToneOfVoiceData
  | OrganicContentData
  | SeasonalityData
  | AdAngleOpportunitiesData
  | CreativeDiversityMatrixData
  | PainPointQuotesData
  | FunnelChecklistData;

// ---- Mapping constants ----

export const SECTION_KEY_TO_JSON_KEY: Record<ResearchSectionKey, keyof StructuredResearchData> = {
  "product-and-brand": "productAndBrand",
  "offer-assessment": "offerAssessment",
  "buyer-personas": "buyerPersonas",
  "awareness-level": "awarenessLevel",
  "customer-pain-points": "customerPainPoints",
  "reviews-and-sentiment": "reviewsAndSentiment",
  "competitor-landscape": "competitorLandscape",
  "tone-of-voice": "toneOfVoice",
  "organic-content-analysis": "organicContentAnalysis",
  "seasonality": "seasonality",
  "ad-angle-opportunities": "adAngleOpportunities",
  "creative-diversity-matrix": "creativeDiversityMatrix",
  "pain-point-quotes": "painPointQuotes",
  "funnel-checklist": "funnelChecklist",
};

// Section group definitions for UI rendering
export type SectionGroup = "brand-analysis" | "market-research" | "creative-strategy";

export const SECTION_GROUPS: { key: SectionGroup; title: string; icon: string; sections: ResearchSectionKey[] }[] = [
  {
    key: "brand-analysis",
    title: "Brand-Analyse",
    icon: "Search",
    sections: ["product-and-brand", "offer-assessment", "buyer-personas", "awareness-level"],
  },
  {
    key: "market-research",
    title: "Markt-Research",
    icon: "BarChart3",
    sections: ["customer-pain-points", "reviews-and-sentiment", "competitor-landscape", "tone-of-voice", "organic-content-analysis", "seasonality"],
  },
  {
    key: "creative-strategy",
    title: "Creative-Strategie",
    icon: "Target",
    sections: ["ad-angle-opportunities", "creative-diversity-matrix", "pain-point-quotes", "funnel-checklist"],
  },
];

// ---- Core interfaces (updated) ----

export interface ResearchSection {
  key: ResearchSectionKey;
  title: string;
  icon: string;
  content: string; // Markdown for exports
  isLoading: boolean;
  isCollapsed: boolean;
  structuredData?: AnySectionData;
  summary?: string;
}

export interface ResearchResult {
  id: string;
  brandProfile: BrandProfile;
  sections: ResearchSection[];
  fullMarkdown: string;
  structuredData?: StructuredResearchData;
  createdAt: string;
  tags: {
    category: BrandCategory;
    market: TargetMarket;
    priceSegment: PriceSegment;
  };
}

export interface HistoryEntry {
  id: string;
  brandName: string;
  brandUrl: string;
  category: BrandCategory;
  market: TargetMarket;
  priceSegment: PriceSegment;
  createdAt: string;
  sections: ResearchSection[];
  fullMarkdown: string;
  structuredData?: StructuredResearchData;
}

export type AppState =
  | "idle"
  | "scraping"
  | "confirming"
  | "researching"
  | "done"
  | "error";

export type ResearchProvider = "gemini" | "manus" | "claude";
export type ClaudeModel = "claude-sonnet-4-6" | "claude-opus-4-6";

export interface ApiKeys {
  gemini: string | null;
  anthropic: string | null;
  manus: string | null;
}

export interface ResearchStatus {
  provider: ResearchProvider;
  phase: "starting" | "researching" | "synthesizing" | "completed" | "failed";
  progress?: string;
  progressPercent?: number; // 0-100, for Claude streaming progress
  currentSection?: string; // Human-readable section name being generated
  rawMarkdown?: string;
  error?: string;
  interactionId?: string; // Gemini-specific
  taskId?: string; // Manus-specific
}

export interface ScrapeResponse {
  success: boolean;
  data?: {
    suggestedName: string;
    suggestedCategory: BrandCategory;
    suggestedPriceSegment: PriceSegment;
    description: string;
    detectedProducts: string[];
    rawScrapedData: string;
  };
  error?: string;
}

export const SECTION_META: {
  key: ResearchSectionKey;
  title: string;
  icon: string;
}[] = [
  { key: "product-and-brand", title: "Produkt & Brand", icon: "Package" },
  { key: "offer-assessment", title: "Offer-Bewertung", icon: "BadgeCheck" },
  { key: "buyer-personas", title: "Buyer Personas", icon: "Users" },
  { key: "awareness-level", title: "Market Awareness Level", icon: "Brain" },
  { key: "customer-pain-points", title: "Kunden-Pain-Points", icon: "HeartCrack" },
  { key: "reviews-and-sentiment", title: "Bewertungen & Sentiment", icon: "MessageSquare" },
  { key: "competitor-landscape", title: "Wettbewerbslandschaft", icon: "Swords" },
  { key: "tone-of-voice", title: "Tone of Voice", icon: "Mic" },
  { key: "organic-content-analysis", title: "Organischer Content", icon: "Share2" },
  { key: "seasonality", title: "Saisonalität & Timing", icon: "Calendar" },
  { key: "ad-angle-opportunities", title: "Ad-Konzepte", icon: "Lightbulb" },
  { key: "creative-diversity-matrix", title: "Creative Diversity Matrix", icon: "Grid3X3" },
  { key: "pain-point-quotes", title: "Pain-Point-Zitate", icon: "Quote" },
  { key: "funnel-checklist", title: "Website & Funnel-Checkliste", icon: "CheckSquare" },
];

export function createEmptySections(): ResearchSection[] {
  return SECTION_META.map((meta) => ({
    key: meta.key,
    title: meta.title,
    icon: meta.icon,
    content: "",
    isLoading: true,
    isCollapsed: false,
  }));
}
