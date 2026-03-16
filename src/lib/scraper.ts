import * as cheerio from "cheerio";
import type { BrandCategory, PriceSegment } from "@/lib/types";

interface ScrapedData {
  suggestedName: string;
  suggestedCategory: BrandCategory;
  suggestedPriceSegment: PriceSegment;
  description: string;
  detectedProducts: string[];
  rawScrapedData: string;
}

const CATEGORY_KEYWORDS: Record<BrandCategory, string[]> = {
  skincare: [
    "skincare",
    "skin care",
    "serum",
    "moisturizer",
    "cleanser",
    "retinol",
    "spf",
    "sunscreen",
    "hautpflege",
  ],
  supplements: [
    "supplement",
    "vitamin",
    "protein",
    "collagen",
    "omega",
    "probiotic",
    "nahrungsergänzung",
  ],
  fashion: [
    "fashion",
    "clothing",
    "apparel",
    "dress",
    "shoes",
    "wear",
    "outfit",
    "mode",
    "kleidung",
  ],
  food: [
    "food",
    "snack",
    "organic",
    "coffee",
    "tea",
    "meal",
    "recipe",
    "lebensmittel",
    "essen",
  ],
  tech: [
    "technology",
    "software",
    "app",
    "device",
    "gadget",
    "smart",
    "digital",
    "technologie",
  ],
  fitness: [
    "fitness",
    "workout",
    "gym",
    "exercise",
    "training",
    "sport",
    "athletic",
  ],
  beauty: [
    "beauty",
    "makeup",
    "cosmetic",
    "lipstick",
    "foundation",
    "mascara",
    "kosmetik",
  ],
  home: [
    "home",
    "furniture",
    "decor",
    "kitchen",
    "interior",
    "wohnen",
    "möbel",
    "einrichtung",
  ],
  pets: [
    "pet",
    "dog",
    "cat",
    "animal",
    "veterinary",
    "haustier",
    "hund",
    "katze",
  ],
  other: [],
};

const PRICE_KEYWORDS: Record<PriceSegment, string[]> = {
  luxury: ["luxury", "luxus", "exclusive", "exklusiv", "premium collection"],
  premium: ["premium", "high-quality", "hochwertig", "professional"],
  "mid-range": ["affordable", "value", "quality", "qualität"],
  budget: ["budget", "cheap", "günstig", "discount", "sale", "deal"],
};

function detectCategory(text: string): BrandCategory {
  const lower = text.toLowerCase();
  let bestMatch: BrandCategory = "other";
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const score = keywords.filter((kw) => lower.includes(kw)).length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = category as BrandCategory;
    }
  }

  return bestMatch;
}

function detectPriceSegment(text: string): PriceSegment {
  const lower = text.toLowerCase();

  // Check for price indicators
  const priceMatches = lower.match(/[\$€£]\s*(\d+[.,]?\d*)/g);
  if (priceMatches) {
    const prices = priceMatches
      .map((p) => parseFloat(p.replace(/[^\d.,]/g, "").replace(",", ".")))
      .filter((p) => !isNaN(p));

    if (prices.length > 0) {
      const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
      if (avgPrice > 200) return "luxury";
      if (avgPrice > 50) return "premium";
      if (avgPrice > 15) return "mid-range";
      return "budget";
    }
  }

  // Fallback to keyword detection
  for (const [segment, keywords] of Object.entries(PRICE_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return segment as PriceSegment;
    }
  }

  return "mid-range";
}

function extractProducts($: cheerio.CheerioAPI): string[] {
  const products = new Set<string>();

  // Look for product-related elements
  const productSelectors = [
    ".product-title",
    ".product-name",
    "[class*='product'] h2",
    "[class*='product'] h3",
    ".product-card h2",
    ".product-card h3",
    "[data-product-title]",
    ".product-item-name",
  ];

  for (const selector of productSelectors) {
    $(selector).each((_, el) => {
      const text = $(el).text().trim();
      if (text && text.length > 2 && text.length < 100) {
        products.add(text);
      }
    });
  }

  return Array.from(products).slice(0, 10);
}

export async function scrapeUrl(url: string): Promise<ScrapedData> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,de;q=0.8",
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove script, style, nav, footer elements
    $("script, style, nav, footer, header, noscript, iframe").remove();

    // Extract meta data
    const title = $("title").text().trim();
    const metaDescription =
      $('meta[name="description"]').attr("content")?.trim() || "";
    const ogTitle =
      $('meta[property="og:title"]').attr("content")?.trim() || "";
    const ogDescription =
      $('meta[property="og:description"]').attr("content")?.trim() || "";

    // Extract headings
    const headings: string[] = [];
    $("h1, h2").each((_, el) => {
      const text = $(el).text().trim();
      if (text && text.length > 2) {
        headings.push(text);
      }
    });

    // Extract products
    const detectedProducts = extractProducts($);

    // Get visible body text
    const bodyText = $("body").text().replace(/\s+/g, " ").trim();
    const rawScrapedData = bodyText.slice(0, 8000);

    // Determine brand name
    const suggestedName = ogTitle || title.split(/[|\-–—]/)[0].trim() || "";

    // Determine description
    const description = ogDescription || metaDescription || "";

    // Detect category and price
    const fullText = `${title} ${description} ${headings.join(" ")} ${rawScrapedData}`;
    const suggestedCategory = detectCategory(fullText);
    const suggestedPriceSegment = detectPriceSegment(fullText);

    return {
      suggestedName,
      suggestedCategory,
      suggestedPriceSegment,
      description,
      detectedProducts,
      rawScrapedData,
    };
  } finally {
    clearTimeout(timeout);
  }
}
