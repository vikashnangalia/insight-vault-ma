import { useMemo, useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ListChecks,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  Send,
  Loader2,
  Shield,
  Briefcase,
  Plus,
  Trash2,
  Library,
  Pencil,
  UploadCloud,
  ArrowRight,
} from "lucide-react";
import {
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  PolarAngleAxis,
} from "recharts";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import {
  CHECKLIST_LIBRARY,
  CHECKLIST_CATEGORIES,
  type ChecklistCategory,
  type ItemStatus,
} from "@/lib/checklistLibrary";
import AgreementUpload from "@/components/AgreementUpload";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";


type DealType =
  | "full_acquisition"
  | "divestiture"
  | "merger_of_equals"
  | "majority_stake"
  | "minority_investment";

const dealTypeLabels: Record<DealType, string> = {
  full_acquisition: "Full Acquisition",
  divestiture: "Divestiture",
  merger_of_equals: "Merger of Equals",
  majority_stake: "Majority Stake",
  minority_investment: "Minority Investment",
};

interface Milestone {
  day: string;
  title: string;
  status: "done" | "active" | "upcoming";
}

interface DealDefaults {
  milestones: Milestone[];
  synergyTarget: number;
  synergyRealized: number;
  synergyLabel: string;
  recommendedChecklists: string[];
}

const dealDefaults: Record<DealType, DealDefaults> = {
  full_acquisition: {
    synergyTarget: 120,
    synergyRealized: 0,
    synergyLabel: "Cost & Revenue Synergies",
    milestones: [
      { day: "Day 1", title: "Close & Announcement", status: "done" },
      { day: "Day 30", title: "Leadership Alignment", status: "active" },
      { day: "Day 100", title: "Integration Blueprint", status: "upcoming" },
      { day: "Day 180", title: "Systems Cutover", status: "upcoming" },
      { day: "Day 365", title: "Full Synergy Run-Rate", status: "upcoming" },
    ],
    recommendedChecklists: [
      "it-core-migration",
      "reg-doi",
      "dist-broker",
      "fin-actuarial",
      "talent-retention",
      "reins-novation",
    ],
  },
  divestiture: {
    synergyTarget: 80,
    synergyRealized: 0,
    synergyLabel: "Separation Cost vs. Plan",
    milestones: [
      { day: "Day 1", title: "TSA Activation", status: "done" },
      { day: "Day 30", title: "Carve-out Financials Lock", status: "active" },
      { day: "Day 90", title: "IT Separation Wave 1", status: "upcoming" },
      { day: "Day 180", title: "TSA Exit – Core Services", status: "upcoming" },
      { day: "Day 365", title: "Standalone Operations", status: "upcoming" },
    ],
    recommendedChecklists: [
      "it-core-migration",
      "reg-doi",
      "fin-close",
      "reins-novation",
      "brand-architecture",
    ],
  },
  merger_of_equals: {
    synergyTarget: 150,
    synergyRealized: 0,
    synergyLabel: "Combined Synergies",
    milestones: [
      { day: "Day 1", title: "Combined Company Launch", status: "done" },
      { day: "Day 60", title: "Co-CEO Operating Model", status: "active" },
      { day: "Day 120", title: "Cultural Integration Charter", status: "upcoming" },
      { day: "Day 240", title: "Unified Brand & Go-to-Market", status: "upcoming" },
      { day: "Day 365", title: "Single Operating Platform", status: "upcoming" },
    ],
    recommendedChecklists: [
      "talent-culture",
      "brand-architecture",
      "brand-internal-comms",
      "dist-broker",
      "reg-naic",
      "ops-claims",
    ],
  },
  majority_stake: {
    synergyTarget: 60,
    synergyRealized: 0,
    synergyLabel: "Value Creation Plan",
    milestones: [
      { day: "Day 1", title: "Governance Rights Activated", status: "done" },
      { day: "Day 45", title: "Board Composition", status: "active" },
      { day: "Day 100", title: "Value Creation Plan", status: "upcoming" },
      { day: "Day 180", title: "Operational KPI Reset", status: "upcoming" },
      { day: "Day 365", title: "Year-1 Performance Review", status: "upcoming" },
    ],
    recommendedChecklists: [
      "reg-naic",
      "fin-close",
      "talent-retention",
      "ops-procurement",
    ],
  },
  minority_investment: {
    synergyTarget: 30,
    synergyRealized: 0,
    synergyLabel: "Strategic Collaboration Value",
    milestones: [
      { day: "Day 1", title: "Investment Closing", status: "done" },
      { day: "Day 30", title: "Board Observer Onboarding", status: "active" },
      { day: "Day 90", title: "Strategic Partnership MOU", status: "upcoming" },
      { day: "Day 180", title: "First Joint Initiative Launch", status: "upcoming" },
      { day: "Day 365", title: "Strategic Review", status: "upcoming" },
    ],
    recommendedChecklists: ["reg-naic", "reins-capacity", "brand-internal-comms"],
  },
};

