export type DealType =
  | "full_acquisition"
  | "majority_stake"
  | "minority_investment"
  | "divestiture"
  | "merger_of_equals";

export interface ValuationInputs {
  dealType: DealType;
  purchasePrice: number; // $M (EV for acquisition; investment size for minority/majority; proceeds for divestiture)
  stakePct: number; // % stake acquired (for majority/minority/divestiture)
  costBasis: number; // $M — seller's cost basis for divestiture gain calc
  targetRevenue: number; // $M
  targetEbitda: number; // $M
  acquirerRevenue: number; // $M
  acquirerEbitda: number; // $M
  acquirerShares: number; // M shares
  acquirerSharePrice: number; // $
  costSynergiesPct: number; // %
  revenueSynergiesPct: number; // %
  cashPct: number; // 0-100
  debtPct: number; // 0-100
  interestRate: number; // %
  taxRate: number; // %
  timeHorizon: number; // years
  scenario: "base" | "optimistic" | "pessimistic";
}

export const dealTypeLabels: Record<DealType, string> = {
  full_acquisition: "Full Acquisition",
  majority_stake: "Majority Stake",
  minority_investment: "Minority Investment",
  divestiture: "Divestiture (Seller View)",
  merger_of_equals: "Merger of Equals",
};

export const defaultInputs: ValuationInputs = {
  dealType: "full_acquisition",
  purchasePrice: 1200,
  stakePct: 100,
  costBasis: 600,
  targetRevenue: 450,
  targetEbitda: 90,
  acquirerRevenue: 3200,
  acquirerEbitda: 720,
  acquirerShares: 120,
  acquirerSharePrice: 85,
  costSynergiesPct: 8,
  revenueSynergiesPct: 3,
  cashPct: 60,
  debtPct: 70,
  interestRate: 6,
  taxRate: 25,
  timeHorizon: 5,
  scenario: "base",
};

export const presetByDealType = (t: DealType): Partial<ValuationInputs> => {
  switch (t) {
    case "full_acquisition":
      return { stakePct: 100, costSynergiesPct: 8, revenueSynergiesPct: 3 };
    case "majority_stake":
      return { stakePct: 60, costSynergiesPct: 5, revenueSynergiesPct: 2 };
    case "minority_investment":
      return { stakePct: 20, costSynergiesPct: 0, revenueSynergiesPct: 1, cashPct: 100, debtPct: 0 };
    case "divestiture":
      return { stakePct: 100, costSynergiesPct: 0, revenueSynergiesPct: 0 };
    case "merger_of_equals":
      return { stakePct: 100, cashPct: 0, debtPct: 0, costSynergiesPct: 10, revenueSynergiesPct: 4 };
  }
};

export const scenarioMultiplier = (s: ValuationInputs["scenario"]) =>
  s === "optimistic" ? 1.25 : s === "pessimistic" ? 0.6 : 1;

export interface ValuationOutputs {
  evEbitdaMultiple: number;
  impliedEnterpriseValue: number; // back-calculated from stake
  combinedRevenue: number;
  combinedEbitda: number;
  combinedMargin: number;
  costSynergies: number;
  revenueSynergiesEbitda: number;
  totalSynergies: number;
  acquirerEps: number;
  proFormaEps: number;
  accretionPct: number;
  paybackYears: number;
  irr: number;
  yearly: Array<{ year: number; synergies: number; ebitda: number }>;
  // Seller-specific (divestiture)
  netProceeds: number;
  gainOnSale: number;
  afterTaxProceeds: number;
  // Investor-specific (minority)
  ownershipEarnings: number;
}

