import { CheckCircle2, Clock, Circle, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

const phases = [
  {
    number: 1,
    title: "Polish & Trust",
    status: "completed" as const,
    description: "Foundation of reliability and professional presentation.",
    features: [
      "Reliable news feed with real/recent deals",
      "AI Intelligence Report (concise, executive-level)",
      "Clean filters, search, timeline (7/30/90 days)",
      "Professional UI/UX and mobile responsiveness",
    ],
  },
  {
    number: 2,
    title: "Core Intelligence Platform",
    status: "in-progress" as const,
    description: "Dynamic data, dashboards, and advanced search capabilities.",
    features: [
      "Dynamic real news feed (NewsData.io or RSS)",
      "Working industry + timeline filters",
      "M&A Value Dashboard (deal value, count, trends)",
      "Advanced search and saved deals",
    ],
  },
  {
    number: 3,
    title: "Premium Intelligence",
    status: "planned" as const,
    description: "Deep financial analysis and AI-powered risk scoring.",
    features: [
      "Finance Modelling & Valuation Sandbox",
      "Deeper AI Business Insights & Risk Scoring",
      "Comparables and market multiples analysis",
    ],
  },
  {
    number: 4,
    title: "Advanced Tools",
    status: "planned" as const,
    description: "Post-M&A simulation and secure collaboration tools.",
    features: [
      "Post-M&A Sandbox / Simulation tool",
      "Secure Document Sharing & Transition Hub",
      "Deal room functionality",
    ],
  },
  {
    number: 5,
    title: "Monetization & Scale",
    status: "planned" as const,
    description: "Subscription tiers, mobile apps, and enterprise licensing.",
    features: [
      "User accounts + Subscription tiers (Free / Premium)",
      "Native mobile apps (iOS & Android)",
      "White-label / Enterprise version",
    ],
  },
];

const statusConfig = {
  completed: { label: "Completed", icon: CheckCircle2, color: "text-primary", bg: "gold-gradient", badgeText: "text-background font-bold", ring: "ring-primary/40" },
  "in-progress": { label: "In Progress", icon: Clock, color: "text-primary", bg: "bg-primary/20", badgeText: "text-primary", ring: "ring-primary/30" },
  planned: { label: "Planned", icon: Circle, color: "text-muted-foreground", bg: "bg-secondary", badgeText: "text-muted-foreground", ring: "ring-border" },
};

const Roadmap = () => (
  <div className="min-h-screen bg-background pb-16 md:pb-0">
    <Header />

    <main className="container py-10 md:py-16">
      <div className="mb-10">
        <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
          Strategic Product <span className="gold-text">Roadmap</span>
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Our phased plan to build the definitive intelligence platform for insurance M&A professionals.
        </p>
      </div>

      {/* Desktop horizontal timeline connector */}
      <div className="relative hidden lg:block">
        <div className="absolute left-0 right-0 top-[38px] h-px bg-border" />
        <div className="mb-12 flex justify-between">
          {phases.map((p) => {
            const cfg = statusConfig[p.status];
            return (
              <div key={p.number} className="relative flex flex-col items-center" style={{ width: "18%" }}>
                <div
                  className={`z-10 flex h-[76px] w-[76px] items-center justify-center rounded-full border-2 ${
                    p.status === "completed"
                      ? "border-primary gold-gradient shadow-lg shadow-primary/20"
                      : p.status === "in-progress"
                        ? "border-primary/60 bg-primary/10"
                        : "border-border bg-card"
                  }`}
                >
                  {p.status === "completed" ? (
                    <CheckCircle2 className="h-8 w-8 text-primary-foreground" />
                  ) : (
                    <span className={`font-heading text-2xl font-bold ${cfg.color}`}>{p.number}</span>
                  )}
                </div>
                <span className={`mt-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${cfg.bg} ${cfg.badgeText}`}>
                  {cfg.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cards */}
      <div className="space-y-5 lg:grid lg:grid-cols-5 lg:gap-5 lg:space-y-0">
        {phases.map((p) => {
          const cfg = statusConfig[p.status];
          const Icon = cfg.icon;
          const isActive = p.status !== "planned";
          return (
            <div
              key={p.number}
              className={`group relative rounded-xl border p-5 transition-all ${
                isActive ? "border-primary/30 bg-card shadow-lg shadow-primary/5" : "border-border bg-card/60"
              }`}
            >
              {/* Mobile phase number */}
              <div className="mb-3 flex items-center gap-3 lg:hidden">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                    p.status === "completed"
                      ? "border-primary gold-gradient"
                      : isActive
                        ? "border-primary bg-primary/20"
                        : "border-border bg-secondary"
                  }`}
                >
                  {p.status === "completed" ? (
                    <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
                  ) : (
                    <span className={`font-heading text-sm font-bold ${cfg.color}`}>{p.number}</span>
                  )}
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${cfg.bg} ${cfg.badgeText}`}>
                  {cfg.label}
                </span>
              </div>

              <h3 className={`font-heading text-base font-bold ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                {p.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#CCCCCC]">{p.description}</p>

              <ul className="mt-4 space-y-2">
                {p.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2 text-xs text-excerpt">
                    <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${cfg.color}`} />
                    {f}
                  </li>
                ))}
              </ul>

              {p.status === "in-progress" && (
                <div className="mt-5 flex items-center gap-2 rounded-md gold-gradient px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-primary-foreground">
                  <ArrowRight className="h-4 w-4" /> Up Next
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-12 text-center text-xs text-muted-foreground/60">Last updated: April 2026</p>
    </main>
    <BottomNav />
  </div>
);

export default Roadmap;
