import { motion } from "framer-motion";
import { Handshake, Rocket, Scissors } from "lucide-react";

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

const StrategicConsiderations = () => (
  <section className="mt-16">
    <div className="mx-auto max-w-3xl text-center">
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
        2026 Outlook
      </span>
      <h3 className="mt-2 font-heading text-2xl font-bold text-foreground md:text-3xl">
        Strategic <span className="gold-text">Considerations</span>
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-excerpt md:text-base">
        When should insurance companies consider M&amp;A, an IPO, or a divestiture in 2026?
        Use these triggers as a decision framework.
      </p>
    </div>

    <div className="mt-8 grid gap-4 md:grid-cols-3">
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
          <h4 className="font-heading text-lg font-semibold text-foreground">
            {l.when}
          </h4>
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
  </section>
);

export default StrategicConsiderations;
