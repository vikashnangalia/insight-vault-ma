import { motion } from "framer-motion";
import { DollarSign, BarChart3, TrendingUp, Building2 } from "lucide-react";
import type { Deal } from "@/data/deals";

interface Props {
  deals: Deal[];
}

const DashboardSummary = ({ deals }: Props) => {
  const totalValue = deals.reduce((sum, d) => sum + d.dealValue, 0);
  const dealCount = deals.length;
  const avgSize = dealCount > 0 ? totalValue / dealCount : 0;

  // Find top vertical by deal count
  const verticalCounts: Record<string, number> = {};
  deals.forEach((d) => {
    verticalCounts[d.category] = (verticalCounts[d.category] || 0) + 1;
  });
  const topVertical =
    Object.entries(verticalCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  const cards = [
    {
      label: "Total Deal Value",
      value: `$${totalValue.toFixed(1)}B`,
      icon: DollarSign,
      delay: 0,
    },
    {
      label: "Number of Deals",
      value: dealCount.toString(),
      icon: BarChart3,
      delay: 0.08,
    },
    {
      label: "Average Deal Size",
      value: `$${avgSize.toFixed(1)}B`,
      icon: TrendingUp,
      delay: 0.16,
    },
    {
      label: "Top Active Vertical",
      value: topVertical,
      icon: Building2,
      delay: 0.24,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {cards.map((c) => (
        <motion.div
          key={c.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: c.delay, duration: 0.4 }}
          whileHover={{ y: -2 }}
          className="group relative overflow-hidden rounded-lg border border-border bg-card p-4 transition-all duration-300 hover:border-[hsl(var(--gold-dim))] hover:bg-card/80 hover:shadow-[0_8px_30px_-8px_hsl(var(--gold)/0.35)] md:p-5"
        >
          {/* subtle gold gradient accent */}
          <div className="absolute inset-x-0 top-0 h-[2px] gold-gradient opacity-60 transition-opacity group-hover:opacity-100" />
          {/* radial glow on hover */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--gold)/0.08),transparent_60%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="relative mb-2 flex items-center gap-2">
            <c.icon className="h-4 w-4 text-primary transition-transform duration-300 group-hover:scale-110" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {c.label}
            </span>
          </div>
          <p className="relative font-heading text-2xl font-extrabold tracking-tight text-foreground md:text-3xl lg:text-4xl">
            {c.value}
          </p>
        </motion.div>
      ))}
    </div>
  );
};

export default DashboardSummary;