interface CustomRisk {
  id: string;
  area: string;
  level: "low" | "med" | "high";
  owner: string;
  dueDate: string;
}

interface HubState {
  selectedChecklistIds: string[];
  itemStatus: Record<string, ItemStatus>;
  synergyTarget: number;
  synergyRealized: number;
  customRisks: CustomRisk[];
}

const emptyState = (dt: DealType): HubState => ({
  selectedChecklistIds: [...dealDefaults[dt].recommendedChecklists],
  itemStatus: {},
  synergyTarget: dealDefaults[dt].synergyTarget,
  synergyRealized: dealDefaults[dt].synergyRealized,
  customRisks: [],
});

const STORAGE_KEY = "transitionHub.v2";

const loadState = (): Record<DealType, HubState> => {
  if (typeof window === "undefined") return {} as Record<DealType, HubState>;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {} as Record<DealType, HubState>;
};

const riskColor = (l: "low" | "med" | "high") =>
  l === "high"
    ? "bg-destructive/20 text-destructive border-destructive/40"
    : l === "med"
    ? "bg-primary/15 text-primary border-primary/40"
    : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";

const statusBadge = (s: ItemStatus) =>
  s === "done"
    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
    : s === "in_progress"
    ? "border-primary/40 bg-primary/10 text-primary"
    : s === "blocked"
    ? "border-destructive/40 bg-destructive/10 text-destructive"
    : "border-border bg-muted text-foreground/80";

const statusLabel: Record<ItemStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Complete",
  blocked: "Blocked",
};

