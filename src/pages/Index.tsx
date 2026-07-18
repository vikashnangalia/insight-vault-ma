import { useState, useMemo, useEffect } from "react";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import SearchBar from "@/components/SearchBar";
import FilterChips from "@/components/FilterChips";
import DealCard from "@/components/DealCard";
import IntelligenceModal from "@/components/IntelligenceModal";
import { deals as staticDeals, timeRanges, type Deal } from "@/data/deals";
import { fetchRSSDeals } from "@/lib/rss";
import { Loader2 } from "lucide-react";
import DashboardSummary from "@/components/DashboardSummary";
import TrendChart from "@/components/TrendChart";
import ValueCreated from "@/components/ValueCreated";
import StrategicLens from "@/components/StrategicLens";
import ToolsMarketplace from "@/components/ToolsMarketplace";

const Index = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [timeRangeId, setTimeRangeId] = useState<string>("90d");
  const activeRange = timeRanges.find((t) => t.id === timeRangeId) ?? timeRanges[1];
  const [feedDeals, setFeedDeals] = useState<Deal[]>(staticDeals);
  const [feedLoading, setFeedLoading] = useState(true);
  const [isSample, setIsSample] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchRSSDeals()
      .then((live) => {
        if (cancelled) return;
        if (live.length >= 4) {
          // Merge: live first, then top up to 12 with curated (deduped by headline)
          const seen = new Set(live.map((d) => d.headline.toLowerCase()));
          const filler = staticDeals.filter((d) => !seen.has(d.headline.toLowerCase()));
          const merged = [...live, ...filler].slice(0, 12);
          setFeedDeals(merged);
          setIsSample(false);
        } else {
          setFeedDeals(staticDeals.slice(0, 12));
          setIsSample(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeedDeals(staticDeals.slice(0, 12));
          setIsSample(true);
        }
      })
      .finally(() => {
        if (!cancelled) setFeedLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    return feedDeals
      .filter((d) => {
        const matchCat = category === "All" || d.category === category;
        const matchSearch =
          !search ||
          d.headline.toLowerCase().includes(search.toLowerCase()) ||
          d.excerpt.toLowerCase().includes(search.toLowerCase());
        const matchTime =
          d.daysAgo >= activeRange.minDays && d.daysAgo <= activeRange.maxDays;
        return matchCat && matchSearch && matchTime;
      })
      .sort((a, b) => a.daysAgo - b.daysAgo || b.dealValue - a.dealValue);
  }, [search, category, activeRange, feedDeals]);

  const handleViewIntelligence = (deal: Deal) => {
    setSelectedDeal(deal);
  };


  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header />

      <main className="container py-8 md:py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-heading text-2xl font-bold text-foreground md:text-4xl">
            Insurance M&A <span className="gold-text">Strategic Intelligence</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-excerpt md:text-base">
            Your premium intelligence platform for US Insurance M&A. Get curated deals,
            AI-powered insights, and tools to evaluate opportunities — all in one place.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-2xl space-y-4">
          <SearchBar value={search} onChange={setSearch} />
          <FilterChips active={category} onSelect={setCategory} />
          <div className="flex flex-wrap items-center gap-2">
            {timeRanges.map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeRangeId(t.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  timeRangeId === t.id
                    ? "gold-gradient text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {!feedLoading && filtered.length > 0 && (
          <div className="mt-12">
            <div className="mx-auto mb-6 max-w-3xl text-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                Market Pulse
              </span>
              <h3 className="mt-2 font-heading text-2xl font-bold text-foreground md:text-3xl">
                Market <span className="gold-text">Summary</span>
              </h3>
            </div>
            <DashboardSummary deals={filtered} />
            <TrendChart deals={filtered} range={activeRange} />
          </div>
        )}

        <ValueCreated />

        <section className="mt-20">
          <div className="mb-5 flex items-baseline justify-between">
            <h3 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              Latest Strategic <span className="gold-text">Deals</span>
              {isSample && (
                <span className="ml-2 rounded bg-primary/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary">
                  Curated
                </span>
              )}
            </h3>
            <span className="text-xs text-muted-foreground">
              {feedLoading ? "Loading…" : `${Math.min(filtered.length, 8)} of ${filtered.length}`}
            </span>
          </div>

          {feedLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="ml-3 text-sm text-muted-foreground">
                Fetching latest intelligence…
              </span>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {filtered.slice(0, 8).map((deal, i) => (
                  <DealCard key={deal.id} deal={deal} index={i} onView={handleViewIntelligence} />
                ))}
              </div>
              {filtered.length === 0 && (
                <p className="mt-8 text-center text-sm text-muted-foreground">
                  No recent insurance M&amp;A news found at the moment. Please check back soon.
                </p>
              )}
            </>
          )}
        </section>

        <StrategicLens />

        <ToolsMarketplace />
      </main>

      <IntelligenceModal deal={selectedDeal} onClose={() => setSelectedDeal(null)} />
      <BottomNav />
    </div>
  );
};

export default Index;
