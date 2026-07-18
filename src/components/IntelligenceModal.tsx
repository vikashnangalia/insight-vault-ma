import { useState, useEffect } from "react";
import { getTimeLabel } from "@/data/deals";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import type { Deal } from "@/data/deals";
import { generateIntelligenceReport, type AIReport } from "@/lib/gemini";

interface Props {
  deal: Deal | null;
  onClose: () => void;
}

const Section = ({ title, content }: { title: string; content: string }) => (
  <div>
    <h4 className="mb-2 font-heading text-sm font-semibold uppercase tracking-wider text-primary">
      {title}
    </h4>
    <p className="text-sm leading-relaxed text-secondary-foreground">{content}</p>
  </div>
);

const IntelligenceModal = ({ deal, onClose }: Props) => {
  const [report, setReport] = useState<AIReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deal) {
      setReport(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    generateIntelligenceReport(deal.headline, deal.excerpt)
      .then(setReport)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [deal]);

  return (
    <AnimatePresence>
      {deal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card p-6 md:p-8"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              {deal.tag}
            </span>
            <h2 className="mt-2 font-heading text-xl font-bold leading-tight text-foreground md:text-2xl">
              {deal.headline}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {deal.source} · {getTimeLabel(deal)}
            </p>

            <div className="mt-6 h-px w-full bg-border" />

            <h3 className="mt-6 mb-5 font-heading text-base font-semibold gold-text">
              AI Intelligence Report
            </h3>

            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-3 text-sm text-muted-foreground">
                  Generating intelligence report…
                </span>
              </div>
            )}

            {error && (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <span className="text-xl">📊</span>
                </div>
                <p className="text-sm font-medium text-foreground">
                  Our AI analyst is currently busy analyzing the latest market moves.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Please try again in a moment.
                </p>
                <button
                  onClick={() => {
                    setError(null);
                    setLoading(true);
                    generateIntelligenceReport(deal!.headline, deal!.excerpt)
                      .then(setReport)
                      .catch((e) => setError(e.message))
                      .finally(() => setLoading(false));
                  }}
                  className="mt-4 rounded-lg gold-gradient px-5 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Try Again
                </button>
              </div>
            )}

            {report && (
              <div className="space-y-5">
                <Section title="Strategic Implications" content={report.strategic} />
                <Section title="Industry Impact" content={report.impact} />
                <Section title="Risks & Opportunities" content={report.risks} />
                <Section title="Market Outlook" content={report.outlook} />
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntelligenceModal;