export function calcValuation(i: ValuationInputs): ValuationOutputs {
  const sm = scenarioMultiplier(i.scenario);
  const stake = Math.max(0.01, Math.min(100, i.stakePct)) / 100;

  // Implied 100% EV: if minority/majority, scale price by stake
  const impliedEnterpriseValue =
    i.dealType === "minority_investment" || i.dealType === "majority_stake"
      ? i.purchasePrice / stake
      : i.purchasePrice;

  const evEbitdaMultiple = i.targetEbitda > 0 ? impliedEnterpriseValue / i.targetEbitda : 0;

  // Synergies only meaningful when control is acquired
  const synergiesActive =
    i.dealType === "full_acquisition" ||
    i.dealType === "majority_stake" ||
    i.dealType === "merger_of_equals";

  const combinedRevenueBase = i.acquirerRevenue + i.targetRevenue;
  const revSynergies = synergiesActive ? combinedRevenueBase * (i.revenueSynergiesPct / 100) * sm : 0;
  const combinedRevenue = combinedRevenueBase + revSynergies;
  const targetOpex = Math.max(0, i.targetRevenue - i.targetEbitda);
  const costSynergies = synergiesActive ? targetOpex * (i.costSynergiesPct / 100) * sm : 0;
  const acqMargin = i.acquirerRevenue > 0 ? i.acquirerEbitda / i.acquirerRevenue : 0.2;
  const revenueSynergiesEbitda = revSynergies * acqMargin;
  const totalSynergies = costSynergies + revenueSynergiesEbitda;
  const combinedEbitda = i.acquirerEbitda + i.targetEbitda + totalSynergies;
  const combinedMargin = combinedRevenue > 0 ? combinedEbitda / combinedRevenue : 0;

  // Financing on the actual cash outlay (purchasePrice as paid)
  const cashConsideration = i.purchasePrice * (i.cashPct / 100);
  const stockConsideration = i.purchasePrice - cashConsideration;
  const debtRaised = cashConsideration * (i.debtPct / 100);
  const newShares = i.acquirerSharePrice > 0 ? stockConsideration / i.acquirerSharePrice : 0;

  const acquirerNI = i.acquirerEbitda * (1 - i.taxRate / 100);
  const acquirerEps = i.acquirerShares > 0 ? acquirerNI / i.acquirerShares : 0;

  // For minority: only equity-method income share, no consolidation
  const targetNI = i.targetEbitda * (1 - i.taxRate / 100);
  const ownershipEarnings = targetNI * stake;

  let proFormaEps = acquirerEps;
  let accretionPct = 0;
  if (i.dealType === "minority_investment") {
    const interestExpense = debtRaised * (i.interestRate / 100);
    const proFormaNI = acquirerNI + ownershipEarnings - interestExpense * (1 - i.taxRate / 100);
    const proFormaShares = i.acquirerShares + newShares;
    proFormaEps = proFormaShares > 0 ? proFormaNI / proFormaShares : 0;
    accretionPct = acquirerEps > 0 ? ((proFormaEps - acquirerEps) / acquirerEps) * 100 : 0;
  } else if (i.dealType !== "divestiture") {
    const interestExpense = debtRaised * (i.interestRate / 100);
    // Minority interest deduction for majority stake
    const consolidatedEbitda = combinedEbitda;
    const proFormaPretax = consolidatedEbitda - interestExpense;
    let proFormaNI = proFormaPretax * (1 - i.taxRate / 100);
    if (i.dealType === "majority_stake") {
      const minorityShare = i.targetEbitda * (1 - i.taxRate / 100) * (1 - stake);
      proFormaNI -= minorityShare;
    }
    const proFormaShares = i.acquirerShares + newShares;
    proFormaEps = proFormaShares > 0 ? proFormaNI / proFormaShares : 0;
    accretionPct = acquirerEps > 0 ? ((proFormaEps - acquirerEps) / acquirerEps) * 100 : 0;
  }

  // Synergy ramp
  const ramp = [0.25, 0.6, 0.9, 1, 1];
  const yearly: ValuationOutputs["yearly"] = [];
  let cumSyn = 0;
  let paybackYears = 0;
  for (let y = 1; y <= i.timeHorizon; y++) {
    const factor = ramp[Math.min(y - 1, ramp.length - 1)];
    const ySyn = totalSynergies * factor;
    cumSyn += ySyn * (1 - i.taxRate / 100);
    if (!paybackYears && cumSyn >= i.purchasePrice * 0.15) paybackYears = y;
    yearly.push({ year: y, synergies: ySyn, ebitda: i.acquirerEbitda + i.targetEbitda + ySyn });
  }
  if (!paybackYears) paybackYears = i.timeHorizon + 1;

  const exitMultiple = evEbitdaMultiple || 10;
  const terminalEbitda = yearly[yearly.length - 1]?.ebitda ?? combinedEbitda;
  const terminalValue = terminalEbitda * exitMultiple * (i.dealType === "minority_investment" ? stake : 1);
  const equityInvested = Math.max(1, i.purchasePrice - debtRaised);
  const irr =
    equityInvested > 0
      ? (Math.pow(terminalValue / equityInvested, 1 / i.timeHorizon) - 1) * 100
      : 0;

  // Divestiture seller metrics
  const netProceeds = i.purchasePrice; // assume gross = net for simplicity
  const gainOnSale = Math.max(0, netProceeds - i.costBasis);
  const afterTaxProceeds = netProceeds - gainOnSale * (i.taxRate / 100);

  return {
    evEbitdaMultiple,
    impliedEnterpriseValue,
    combinedRevenue,
    combinedEbitda,
    combinedMargin,
    costSynergies,
    revenueSynergiesEbitda,
    totalSynergies,
    acquirerEps,
    proFormaEps,
    accretionPct,
    paybackYears,
    irr,
    yearly,
    netProceeds,
    gainOnSale,
    afterTaxProceeds,
    ownershipEarnings,
  };
}

export const fmt$ = (n: number) =>
  Math.abs(n) >= 1000 ? `$${(n / 1000).toFixed(2)}B` : `$${n.toFixed(0)}M`;
export const fmtPct = (n: number, d = 1) => `${n.toFixed(d)}%`;
export const fmtX = (n: number) => `${n.toFixed(1)}x`;
