import { motion } from "framer-motion";
import { Brain, FileSearch, ShieldCheck, Zap } from "lucide-react";

const insights = [
  {
    icon: FileSearch,
    title: "Due Diligence at 10x Speed",
    body: "Generative AI parses thousands of policy documents, claims files, and reinsurance treaties in hours instead of weeks — surfacing concentration risk and reserve adequacy gaps that human teams routinely miss.",
  },
  {
    icon: Brain,
    title: "Sharper Underwriting Models",
    body: "Acquirers now value targets on the lift their data brings to ML pricing models. A book of clean, labeled claims data can swing valuations by 1–2 turns of EBITDA.",
  },
  {
    icon: ShieldCheck,
    title: "Claims & Fraud Automation",
    body: "Post-deal, AI-driven claims triage reduces leakage by 3–7% and accelerates STP rates — one of the fastest synergies to realize in the first 12 months.",
  },
  {
    icon: Zap,
    title: "Embedded & Real-Time Distribution",
    body: "AI-powered embedded insurance is reshaping deal theses: acquirers pay premium multiples for platforms that can quote, bind, and service in seconds at the point of sale.",
  },
];

const AIInsuranceMA = () => (
  <section className="mt-16">
    <div className="mx-auto max-w-3xl text-center">
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
        Forward View
      </span>
      <h3 className="mt-2 font-heading text-2xl font-bold text-foreground md:text-3xl">
        AI in Insurance <span className="gold-text">M&amp;A</span>
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-excerpt md:text-base">
        AI is reshaping every stage of the deal lifecycle — from sourcing and diligence
        to integration and value realization.
      </p>
    </div>

    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {insights.map((it, i) => (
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
  </section>
);

export default AIInsuranceMA;
