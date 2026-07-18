// Insurance M&A news proxy — fetches NewsData.io with strict insurance filtering
// Returns normalized articles for the frontend feed.
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

interface NewsDataArticle {
  article_id?: string;
  title?: string;
  link?: string;
  description?: string;
  pubDate?: string;
  source_id?: string;
  source_name?: string;
  country?: string[];
  category?: string[];
  language?: string;
}

interface NewsDataResponse {
  status?: string;
  results?: NewsDataArticle[];
  message?: string;
}

const INSURANCE_TERMS = [
  "insurance",
  "insurer",
  "reinsurance",
  "reinsurer",
  "underwriter",
  "underwriting",
  "broker",
  "brokerage",
  "carrier",
  "p&c",
  "property & casualty",
  "property and casualty",
  "specialty insurance",
  "life insurance",
  "annuity",
  "annuities",
  "lloyd's",
  "lloyds",
  "msa",
  "mga",
  "managing general agent",
  "cat bond",
  "catastrophe bond",
  "ils",
];

const DEAL_TERMS = [
  "acquire",
  "acquires",
  "acquisition",
  "acquired",
  "merge",
  "merger",
  "merges",
  "buy ",
  "buys ",
  "buyout",
  "deal",
  "agreement to acquire",
  "to acquire",
  "divest",
  "divestiture",
  "divestment",
  "sells",
  "sell ",
  "sale of",
  "stake",
  "ipo",
  "secondary offering",
  "take private",
  "take-private",
  "combine",
  "combines",
  "combination",
  "transaction",
  "private equity",
  "consolidat",
];

// Headlines containing these terms are almost certainly off-topic.
const NEGATIVE_TERMS = [
  "auto insurance quote",
  "car insurance quote",
  "best insurance",
  "cheapest",
  "how to save",
  "obamacare",
  "medicare advantage enrollment",
  "health insurance marketplace",
  "weather forecast",
  "sports",
  "celebrity",
  "recipe",
];

function isInsuranceMA(title: string, description: string): boolean {
  const text = `${title} ${description}`.toLowerCase();
  if (NEGATIVE_TERMS.some((t) => text.includes(t))) return false;
  const hasInsurance = INSURANCE_TERMS.some((t) => text.includes(t));
  const hasDeal = DEAL_TERMS.some((t) => text.includes(t));
  return hasInsurance && hasDeal;
}

function daysAgoFrom(pubDate?: string): number {
  if (!pubDate) return 30;
  const d = new Date(pubDate.replace(" ", "T") + "Z");
  if (isNaN(d.getTime())) return 30;
  const ms = Date.now() - d.getTime();
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

function inferCategory(title: string, description: string): string {
  const t = `${title} ${description}`.toLowerCase();
  if (/(reinsur|cat bond|catastrophe bond|retrocession|ils|sidecar)/.test(t)) return "Reinsurance";
  if (/(life insurance|annuit|retirement|pension|long-term care|life & health|life and health)/.test(t)) return "Life & Health";
  if (/(broker|brokerage|mga|managing general agent|agency|intermediary)/.test(t)) return "Brokers";
  if (/(p&c|property & casualty|property and casualty|specialty insur|carrier|underwrit)/.test(t)) return "P&C";
  return "P&C";
}

function inferTag(category: string, title: string, description: string): string {
  const t = `${title} ${description}`.toLowerCase();
  let action = "Acquisition";
  if (/(merger|merges|combine|combines|combination)/.test(t)) action = "Merger";
  else if (/(divest|sells|sale of)/.test(t)) action = "Divestiture";
  else if (/(ipo|secondary offering)/.test(t)) action = "IPO";
  else if (/(cat bond|catastrophe bond)/.test(t)) action = "Cat Bond";
  else if (/(partnership|joint venture|sidecar)/.test(t)) action = "Strategic Partnership";
  return `${category} • ${action}`;
}

function inferDealValue(title: string, description: string): number {
  const text = `${title} ${description}`;
  // Match $X.XB or $XXX million
  const billion = text.match(/\$\s?(\d+(?:\.\d+)?)\s*(billion|bn|b)\b/i);
  if (billion) return parseFloat(billion[1]);
  const million = text.match(/\$\s?(\d+(?:\.\d+)?)\s*(million|mn|m)\b/i);
  if (million) return Math.round((parseFloat(million[1]) / 1000) * 100) / 100;
  return 0;
}

function cleanExcerpt(description: string, fallback: string): string {
  const src = (description || fallback || "").trim();
  if (!src) return "";
  // Strip HTML tags and collapse whitespace
  const cleaned = src.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  if (cleaned.length <= 240) return cleaned;
  return cleaned.slice(0, 237).trimEnd() + "…";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("NEWSDATA_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ articles: [], error: "NEWSDATA_API_KEY not configured" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // NewsData free tier doesn't accept complex Boolean queries on /latest.
    // Use a simple high-signal query and rely on strict server-side filtering below.
    const url = new URL("https://newsdata.io/api/1/latest");
    url.searchParams.set("apikey", apiKey);
    url.searchParams.set("q", "insurance acquisition");
    url.searchParams.set("language", "en");
    url.searchParams.set("country", "us");
    url.searchParams.set("category", "business");
    url.searchParams.set("size", "10");

    const res = await fetch(url.toString());
    const data: NewsDataResponse = await res.json();

    if (!res.ok || data.status !== "success") {
      console.error("NewsData error", res.status, data?.message);
      return new Response(
        JSON.stringify({ articles: [], error: data?.message || `Status ${res.status}` }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const seen = new Set<string>();
    const articles = (data.results || [])
      .filter((a) => a.title && a.link)
      .filter((a) => isInsuranceMA(a.title!, a.description || ""))
      .filter((a) => {
        const key = (a.title || "").toLowerCase().slice(0, 80);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((a, i) => {
        const title = a.title!.trim();
        const description = a.description || "";
        const category = inferCategory(title, description);
        const tag = inferTag(category, title, description);
        const dealValue = inferDealValue(title, description);
        const daysAgo = daysAgoFrom(a.pubDate);
        return {
          id: `nd-${a.article_id || i}`,
          tag,
          headline: title,
          excerpt: cleanExcerpt(description, title),
          source: a.source_name || a.source_id || "NewsData",
          daysAgo,
          dealValue,
          category,
          link: a.link,
          report: { strategic: "", impact: "", risks: "", outlook: "" },
        };
      })
      .sort((a, b) => a.daysAgo - b.daysAgo || b.dealValue - a.dealValue)
      .slice(0, 12);

    return new Response(JSON.stringify({ articles }), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=900",
      },
    });
  } catch (err) {
    console.error("insurance-news error", err);
    return new Response(
      JSON.stringify({ articles: [], error: String(err) }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
