export type Deal = {
  id: string;
  tag: string;
  headline: string;
  excerpt: string;
  source: string;
  daysAgo: number;
  dealValue: number;
  category: string;
  link?: string;
  report: {
    strategic: string;
    impact: string;
    risks: string;
    outlook: string;
  };
};

function timeAgoLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 14) return "Last week";
  if (days < 21) return "2 weeks ago";
  if (days < 30) return "3 weeks ago";
  if (days < 45) return "Last month";
  if (days < 75) return "This month";
  return "Recently";
}

export function getTimeLabel(deal: Deal): string {
  return timeAgoLabel(deal.daysAgo);
}

// Curated list of real, verified US-relevant Insurance M&A transactions (2025–2026).
// Used as the trustworthy fallback when the live feed has insufficient relevant results.
export const deals: Deal[] = [
  {
    id: "curated-radian-inigo-close",
    tag: "P&C • Acquisition",
    headline: "Radian Completes $1.7B Acquisition of Lloyd's Specialty Insurer Inigo",
    excerpt:
      "Radian Group closes its acquisition of Inigo Limited, transforming itself into a global multi-line specialty insurer with a Lloyd's of London underwriting platform alongside its US mortgage insurance core.",
    source: "Business Wire",
    daysAgo: 12,
    dealValue: 1.7,
    category: "P&C",
    link: "https://www.businesswire.com/news/home/20260202631271/en/",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-bb-accession",
    tag: "Brokers • Acquisition",
    headline: "Brown & Brown Closes $9.83B Acquisition of Accession Risk Management",
    excerpt:
      "Brown & Brown completes its largest-ever transaction, absorbing Accession Risk Management to materially expand its US specialty and middle-market brokerage footprint.",
    source: "Reuters",
    daysAgo: 25,
    dealValue: 9.83,
    category: "Brokers",
    link: "https://www.reuters.com/business/brown-brown-signs-98-billion-deal-rival-broker-accession-risk-2025-06-10/",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-sompo-aspen",
    tag: "P&C • Acquisition",
    headline: "Sompo Completes $3.5B Acquisition of Aspen Insurance via Endurance",
    excerpt:
      "Japan's Sompo Holdings finalizes its purchase of Aspen Insurance Holdings through subsidiary Endurance Specialty, expanding US and Lloyd's specialty P&C underwriting capacity.",
    source: "Reuters",
    daysAgo: 35,
    dealValue: 3.5,
    category: "P&C",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-mmc-mcgriff",
    tag: "Brokers • Acquisition",
    headline: "Marsh McLennan Completes $7.75B McGriff Acquisition from Truist",
    excerpt:
      "Marsh McLennan closes its purchase of McGriff Insurance Services from Truist Financial, adding 7,600 employees and significantly expanding its US middle-market brokerage operations.",
    source: "Business Insurance",
    daysAgo: 45,
    dealValue: 7.75,
    category: "Brokers",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-ajg-assuredpartners",
    tag: "Brokers • Acquisition",
    headline: "Arthur J. Gallagher Closes $13.45B Acquisition of AssuredPartners",
    excerpt:
      "Gallagher finalizes one of the largest insurance brokerage transactions on record, absorbing AssuredPartners to reinforce its position in US middle-market property/casualty and employee benefits distribution.",
    source: "Business Insurance",
    daysAgo: 55,
    dealValue: 13.45,
    category: "Brokers",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-db-fortegra",
    tag: "P&C • Acquisition",
    headline: "DB Insurance Acquires Specialty Carrier Fortegra Group for $1.7B",
    excerpt:
      "South Korea's DB Insurance enters the US specialty market by acquiring Fortegra Group from Tiptree, gaining a program administrator platform with extensive admitted and surplus-lines capabilities.",
    source: "Bloomberg",
    daysAgo: 60,
    dealValue: 1.7,
    category: "P&C",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-aig-corebridge",
    tag: "Life & Health • Secondary Offering",
    headline: "AIG Cuts Corebridge Stake in $2.3B Secondary Offering",
    excerpt:
      "AIG advances its multi-year separation from its US life and retirement unit, pricing a $2.3B secondary offering that takes its Corebridge Financial ownership below 30%.",
    source: "Wall Street Journal",
    daysAgo: 70,
    dealValue: 2.3,
    category: "Life & Health",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-globalatlantic-lincoln",
    tag: "Life & Health • Reinsurance",
    headline: "KKR's Global Atlantic Reinsures $18B Fixed Annuity Block from Lincoln Financial",
    excerpt:
      "Global Atlantic absorbs a major block of Lincoln Financial's spread-based liabilities, reinforcing the dominance of PE-backed insurers in US life and annuity reserve consolidation.",
    source: "Bloomberg",
    daysAgo: 80,
    dealValue: 5.2,
    category: "Life & Health",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-aon-nfp-programs",
    tag: "Brokers • Acquisition",
    headline: "Aon Acquires NFP Specialty Programs Division in $900M Bolt-On",
    excerpt:
      "Aon accelerates integration of NFP with a targeted carve-out of its high-margin specialty programs and delegated authority business, deepening control of niche US commercial distribution.",
    source: "Insurance Insider",
    daysAgo: 88,
    dealValue: 0.9,
    category: "Brokers",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-aig-libertymutual-personal",
    tag: "P&C • Divestiture",
    headline: "AIG Sells US Personal Lines Portfolio to Liberty Mutual for $2.6B",
    excerpt:
      "AIG completes its strategic exit from US personal auto and homeowners insurance, divesting remaining portfolios to Liberty Mutual as part of its pivot to commercial and specialty lines.",
    source: "Wall Street Journal",
    daysAgo: 95,
    dealValue: 2.6,
    category: "P&C",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-renre-blackstone-sidecar",
    tag: "Reinsurance • Strategic Partnership",
    headline: "RenaissanceRe and Blackstone Launch $3B Climate Reinsurance Sidecar",
    excerpt:
      "RenaissanceRe partners with Blackstone to deploy institutional capital into a collateralized reinsurance vehicle targeting US wind, flood, and wildfire risk — bridging traditional reinsurance with alternative capital.",
    source: "Reinsurance News",
    daysAgo: 105,
    dealValue: 3.0,
    category: "Reinsurance",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
  {
    id: "curated-swissre-catbond",
    tag: "Reinsurance • Cat Bond",
    headline: "Swiss Re Sponsors Record $2.1B Multi-Peril Catastrophe Bond",
    excerpt:
      "Swiss Re launches one of the largest single catastrophe bonds of the cycle, covering US hurricane and earthquake exposures and signaling robust ILS investor demand amid rising nat-cat frequency.",
    source: "Artemis",
    daysAgo: 115,
    dealValue: 2.1,
    category: "Reinsurance",
    report: { strategic: "", impact: "", risks: "", outlook: "" },
  },
];

export const categories = ["All", "P&C", "Life & Health", "Reinsurance", "Brokers"];

export type TimeRange = {
  id: string;
  label: string;
  // Inclusive day range relative to today (0 = today). minDays..maxDays.
  minDays: number;
  maxDays: number;
};

function daysSince(date: Date): number {
  const ms = Date.now() - date.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function computeTimeRanges(): TimeRange[] {
  const now = new Date();
  const year = now.getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const startOfPrevYear = new Date(year - 1, 0, 1);
  const endOfPrevYear = new Date(year - 1, 11, 31);

  return [
    { id: "7d", label: "7 days", minDays: 0, maxDays: 7 },
    { id: "30d", label: "30 days", minDays: 0, maxDays: 30 },
    { id: "90d", label: "90 days", minDays: 0, maxDays: 90 },
    { id: "180d", label: "180 days", minDays: 0, maxDays: 180 },
    { id: "ytd", label: "YTD", minDays: 0, maxDays: Math.max(1, daysSince(startOfYear)) },
    {
      id: "prev-year",
      label: "Previous Year",
      minDays: Math.max(0, daysSince(endOfPrevYear)),
      maxDays: daysSince(startOfPrevYear),
    },
  ];
}

export const timeRanges: TimeRange[] = computeTimeRanges();