const HealthGauge = ({ score }: { score: number }) => {
  const data = [{ name: "score", value: score, fill: "hsl(var(--primary))" }];
  return (
    <div className="relative h-40 w-full">
      <ResponsiveContainer>
        <RadialBarChart
          innerRadius="70%"
          outerRadius="100%"
          data={data}
          startAngle={210}
          endAngle={-30}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar background={{ fill: "hsl(var(--muted))" }} dataKey="value" cornerRadius={8} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-4xl font-bold gold-text">{score}</span>
        <span className="text-[10px] uppercase tracking-wider text-foreground/80">
          Health Score
        </span>
      </div>
    </div>
  );
};

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const TransitionHub = () => {
  const { hasAccess, openAuthPrompt } = useAuth();
  const [dealType, setDealType] = useState<DealType>("full_acquisition");
  const [allState, setAllState] = useState<Record<DealType, HubState>>(() => loadState());
  const [activeTab, setActiveTab] = useState("upload");
  const [started, setStarted] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);


  const goToTab = (tab: string) => {
    setActiveTab(tab);
    setStarted(true);
    setTimeout(() => tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const state: HubState = allState[dealType] ?? emptyState(dealType);

  useEffect(() => {
    if (!allState[dealType]) {
      setAllState((s) => ({ ...s, [dealType]: emptyState(dealType) }));
    }
  }, [dealType]); // eslint-disable-line

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(allState));
    } catch {}
  }, [allState]);

  const updateState = (patch: Partial<HubState>) => {
    setAllState((s) => ({
      ...s,
      [dealType]: { ...(s[dealType] ?? emptyState(dealType)), ...patch },
    }));
  };

  const defaults = dealDefaults[dealType];

  const selectedTemplates = useMemo(
    () => CHECKLIST_LIBRARY.filter((t) => state.selectedChecklistIds.includes(t.id)),
    [state.selectedChecklistIds]
  );

  // Compute item totals
  const { totalItems, doneItems, blockedItems, progressPct } = useMemo(() => {
    let total = 0;
    let done = 0;
    let blocked = 0;
    selectedTemplates.forEach((t) => {
      t.items.forEach((_, idx) => {
        total += 1;
        const key = `${t.id}:${idx}`;
        const st = state.itemStatus[key] ?? "todo";
        if (st === "done") done += 1;
        if (st === "blocked") blocked += 1;
      });
    });
    return {
      totalItems: total,
      doneItems: done,
      blockedItems: blocked,
      progressPct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [selectedTemplates, state.itemStatus]);

  // Health score: base progress minus risk penalty minus blocked penalty
  const healthScore = useMemo(() => {
    const riskPenalty = state.customRisks.reduce(
      (acc, r) => acc + (r.level === "high" ? 8 : r.level === "med" ? 4 : 1),
      0
    );
    const blockedPenalty = blockedItems * 3;
    const base = totalItems === 0 ? 50 : progressPct;
    return Math.max(0, Math.min(100, base - riskPenalty - blockedPenalty));
  }, [progressPct, state.customRisks, blockedItems, totalItems]);

  const synergyPct = useMemo(
    () =>
      state.synergyTarget > 0
        ? Math.min(100, Math.round((state.synergyRealized / state.synergyTarget) * 100))
        : 0,
    [state.synergyRealized, state.synergyTarget]
  );

  // Setters
  const toggleChecklist = (id: string) => {
    const has = state.selectedChecklistIds.includes(id);
    updateState({
      selectedChecklistIds: has
        ? state.selectedChecklistIds.filter((x) => x !== id)
        : [...state.selectedChecklistIds, id],
    });
  };

  const setItemStatus = (key: string, status: ItemStatus) => {
    updateState({ itemStatus: { ...state.itemStatus, [key]: status } });
  };

  const addCustomRisk = (risk: Omit<CustomRisk, "id">) => {
    updateState({
      customRisks: [...state.customRisks, { ...risk, id: crypto.randomUUID() }],
    });
  };
  const removeCustomRisk = (id: string) => {
    updateState({ customRisks: state.customRisks.filter((r) => r.id !== id) });
  };

  // Risk form
  const [newRisk, setNewRisk] = useState<Omit<CustomRisk, "id">>({
    area: "",
    level: "med",
    owner: "",
    dueDate: "",
  });

  // AI chat
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const suggestions = useMemo(
    () => [
      `What are the biggest risks in this ${dealTypeLabels[dealType].toLowerCase()}?`,
      `Create a 100-day plan for this ${dealTypeLabels[dealType].toLowerCase()}`,
      `Which insurance regulatory items should I prioritize?`,
    ],
    [dealType]
  );

  const sendMessage = async (text: string) => {
    if (!text.trim() || sending) return;
    if (!hasAccess) {
      openAuthPrompt(
        "Sign in to upload documents and generate personalized strategies",
      );
      return;
    }
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const ctx = `Active playbooks: ${selectedTemplates.map((t) => t.name).join(", ") || "none"}. Progress: ${progressPct}%. Open risks: ${state.customRisks.map((r) => `${r.area} (${r.level})`).join("; ") || "none"}.`;
      const system = `You are a senior post-merger integration advisor specializing in US insurance M&A. The user is executing a ${dealTypeLabels[dealType]}. ${ctx} Provide concise, executive-level, structured advice with bullet points. Focus on insurance specifics: regulatory (state DOI), policy admin, claims, reinsurance, distribution, actuarial, talent.`;
      const conv = next
        .map((m) => `${m.role === "user" ? "User" : "Advisor"}: ${m.content}`)
        .join("\n\n");
      const { data, error } = await supabase.functions.invoke("gemini-proxy", {
        body: {
          parts: [{ text: `${system}\n\n${conv}\n\nAdvisor:` }],
          temperature: 0.6,
          json: false,
        },
      });
      if (error) throw error;
      const reply = data?.text ?? "I couldn't generate a response. Please retry.";
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch {
      toast({ title: "AI is busy", description: "Please try again in a moment." });
    } finally {
      setSending(false);
    }
  };

  // Library grouping
  const grouped = useMemo(() => {
    const m: Record<ChecklistCategory, typeof CHECKLIST_LIBRARY> = {} as never;
    CHECKLIST_CATEGORIES.forEach((c) => (m[c] = []));
    CHECKLIST_LIBRARY.forEach((t) => m[t.category].push(t));
    return m;
  }, []);

  const recommendedSet = new Set(defaults.recommendedChecklists);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <Header />

      <main className="container mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-10">
        {/* Title bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-xs uppercase tracking-[0.2em] text-primary">
                Post-Deal Command Center
              </span>
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
              Transition <span className="gold-text">Hub</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-foreground/80">
              Build your personalized integration playbook. Track progress, manage risks,
              and steer synergy capture — tailored to your deal structure.
            </p>
          </div>

          <div className="md:w-72">
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-foreground/80">
              Deal Type
            </label>
            <Select value={dealType} onValueChange={(v) => setDealType(v as DealType)}>
              <SelectTrigger className="h-11 border-primary/30 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(dealTypeLabels) as DealType[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {dealTypeLabels[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Two primary flows — only shown until user makes a selection */}
        {!started && (
          <>
            <div className="mb-8 text-center">
              <h2 className="font-heading text-xl font-semibold md:text-2xl">
                How would you like to <span className="gold-text">begin</span>?
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-foreground/80">
                Choose a starting point. Your personalized command center — health score, synergy
                tracker, risk heatmap, milestones, and AI advisor — appears once you make a selection.
              </p>
            </div>
            <div className="mb-8 grid gap-4 md:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
              >
                <Card
                  onClick={() => goToTab("upload")}
                  className="group h-full cursor-pointer overflow-hidden border-primary/30 bg-gradient-to-br from-card to-primary/5 p-6 transition-all hover:border-primary/60 hover:shadow-[0_0_30px_-10px_hsl(var(--primary)/0.4)]"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                    <UploadCloud className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold gold-text">Upload Agreements</h3>
                  <p className="mt-2 text-sm text-foreground/80">
                    Upload your Purchase Agreement, TSA, and schedules. Our AI reads them and generates a
                    tailored transition strategy — obligations, 100/365-day plans, TSA summary, and red flags.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Analyze documents
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card
                  onClick={() => goToTab("library")}
                  className="group h-full cursor-pointer overflow-hidden border-primary/30 bg-gradient-to-br from-card to-primary/5 p-6 transition-all hover:border-primary/60 hover:shadow-[0_0_30px_-10px_hsl(var(--primary)/0.4)]"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                    <Library className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold gold-text">Build Playbook from Services</h3>
                  <p className="mt-2 text-sm text-foreground/80">
                    Select from curated post-deal services — IT integration, regulatory filings, talent
                    retention, claims migration, reinsurance novation, distribution alignment, and more — to
                    generate a customized integration playbook.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Choose services
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Card>
              </motion.div>
            </div>
          </>
        )}

        {started && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
        {/* Dashboard grid */}
        <div className="mb-8 grid gap-4 md:grid-cols-12">
          {/* Health */}
          <Card className="border-primary/20 bg-card p-5 md:col-span-3">
            <div className="mb-2 flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium uppercase tracking-wider text-foreground/80">
                Integration Health
              </span>
            </div>
            <HealthGauge score={healthScore} />
            <p className="mt-2 text-center text-xs text-foreground/80">
              {healthScore >= 75
                ? "On track"
                : healthScore >= 60
                ? "Watch closely"
                : "Action required"}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] uppercase text-foreground/80">
              <div>
                <div className="text-sm font-semibold text-foreground">{doneItems}</div>
                Done
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">{totalItems - doneItems - blockedItems}</div>
                Open
              </div>
              <div>
                <div className="text-sm font-semibold text-destructive">{blockedItems}</div>
                Blocked
              </div>
            </div>
          </Card>

          {/* Synergy */}
          <Card className="border-primary/20 bg-card p-5 md:col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium uppercase tracking-wider text-foreground/80">
                  {defaults.synergyLabel}
                </span>
              </div>
              <Badge variant="outline" className="border-primary/40 text-primary">
                {synergyPct}%
              </Badge>
            </div>
            <div className="mb-2 flex items-baseline gap-2">
              <span className="font-heading text-3xl font-bold gold-text">
                ${state.synergyRealized}M
              </span>
              <span className="text-sm text-foreground/80">
                / ${state.synergyTarget}M target
              </span>
            </div>
            <Progress value={synergyPct} className="h-2" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[10px] uppercase text-foreground/80">
                  Realized ($M)
                </label>
                <Input
                  type="number"
                  value={state.synergyRealized}
                  onChange={(e) =>
                    updateState({ synergyRealized: Number(e.target.value) || 0 })
                  }
                  className="h-8 bg-background text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase text-foreground/80">
                  Target ($M)
                </label>
                <Input
                  type="number"
                  value={state.synergyTarget}
                  onChange={(e) =>
                    updateState({ synergyTarget: Number(e.target.value) || 0 })
                  }
                  className="h-8 bg-background text-sm"
                />
              </div>
            </div>
          </Card>

          {/* Risk heatmap */}
          <Card className="border-primary/20 bg-card p-5 md:col-span-5">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium uppercase tracking-wider text-foreground/80">
                Risk Heatmap
              </span>
              <Badge variant="outline" className="ml-auto border-primary/30 text-[10px] text-foreground/80">
                {state.customRisks.length} tracked
              </Badge>
            </div>
            {state.customRisks.length === 0 ? (
              <p className="py-6 text-center text-xs text-foreground/80">
                No risks tracked yet. Add risks below to populate the heatmap.
              </p>
            ) : (
              <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto pr-1 md:grid-cols-2">
                {state.customRisks.map((r) => (
                  <div
                    key={r.id}
                    className={`rounded-md border px-3 py-2 ${riskColor(r.level)}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium">{r.area}</div>
                        <div className="mt-0.5 text-[10px] opacity-80">
                          {r.owner || "Unassigned"}
                          {r.dueDate ? ` · ${r.dueDate}` : ""}
                        </div>
                      </div>
                      <button
                        onClick={() => removeCustomRisk(r.id)}
                        className="text-[10px] opacity-60 hover:opacity-100"
                        aria-label="Remove risk"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Milestones */}
        <Card className="mb-8 border-primary/20 bg-card p-6">
          <div className="mb-5 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h2 className="font-heading text-lg font-semibold">Key Milestones Timeline</h2>
          </div>
          <div className="relative">
            <div className="absolute left-0 right-0 top-5 h-px bg-border" />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {defaults.milestones.map((m, i) => (
                <motion.div
                  key={m.day}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="relative flex flex-col items-center text-center"
                >
                  <div
                    className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      m.status === "done"
                        ? "border-primary bg-primary/20"
                        : m.status === "active"
                        ? "border-primary bg-background ring-4 ring-primary/20"
                        : "border-border bg-background"
                    }`}
                  >
                    {m.status === "done" ? (
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    ) : m.status === "active" ? (
                      <Target className="h-5 w-5 text-primary" />
                    ) : (
                      <Clock className="h-5 w-5 text-foreground/80" />
                    )}
                  </div>
                  <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-primary">
                    {m.day}
                  </div>
                  <div className="mt-1 text-xs text-foreground">{m.title}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </Card>

        {/* Tabs: Upload / Library / Playbook / Risks / Advisor */}
        <div ref={tabsRef}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex-wrap bg-muted">
            <TabsTrigger value="upload" className="gap-2">
              <UploadCloud className="h-4 w-4" /> Upload Agreements
            </TabsTrigger>
            <TabsTrigger value="library" className="gap-2">
              <Library className="h-4 w-4" /> Build Playbook
            </TabsTrigger>
            <TabsTrigger value="playbook" className="gap-2">
              <ListChecks className="h-4 w-4" /> My Playbook
            </TabsTrigger>
            <TabsTrigger value="risks" className="gap-2">
              <AlertTriangle className="h-4 w-4" /> Risks & Issues
            </TabsTrigger>
            <TabsTrigger value="advisor" className="gap-2">
              <Sparkles className="h-4 w-4" /> AI Advisor
            </TabsTrigger>
          </TabsList>

          {/* UPLOAD */}
          <TabsContent value="upload" className="mt-5">
            <div className="mb-4">
              <h2 className="font-heading text-lg font-semibold">Upload & Analyze Agreements</h2>
              <p className="text-sm text-foreground/80">
                Upload your transaction documents and let AI generate a tailored transition strategy for
                this {dealTypeLabels[dealType]}.
              </p>
            </div>
            <AgreementUpload dealTypeLabel={dealTypeLabels[dealType]} />
          </TabsContent>

          {/* LIBRARY */}
          <TabsContent value="library" className="mt-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-semibold">
                  Build Your Integration Playbook
                </h2>
                <p className="text-sm text-foreground/80">
                  Select insurance-specific checklists to add to your personalized playbook
                  for this {dealTypeLabels[dealType]}.
                </p>
              </div>
              <Badge variant="outline" className="border-primary/40 text-primary">
                {state.selectedChecklistIds.length} selected · {totalItems} items
              </Badge>
            </div>

            <div className="space-y-6">
              {CHECKLIST_CATEGORIES.map((cat) => (
                <div key={cat}>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">
                    {cat}
                  </h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    {grouped[cat].map((t) => {
                      const selected = state.selectedChecklistIds.includes(t.id);
                      const recommended = recommendedSet.has(t.id);
                      return (
                        <Card
                          key={t.id}
                          className={`cursor-pointer border bg-card p-4 transition-all hover:border-primary/60 ${
                            selected ? "border-primary/60 ring-1 ring-primary/30" : "border-primary/15"
                          }`}
                          onClick={() => toggleChecklist(t.id)}
                        >
                          <div className="flex items-start gap-3">
                            <Checkbox checked={selected} className="mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold text-foreground">{t.name}</h4>
                                {recommended && (
                                  <Badge
                                    variant="outline"
                                    className="border-primary/40 text-[9px] uppercase text-primary"
                                  >
                                    Recommended
                                  </Badge>
                                )}
                              </div>
                              <p className="mt-1 text-xs text-foreground/80">
                                {t.description}
                              </p>
                              <p className="mt-1 text-[10px] text-foreground/60">
                                {t.items.length} items
                              </p>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* PLAYBOOK */}
          <TabsContent value="playbook" className="mt-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground/80">
                  Personalized for{" "}
                  <span className="font-semibold text-foreground">
                    {dealTypeLabels[dealType]}
                  </span>{" "}
                  · {progressPct}% complete
                </span>
              </div>
              <div className="w-48">
                <Progress value={progressPct} className="h-2" />
              </div>
            </div>

            {selectedTemplates.length === 0 ? (
              <Card className="border-primary/20 bg-card p-10 text-center">
                <Library className="mx-auto mb-3 h-8 w-8 text-primary/60" />
                <p className="text-sm text-foreground/80">
                  No checklists selected yet. Go to{" "}
                  <span className="text-primary">Build Playbook</span> to add insurance-specific
                  checklists.
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {selectedTemplates.map((t, i) => {
                  const itemTotal = t.items.length;
                  const itemDone = t.items.filter(
                    (_, idx) => (state.itemStatus[`${t.id}:${idx}`] ?? "todo") === "done"
                  ).length;
                  return (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <Card className="h-full border-primary/20 bg-card p-5">
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-primary">
                              {t.category}
                            </div>
                            <h3 className="font-heading text-base font-semibold gold-text">
                              {t.name}
                            </h3>
                          </div>
                          <Badge variant="outline" className="border-primary/30 text-[10px]">
                            {itemDone}/{itemTotal}
                          </Badge>
                        </div>
                        <ul className="space-y-2">
                          {t.items.map((it, idx) => {
                            const key = `${t.id}:${idx}`;
                            const st = state.itemStatus[key] ?? "todo";
                            return (
                              <li
                                key={key}
                                className="flex items-start gap-2 rounded-md border border-border/60 bg-background/40 p-2"
                              >
                                <div className="flex-1 text-sm text-foreground/90">{it}</div>
                                <Select
                                  value={st}
                                  onValueChange={(v) => setItemStatus(key, v as ItemStatus)}
                                >
                                  <SelectTrigger
                                    className={`h-7 w-32 border text-[10px] uppercase ${statusBadge(st)}`}
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {(["todo", "in_progress", "done", "blocked"] as ItemStatus[]).map(
                                      (s) => (
                                        <SelectItem key={s} value={s}>
                                          {statusLabel[s]}
                                        </SelectItem>
                                      )
                                    )}
                                  </SelectContent>
                                </Select>
                              </li>
                            );
                          })}
                        </ul>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* RISKS */}
          <TabsContent value="risks" className="mt-5">
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-primary/20 bg-card p-5 md:col-span-1">
                <h3 className="mb-3 flex items-center gap-2 font-heading text-base font-semibold">
                  <Plus className="h-4 w-4 text-primary" /> Add Risk / Issue
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-foreground/80">
                      Area
                    </label>
                    <Input
                      value={newRisk.area}
                      onChange={(e) => setNewRisk({ ...newRisk, area: e.target.value })}
                      placeholder="e.g. Policy admin migration"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-foreground/80">
                      Severity
                    </label>
                    <Select
                      value={newRisk.level}
                      onValueChange={(v) =>
                        setNewRisk({ ...newRisk, level: v as CustomRisk["level"] })
                      }
                    >
                      <SelectTrigger className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="med">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-foreground/80">
                      Owner
                    </label>
                    <Input
                      value={newRisk.owner}
                      onChange={(e) => setNewRisk({ ...newRisk, owner: e.target.value })}
                      placeholder="e.g. CIO"
                      className="bg-background"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase text-foreground/80">
                      Due Date
                    </label>
                    <Input
                      type="date"
                      value={newRisk.dueDate}
                      onChange={(e) => setNewRisk({ ...newRisk, dueDate: e.target.value })}
                      className="bg-background"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      if (!newRisk.area.trim()) {
                        toast({ title: "Risk area is required" });
                        return;
                      }
                      addCustomRisk(newRisk);
                      setNewRisk({ area: "", level: "med", owner: "", dueDate: "" });
                    }}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Add to Heatmap
                  </Button>
                </div>
              </Card>

              <Card className="border-primary/20 bg-card p-5 md:col-span-2">
                <h3 className="mb-3 flex items-center gap-2 font-heading text-base font-semibold">
                  <Pencil className="h-4 w-4 text-primary" /> Tracked Risks
                </h3>
                {state.customRisks.length === 0 ? (
                  <p className="py-6 text-center text-xs text-foreground/80">
                    No risks tracked. Add your first risk on the left.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {state.customRisks.map((r) => (
                      <div
                        key={r.id}
                        className={`flex items-center justify-between rounded-md border px-3 py-2 ${riskColor(r.level)}`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium">{r.area}</div>
                          <div className="text-[10px] opacity-80">
                            {r.owner || "Unassigned"}
                            {r.dueDate ? ` · Due ${r.dueDate}` : ""}
                          </div>
                        </div>
                        <Badge variant="outline" className="mr-2 border-current text-[10px] uppercase">
                          {r.level}
                        </Badge>
                        <button
                          onClick={() => removeCustomRisk(r.id)}
                          className="opacity-70 hover:opacity-100"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </TabsContent>

          {/* ADVISOR */}
          <TabsContent value="advisor" className="mt-5">
            <Card className="border-primary/20 bg-card">
              <div className="flex h-[520px] flex-col">
                <div className="border-b border-border p-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <h3 className="font-heading text-base font-semibold">
                      AI Transition Advisor
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-foreground/80">
                    Context: {dealTypeLabels[dealType]} · {selectedTemplates.length} playbooks
                    · {progressPct}% complete · {state.customRisks.length} risks
                  </p>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-4">
                  {messages.length === 0 && (
                    <div className="space-y-3">
                      <p className="text-sm text-foreground/80">
                        Ask anything about your post-deal execution. Try one of these:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {suggestions.map((s) => (
                          <Button
                            key={s}
                            variant="outline"
                            size="sm"
                            className="border-primary/30 text-xs"
                            onClick={() => sendMessage(s)}
                          >
                            {s}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {messages.map((m, i) => (
                    <div
                      key={i}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-4 py-2.5 text-sm ${
                          m.role === "user"
                            ? "bg-primary/15 text-foreground border border-primary/30"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))}

                  {sending && (
                    <div className="flex items-center gap-2 text-sm text-foreground/80">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Advisor thinking…
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="border-t border-border p-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage(input);
                    }}
                    className="flex gap-2"
                  >
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask about risks, 100-day plans, TSAs, regulatory steps…"
                      className="bg-background"
                      disabled={sending}
                    />
                    <Button
                      type="submit"
                      disabled={sending || !input.trim()}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
        </div>
        </motion.div>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default TransitionHub;
