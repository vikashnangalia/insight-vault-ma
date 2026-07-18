import { motion } from "framer-motion";
import { Handshake, Rocket, Scissors, Brain, FileSearch, ShieldCheck, Zap } from "lucide-react";

const lanes = [
  {
    icon: Handshake,
    label: "M&A",
    when: "When to Acquire",
    points: [
      "Capital surplus exceeds organic deployment runway",
      "Target offers distribution, talent, or tech that would take 3+ years to build",
      "Combined ratio improvement of 200+ bps is realistic post-integration",
    ],
  },
  {
    icon: Rocket,
    label: "IPO",
    when: "When to Go Public",
    points: [
      "Sustained 15%+ premium growth with disciplined loss ratios",
      "Need for permanent capital to fund specialty or international expansion",
      "Public peers trade at meaningful premiums to private comps",
    ],
  },
  {
    icon: Scissors,
    label: "Divestiture",
    when: "When to Divest",
    points: [
      "Run-off blocks or non-core lines tying up risk-based capital",
      "Geographic or product overlap creating regulatory drag",
      "Strategic buyer willing to pay above hold-to-maturity value",
    ],
  },
];

const aiInsights = [
  {
    icon: FileSearch,
    title: "Due Diligence at 10x Speed",
    body: "Generative AI parses thousands of policy documents, claims files, and reinsurance treaties in hours — surfacing concentration risk and reserve gaps human teams miss.",
  },
  {
    icon: Brain,
    title: "Sharper Underwriting Models",
    body: "Acquirers value targets on the lift their data brings to ML pricing models. Clean, labeled claims data can swing valuations by 1–2 turns of EBITDA.",
  },
  {
    icon: ShieldCheck,
    title: "Claims & Fraud Automation",
    body: "Post-deal, AI-driven claims triage reduces leakage by 3–7% and accelerates STP rates — among the fastest synergies in the first 12 months.",
  },
  {
    icon: Zap,
    title: "Embedded & Real-Time Distribution",
    body: "Acquirers pay premium multiples for AI-powered platforms that quote, bind, and service in seconds at the point of sale.",
  },
];

const StrategicLens = () => (
  <section className="mt-20">
    <div className="mx-auto max-w-3xl text-center">
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
        Strategic Lens · 2026 Outlook
      </span>
      <h3 className="mt-2 font-heading text-2xl font-bold text-foreground md:text-3xl">
        Decision Framework &amp; the <span className="gold-text">AI-Driven Future</span>
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-excerpt md:text-base">
        When should insurers pursue M&amp;A, an IPO, or a divestiture — and how is AI
        reshaping every stage of the deal lifecycle? A forward-looking view for
        operators and investors.
      </p>
    </div>

    {/* Decision lanes */}
    <div className="mt-10">
      <div className="mb-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Decision Triggers
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {lanes.map((l, i) => (
          <motion.div
            key={l.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="relative overflow-hidden rounded-lg border border-border bg-card p-5 transition-colors hover:border-gold-dim"
          >
            <div className="absolute inset-x-0 top-0 h-[2px] gold-gradient opacity-60" />
            <div className="mb-3 flex items-center gap-2">
              <div className="rounded-md bg-secondary p-2">
                <l.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                {l.label}
              </span>
            </div>
            <h4 className="font-heading text-lg font-semibold text-foreground">{l.when}</h4>
            <ul className="mt-3 space-y-2">
              {l.points.map((pt) => (
                <li key={pt} className="flex gap-2 text-sm leading-relaxed text-excerpt">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>

    {/* AI insights */}
    <div className="mt-12">
      <div className="mb-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          AI in Insurance M&amp;A
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {aiInsights.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className="group relative overflow-hidden rounded-lg border border-border bg-card p-5 transition-all hover:border-gold-dim"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--gold)/0.08),transparent_60%)] opacity-0 transition-opacity group-hover:opacity-100" />
            <div className="relative mb-3 flex items-center gap-2">
              <div className="rounded-md bg-secondary p-2">
                <it.icon className="h-4 w-4 text-primary" />
              </div>
              <h4 className="font-heading text-base font-semibold text-foreground">
                {it.title}
              </h4>
            </div>
            <p className="relative text-sm leading-relaxed text-excerpt">{it.body}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default StrategicLens;
