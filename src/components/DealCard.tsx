import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import type { Deal } from "@/data/deals";


interface Props {
  deal: Deal;
  index: number;
  onView: (deal: Deal) => void;
}

const DealCard = ({ deal, index, onView }: Props) => {
  const articleUrl =
    deal.link ??
    `https://news.google.com/search?q=${encodeURIComponent(deal.headline)}`;
  return (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.06, duration: 0.4 }}
    className="group flex flex-col rounded-lg border border-border bg-card p-5 transition-all card-glow hover:border-gold-dim"
  >
    <span className="mb-3 inline-block w-fit whitespace-nowrap rounded-full bg-secondary px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-primary">
      {deal.tag}
    </span>
    <h3 className="mb-2 font-heading text-lg font-semibold leading-snug text-foreground">
      {deal.headline}
    </h3>
    <p className="mb-5 flex-1 text-sm leading-relaxed" style={{ color: "hsl(var(--excerpt))" }}>
      {deal.excerpt}
    </p>
    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
      <button
        onClick={() => onView(deal)}
        className="gold-gradient shrink-0 rounded-md px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
      >
        View Intelligence
      </button>
      <a
        href={articleUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
      >
        <span className="truncate">
          {deal.source ? `${deal.source} → Read Full Article` : "Read Full Article"}
        </span>
        <ExternalLink className="h-3 w-3 shrink-0" />
      </a>
    </div>
  </motion.div>
  );
};

export default DealCard;
