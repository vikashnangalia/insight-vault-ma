import { motion } from "framer-motion";
import { Calculator, Workflow, FolderLock, Users, LineChart, Sparkles } from "lucide-react";

const tools = [
  {
    icon: Calculator,
    name: "Valuation Sandbox",
    status: "Coming Soon",
    body: "Model deal scenarios with live multiples, synergy assumptions, and accretion / dilution analysis tailored to insurance carriers and MGAs.",
  },
  {
    icon: Workflow,
    name: "Post-M&A Transition Hub",
    status: "In Design",
    body: "Day-1 to Day-365 integration playbooks, synergy trackers, and milestone dashboards built for insurance operating models.",
  },
  {
    icon: FolderLock,
    name: "Secure Document Sharing",
    status: "Coming Soon",
    body: "Encrypted data rooms with granular permissions, watermarking, and AI-assisted Q&A for diligence and reinsurance reviews.",
  },
  {
    icon: Users,
    name: "Buyer & Target Network",
    status: "Private Beta",
    body: "A curated marketplace connecting strategic acquirers, sponsors, and sellers across the US insurance landscape.",
  },
  {
    icon: LineChart,
    name: "Live Comps & Multiples",
    status: "Coming Soon",
    body: "Real-time public comps, precedent transactions, and sector benchmarks — refreshed continuously by our intelligence engine.",
  },
  {
    icon: Sparkles,
    name: "AI Deal Copilot",
    status: "In Development",
    body: "Ask strategic questions across deals, filings, and your own documents. Generate memos, IC decks, and risk summaries in minutes.",
  },
];

const ToolsMarketplace = () => (
  <section className="mt-20">
    <div className="mx-auto max-w-3xl text-center">
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
        Platform · Coming Soon
      </span>
      <h3 className="mt-2 font-heading text-2xl font-bold text-foreground md:text-3xl">
        Tools &amp; <span className="gold-text">Marketplace</span>
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-excerpt md:text-base">
        One platform for the entire deal lifecycle — from sourcing and valuation to
        diligence, transaction execution, and post-merger integration.
      </p>
    </div>

    <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tools.map((t, i) => (
        <motion.div
          key={t.name}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.05, duration: 0.4 }}
          className="group relative overflow-hidden rounded-lg border border-border bg-card p-5 transition-all hover:border-gold-dim"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,hsl(var(--gold)/0.08),transparent_60%)] opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative mb-3 flex items-start justify-between gap-3">
            <div className="rounded-md bg-secondary p-2">
              <t.icon className="h-4 w-4 text-primary" />
            </div>
            <span className="rounded-full border border-gold-dim/40 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-primary">
              {t.status}
            </span>
          </div>
          <h4 className="relative font-heading text-base font-semibold text-foreground">
            {t.name}
          </h4>
          <p className="relative mt-2 text-sm leading-relaxed text-excerpt">{t.body}</p>
        </motion.div>
      ))}
    </div>

    <div className="mt-10 rounded-lg border border-gold-dim/40 bg-card p-6 text-center">
      <p className="font-heading text-base font-semibold text-foreground md:text-lg">
        The single platform for the entire <span className="gold-text">M&amp;A lifecycle</span>.
      </p>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-excerpt">
        Source intelligently. Diligence faster. Close with confidence. Integrate to value.
      </p>
    </div>
  </section>
);

export default ToolsMarketplace;
