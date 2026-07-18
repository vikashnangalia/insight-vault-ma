import type { Deal } from "@/data/deals";
import { supabase } from "@/integrations/supabase/client";

const CACHE_KEY = "insurance_news_cache_v1";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

type CacheShape = { ts: number; deals: Deal[] };

function readCache(): Deal[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheShape;
    if (!parsed?.ts || !Array.isArray(parsed.deals)) return null;
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.deals;
  } catch {
    return null;
  }
}

function writeCache(deals: Deal[]) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ ts: Date.now(), deals } satisfies CacheShape),
    );
  } catch {
    /* ignore quota errors */
  }
}

export async function fetchRSSDeals(): Promise<Deal[]> {
  const cached = readCache();
  if (cached && cached.length > 0) return cached;

  try {
    const { data, error } = await supabase.functions.invoke("insurance-news");
    if (error) {
      console.warn("insurance-news invoke error", error);
      return [];
    }
    const articles = (data?.articles ?? []) as Deal[];
    if (articles.length > 0) writeCache(articles);
    return articles;
  } catch (e) {
    console.warn("insurance-news fetch failed", e);
    return [];
  }
}
