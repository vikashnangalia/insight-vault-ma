import { motion } from "framer-motion";
import { TrendingUp, Layers, Globe2, Sparkles } from "lucide-react";

const points = [
  {
    icon: TrendingUp,
    title: "Revenue Synergies",
    body: "Cross-selling P&C, life, and specialty lines into combined distribution networks typically lifts written premium by 8–14% within 24 months.",
  },
  {
    icon: Layers,
    title: "Cost & Capital Efficiency",
    body: "Consolidated reinsurance treaties, shared services, and rationalized tech stacks routinely unlock 15–25% expense ratio improvement.",
  },
  {
    icon: Globe2,
    title: "Market Access",
    body: "Bolt-on MGAs and broker roll-ups give acquirers immediate entry into specialty verticals without the multi-year build cost.",
  },
  {
    icon: Sparkles,
    title: "Capability Acquisition",
    body: "InsurTech tuck-ins accelerate AI-driven underwriting, embedded distribution, and claims automation — capabilities that take 5+ years to build organically.",
  },
];

const ValueCreated = () => (
  <section className="mt-16">
    <div className="mx-auto max-w-3xl text-center">
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
        Strategic Lens
      </span>
      <h3 className="mt-2 font-heading text-2xl font-bold text-foreground md:text-3xl">
        Value Created Through <span className="gold-text">M&amp;A</span>
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-excerpt md:text-base">
        Insurance M&amp;A consistently outperforms organic growth on four dimensions.
        Here is where the value actually compounds.
      </p>
    </div>

    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {points.map((p, i) => (
        <motion.div
          key={p.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06, duration: 0.4 }}
          className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-gold-dim"
        >
          <div className="mb-3 flex items-center gap-2">
            <div className="rounded-md bg-secondary p-2">
              <p.icon className="h-4 w-4 text-primary" />
            </div>
            <h4 className="font-heading text-base font-semibold text-foreground">
              {p.title}
            </h4>
          </div>
          <p className="text-sm leading-relaxed text-excerpt">{p.body}</p>
        </motion.div>
      ))}
    </div>
  </section>
);

export default ValueCreated;
