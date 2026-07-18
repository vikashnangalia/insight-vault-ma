const CATEGORY_KEYWORDS: Record<string, { keywords: string[]; weight: number }[]> = {
  "P&C": [
    { keywords: ["property", "casualty", "p&c", "auto", "homeowners", "commercial lines", "specialty lines", "personal lines", "workers comp", "general liability"], weight: 3 },
    { keywords: ["underwriting", "claims", "premium", "policy"], weight: 1 },
  ],
  "Life & Health": [
    { keywords: ["life insurance", "annuity", "annuities", "health insurance", "retirement", "pension", "long-term care", "life & health", "life and health", "group benefits"], weight: 3 },
    { keywords: ["mortality", "morbidity", "policyholder"], weight: 2 },
  ],
  Reinsurance: [
    { keywords: ["reinsurance", "reinsurer", "retrocession", "cat bond", "catastrophe bond", "ils", "sidecar", "collateralized"], weight: 3 },
    { keywords: ["cedant", "ceding", "treaty", "facultative", "nat-cat"], weight: 2 },
  ],
  Brokers: [
    { keywords: ["broker", "brokerage", "intermediary", "distribution", "agency", "agent", "mga", "program administrator"], weight: 3 },
    { keywords: ["commission", "placement", "wholesale"], weight: 1 },
  ],
  InsurTech: [
    { keywords: ["insurtech", "insur-tech", "digital insurance", "parametric"], weight: 3 },
    { keywords: ["ai-driven", "machine learning", "telematics", "embedded insurance"], weight: 2 },
  ],
};

export function inferCategory(headline: string, description: string): string {
  const text = `${headline} ${description}`.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [category, groups] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const group of groups) {
      for (const kw of group.keywords) {
        if (text.includes(kw)) {
          score += group.weight;
        }
      }
    }
    scores[category] = score;
  }

  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] > 0 ? best[0] : "General";
}
