import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  TrendingUp,
  DollarSign,
  Target,
  Sparkles,
  Info,
  Loader2,
  FileText,
  Briefcase,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  ValuationInputs,
  DealType,
  calcValuation,
  defaultInputs,
  dealTypeLabels,
  presetByDealType,
  fmt$,
  fmtPct,
  fmtX,
} from "@/lib/valuation";



const FieldRow = ({
  label,
  hint,
  suffix,
  value,
  onChange,
  step = 1,
}: {
  label: string;
  hint: string;
  suffix?: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Tooltip>
        <TooltipTrigger asChild>
          <Info className="h-3 w-3 cursor-help text-muted-foreground/60" />
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-[220px] text-xs">
          {hint}
        </TooltipContent>
      </Tooltip>
    </div>
    <div className="relative">
      <Input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="h-9 bg-secondary/40 pr-10 text-sm font-mono text-foreground"
      />
      {suffix && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {suffix}
        </span>
      )}
    </div>
  </div>
);

const MetricCard = ({
  icon: Icon,
  label,
  value,
  sub,
  positive,
}: {
  icon: typeof Target;
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/40"
  >
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <Icon className="h-4 w-4 text-primary/70" />
    </div>
    <div
      className={`mt-2 font-heading text-2xl font-bold ${
        positive === undefined ? "gold-text" : positive ? "text-emerald-400" : "text-rose-400"
      }`}
    >
      {value}
    </div>
    {sub && <p className="mt-1 text-[11px] text-muted-foreground">{sub}</p>}
  </motion.div>
);

const Valuator = () => {
  const [inputs, setInputs] = useState<ValuationInputs>(defaultInputs);
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const out = useMemo(() => calcValuation(inputs), [inputs]);

  const update = <K extends keyof ValuationInputs>(k: K, v: ValuationInputs[K]) =>
    setInputs((p) => ({ ...p, [k]: v }));

  const setDealType = (t: DealType) =>
    setInputs((p) => ({ ...p, dealType: t, ...presetByDealType(t) }));

  const t = inputs.dealType;
  const isAcquisition = t === "full_acquisition";
  const isMajority = t === "majority_stake";
  const isMinority = t === "minority_investment";
  const isDivestiture = t === "divestiture";
  const isMoE = t === "merger_of_equals";
  const showAcquirer = !isDivestiture;
  const showSynergies = isAcquisition || isMajority || isMoE;
  const showFinancing = !isDivestiture && !isMoE;
  const showStake = isMajority || isMinority || isDivestiture;

  const priceLabel = isDivestiture
    ? "Sale Proceeds"
    : isMinority
    ? "Investment Size"
    : isMajority
    ? "Consideration Paid"
    : "Purchase Price (EV)";
  const priceHint = isDivestiture
    ? "Gross proceeds received from the sale, in $M."
    : isMinority
    ? "Capital deployed for the minority stake, in $M."
    : isMajority
    ? "Cash + stock paid for the majority stake, in $M."
    : "Enterprise value paid for the target, in $M.";

  const ebitdaBridge = [
    { name: "Acquirer", value: inputs.acquirerEbitda },
    { name: "Target", value: inputs.targetEbitda },
    { name: "Cost Syn.", value: out.costSynergies },
    { name: "Rev. Syn.", value: out.revenueSynergiesEbitda },
    { name: "Combined", value: out.combinedEbitda },
  ];

  const generateReport = async () => {
    setLoading(true);
    setReport(null);
    try {
      const prompt = `You are a senior M&A analyst. Produce a concise professional valuation memo (markdown, ~250 words) for the following insurance deal.

DEAL TYPE: ${dealTypeLabels[inputs.dealType]}
INPUTS:
- Headline Price/Proceeds: ${fmt$(inputs.purchasePrice)} ${showStake ? `for ${inputs.stakePct}% stake` : ""}
- Implied 100% EV: ${fmt$(out.impliedEnterpriseValue)}
- Target Revenue / EBITDA: ${fmt$(inputs.targetRevenue)} / ${fmt$(inputs.targetEbitda)}
${showAcquirer ? `- Acquirer Revenue / EBITDA: ${fmt$(inputs.acquirerRevenue)} / ${fmt$(inputs.acquirerEbitda)}` : ""}
${showSynergies ? `- Cost Syn: ${inputs.costSynergiesPct}% | Revenue Syn: ${inputs.revenueSynergiesPct}%` : ""}
${showFinancing ? `- Structure: ${inputs.cashPct}% Cash / ${100 - inputs.cashPct}% Stock | Debt: ${inputs.debtPct}%` : ""}
- Scenario: ${inputs.scenario.toUpperCase()} | Horizon: ${inputs.timeHorizon}y

OUTPUTS:
- EV/EBITDA: ${fmtX(out.evEbitdaMultiple)}
- Combined EBITDA: ${fmt$(out.combinedEbitda)} (${fmtPct(out.combinedMargin * 100)})
- Total Synergies: ${fmt$(out.totalSynergies)}
- EPS Accretion: ${fmtPct(out.accretionPct)}
- Payback: ${out.paybackYears}y | IRR: ${fmtPct(out.irr)}
${isDivestiture ? `- Gain on Sale: ${fmt$(out.gainOnSale)} | After-Tax Proceeds: ${fmt$(out.afterTaxProceeds)}` : ""}

Sections: ## Deal Summary, ## Valuation Assessment, ## ${
        isDivestiture ? "Seller Economics" : isMinority ? "Investment Returns" : "Synergy & Accretion"
      }, ## Risks, ## Recommendation. Be insightful and specific.`;

      const { data, error } = await supabase.functions.invoke("gemini-proxy", {
        body: { parts: [{ text: prompt }], json: false },
      });
      if (error || !data?.text) throw new Error("AI is busy, please try again in a moment.");
      const text = data.text as string;
      if (!text) throw new Error("No response");
      setReport(text);
    } catch (e) {
      toast({ title: "Report failed", description: String(e), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Header />
        <main className="container py-8 md:py-12">
          <div className="mb-8">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
                Financial Modelling Sandbox
              </span>
            </div>
            <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight md:text-4xl">
              Deal <span className="gold-text">Valuator</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Model accretion/dilution, synergies, IRR and payback on insurance M&A
              transactions in real time. Adjust assumptions, stress-test scenarios, and export an
              AI-generated investment memo.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
            {/* Sidebar inputs */}
            <aside className="rounded-2xl border border-border bg-card/60 p-5">
              <h3 className="mb-4 font-heading text-sm font-bold uppercase tracking-widest text-primary">
                Deal Parameters
              </h3>

              <div className="space-y-5">
                {/* Deal type */}
                <div>
                  <div className="mb-2 flex items-center gap-1.5">
                    <Briefcase className="h-3 w-3 text-primary" />
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                      Deal Type
                    </p>
                  </div>
                  <Select value={inputs.dealType} onValueChange={(v) => setDealType(v as DealType)}>
                    <SelectTrigger className="h-9 bg-secondary/40 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(dealTypeLabels) as DealType[]).map((k) => (
                        <SelectItem key={k} value={k} className="text-sm">
                          {dealTypeLabels[k]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Transaction */}
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Transaction
                  </p>
                  <div className="space-y-3">
                    <FieldRow
                      label={priceLabel}
                      hint={priceHint}
                      suffix="$M"
                      value={inputs.purchasePrice}
                      onChange={(v) => update("purchasePrice", v)}
                      step={10}
                    />
                    {showStake && (
                      <FieldRow
                        label="Stake Acquired"
                        hint="Percentage equity interest acquired or divested."
                        suffix="%"
                        value={inputs.stakePct}
                        onChange={(v) => update("stakePct", Math.min(100, Math.max(0, v)))}
                      />
                    )}
                    {isDivestiture && (
                      <FieldRow
                        label="Cost Basis"
                        hint="Seller's accounting cost basis in the divested asset."
                        suffix="$M"
                        value={inputs.costBasis}
                        onChange={(v) => update("costBasis", v)}
                        step={10}
                      />
                    )}
                  </div>
                </div>

                {/* Target */}
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {isDivestiture ? "Divested Business" : "Target"}
                  </p>
                  <div className="space-y-3">
                    <FieldRow label="Revenue" hint="LTM revenue." suffix="$M"
                      value={inputs.targetRevenue} onChange={(v) => update("targetRevenue", v)} step={10} />
                    <FieldRow label="EBITDA" hint="LTM EBITDA." suffix="$M"
                      value={inputs.targetEbitda} onChange={(v) => update("targetEbitda", v)} step={5} />
                  </div>
                </div>

                {/* Acquirer */}
                {showAcquirer && (
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                      {isMoE ? "Partner (Equal)" : "Acquirer"}
                    </p>
                    <div className="space-y-3">
                      <FieldRow label="Revenue" hint="LTM revenue of the acquirer." suffix="$M"
                        value={inputs.acquirerRevenue} onChange={(v) => update("acquirerRevenue", v)} step={10} />
                      <FieldRow label="EBITDA" hint="LTM EBITDA of the acquirer." suffix="$M"
                        value={inputs.acquirerEbitda} onChange={(v) => update("acquirerEbitda", v)} step={5} />
                      <FieldRow label="Shares Outstanding" hint="Diluted shares outstanding (millions)." suffix="M"
                        value={inputs.acquirerShares} onChange={(v) => update("acquirerShares", v)} />
                      <FieldRow label="Share Price" hint="Current acquirer share price ($)." suffix="$"
                        value={inputs.acquirerSharePrice} onChange={(v) => update("acquirerSharePrice", v)} />
                    </div>
                  </div>
                )}

                {/* Synergies */}
                {showSynergies && (
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                      Synergies
                    </p>
                    <div className="space-y-3">
                      <FieldRow label="Cost Synergies" hint="Run-rate cost synergies as % of target opex base." suffix="%"
                        value={inputs.costSynergiesPct} onChange={(v) => update("costSynergiesPct", v)} />
                      <FieldRow label="Revenue Synergies" hint="Cross-sell revenue uplift as % of combined revenue." suffix="%"
                        value={inputs.revenueSynergiesPct} onChange={(v) => update("revenueSynergiesPct", v)} />
                    </div>
                  </div>
                )}

                {/* Structure & Financing */}
                {showFinancing && (
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                      Structure & Financing
                    </p>
                    <div className="space-y-3">
                      <FieldRow label="Cash Consideration" hint="% of price paid in cash. Remainder = stock." suffix="%"
                        value={inputs.cashPct} onChange={(v) => update("cashPct", Math.min(100, Math.max(0, v)))} />
                      <FieldRow label="Debt Financing" hint="% of cash consideration funded with new debt." suffix="%"
                        value={inputs.debtPct} onChange={(v) => update("debtPct", Math.min(100, Math.max(0, v)))} />
                      <FieldRow label="Interest Rate" hint="Blended cost of new debt." suffix="%"
                        value={inputs.interestRate} onChange={(v) => update("interestRate", v)} step={0.25} />
                    </div>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Assumptions
                  </p>
                  <div className="space-y-3">
                    <FieldRow label="Tax Rate" hint="Effective tax rate." suffix="%"
                      value={inputs.taxRate} onChange={(v) => update("taxRate", v)} />
                    <FieldRow label="Time Horizon" hint="Years over which synergies and IRR are evaluated." suffix="Y"
                      value={inputs.timeHorizon} onChange={(v) => update("timeHorizon", Math.max(3, Math.min(7, v)))} />
                  </div>
                </div>
              </div>
            </aside>

            {/* Main results */}
            <section className="space-y-6">
              {/* Scenario tabs */}
              <Tabs
                value={inputs.scenario}
                onValueChange={(v) => update("scenario", v as ValuationInputs["scenario"])}
              >
                <TabsList className="grid w-full grid-cols-3 bg-card/60">
                  <TabsTrigger value="pessimistic">Pessimistic</TabsTrigger>
                  <TabsTrigger value="base">Base Case</TabsTrigger>
                  <TabsTrigger value="optimistic">Optimistic</TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Headline metrics */}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <MetricCard icon={Target} label="EV / EBITDA" value={fmtX(out.evEbitdaMultiple)}
                  sub={showStake ? `Implied 100% EV ${fmt$(out.impliedEnterpriseValue)}` : "Implied entry multiple"} />

                {isDivestiture ? (
                  <>
                    <MetricCard icon={DollarSign} label="Gain on Sale" value={fmt$(out.gainOnSale)}
                      sub={`vs basis ${fmt$(inputs.costBasis)}`} positive={out.gainOnSale > 0} />
                    <MetricCard icon={TrendingUp} label="After-Tax Proceeds" value={fmt$(out.afterTaxProceeds)}
                      sub={`Tax @ ${inputs.taxRate}%`} />
                    <MetricCard icon={Sparkles} label="Implied Multiple" value={fmtX(out.evEbitdaMultiple)}
                      sub="Exit EV / EBITDA" />
                  </>
                ) : isMinority ? (
                  <>
                    <MetricCard icon={DollarSign} label="Earnings Share" value={fmt$(out.ownershipEarnings)}
                      sub={`${inputs.stakePct}% of target NI`} />
                    <MetricCard icon={TrendingUp} label="EPS Impact"
                      value={`${out.accretionPct >= 0 ? "+" : ""}${fmtPct(out.accretionPct)}`}
                      positive={out.accretionPct >= 0} sub="Equity-method" />
                    <MetricCard icon={Sparkles} label="Estimated IRR" value={fmtPct(out.irr)}
                      sub={`${inputs.timeHorizon}y, terminal exit`} positive={out.irr >= 12} />
                  </>
                ) : (
                  <>
                    <MetricCard icon={TrendingUp} label="EPS Accretion"
                      value={`${out.accretionPct >= 0 ? "+" : ""}${fmtPct(out.accretionPct)}`}
                      sub={`vs $${out.acquirerEps.toFixed(2)} standalone`}
                      positive={out.accretionPct >= 0} />
                    <MetricCard icon={DollarSign} label="Synergy Payback"
                      value={`${out.paybackYears}y`} sub="To 15% of EV recovered" />
                    <MetricCard icon={Sparkles} label="Estimated IRR" value={fmtPct(out.irr)}
                      sub={`${inputs.timeHorizon}y, terminal exit`} positive={out.irr >= 12} />
                  </>
                )}
              </div>

              {/* Combined metrics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {isDivestiture ? "Remaining Revenue" : "Combined Revenue"}
                  </p>
                  <p className="mt-1 font-heading text-xl font-bold">{fmt$(out.combinedRevenue)}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {isDivestiture ? "Remaining EBITDA" : "Combined EBITDA"}
                  </p>
                  <p className="mt-1 font-heading text-xl font-bold">{fmt$(out.combinedEbitda)}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    EBITDA Margin
                  </p>
                  <p className="mt-1 font-heading text-xl font-bold gold-text">
                    {fmtPct(out.combinedMargin * 100)}
                  </p>
                </div>
              </div>

              {/* Charts */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-5">
                  <h4 className="mb-4 font-heading text-sm font-bold">EBITDA Bridge</h4>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={ebitdaBridge}>
                      <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <RTooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        formatter={(v: number) => fmt$(v)}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                  <h4 className="mb-4 font-heading text-sm font-bold">Synergy Realization</h4>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={out.yearly}>
                      <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={11}
                        tickFormatter={(y) => `Y${y}`} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <RTooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        formatter={(v: number) => fmt$(v)}
                        labelFormatter={(y) => `Year ${y}`}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Line type="monotone" dataKey="synergies" stroke="hsl(var(--primary))"
                        strokeWidth={2.5} dot={{ r: 3 }} name="Synergies" />
                      <Line type="monotone" dataKey="ebitda" stroke="hsl(var(--gold-glow))"
                        strokeWidth={2} strokeDasharray="4 4" dot={false} name="Combined EBITDA" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Report generator */}
              <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-card to-card/40 p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h4 className="font-heading text-base font-bold">AI Investment Memo</h4>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Generate an executive-grade {dealTypeLabels[inputs.dealType]} memo using the current model assumptions.
                    </p>
                  </div>
                  <Button onClick={generateReport} disabled={loading} className="gold-gradient text-primary-foreground">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                    {loading ? "Generating..." : "Generate Professional Report"}
                  </Button>
                </div>
                {report && (
                  <motion.pre
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-5 max-h-[480px] overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-background/60 p-4 font-body text-sm leading-relaxed text-foreground"
                  >
                    {report}
                  </motion.pre>
                )}
              </div>
            </section>
          </div>
        </main>
        <BottomNav />
      </div>
    </TooltipProvider>
  );
};

export default Valuator;
