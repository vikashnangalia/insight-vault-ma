import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  UploadCloud,
  FileText,
  Loader2,
  Sparkles,
  AlertTriangle,
  Clock,
  ListChecks,
  ShieldAlert,
  X,
  ScrollText,
  CalendarRange,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { saveDocument, saveReport } from "@/lib/userData";
import { useAuth } from "@/hooks/useAuth";

const ACCEPTED =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

// Keep payloads well under the edge worker's memory limit.
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB per file
const MAX_TOTAL_BYTES = 8 * 1024 * 1024; // 8MB combined raw
const MAX_PDF_PAGES = 15;

// Rough PDF page count by scanning for page objects — good enough to gate uploads.
const countPdfPages = async (file: File): Promise<number> => {
  try {
    const buf = await file.arrayBuffer();
    const text = new TextDecoder("latin1").decode(new Uint8Array(buf));
    const matches = text.match(/\/Type\s*\/Page[^s]/g);
    return matches ? matches.length : 0;
  } catch {
    return 0;
  }
};

type Severity = "high" | "medium" | "low";

interface Obligation {
  obligation: string;
  responsible_party: string;
  deadline: string;
}

interface Risk {
  risk: string;
  severity: Severity;
  mitigation: string;
}

interface TsaItem {
  service: string;
  duration: string;
  cost: string;
  exit_conditions: string;
}

interface PlanPhase {
  day1: string[];
  week1: string[];
  day30: string[];
  day100: string[];
}

interface Milestone {
  milestone: string;
  timeframe: string;
}

interface Synergy {
  area: string;
  type: string;
  description: string;
}

interface Report {
  executive_summary: string;
  obligations: Obligation[];
  tsa_present: boolean;
  tsa_overview: string;
  tsa_items: TsaItem[];
  risks: Risk[];
  plan: PlanPhase;
  roadmap: Milestone[];
  synergies: Synergy[];
  next_steps: string[];
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const severityStyles: Record<Severity, string> = {
  high: "border-destructive/40 bg-destructive/10 text-destructive",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  low: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
};

const AgreementUpload = ({ dealTypeLabel }: { dealTypeLabel: string }) => {
  const { hasAccess, openAuthPrompt } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<Report | null>(null);

  const PROMPT_MSG =
    "Sign in to upload documents and generate personalized strategies";

  const requireAccess = () => {
    if (!hasAccess) {
      openAuthPrompt(PROMPT_MSG);
      return false;
    }
    return true;
  };

  const addFiles = async (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const accepted: File[] = [];
    for (const f of incoming) {
      if (f.size > MAX_FILE_BYTES) {
        toast({
          title: "Document is too large",
          description: `"${f.name}" exceeds 5MB. Please try a smaller file or split it.`,
        });
        continue;
      }
      const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        const pages = await countPdfPages(f);
        if (pages > MAX_PDF_PAGES) {
          toast({
            title: "Too many pages",
            description: `"${f.name}" has ~${pages} pages (max ${MAX_PDF_PAGES}). Please split it into smaller files.`,
          });
          continue;
        }
      }
      accepted.push(f);
    }
    if (accepted.length === 0) return;
    setFiles((prev) => {
      const names = new Set(prev.map((f) => f.name + f.size));
      return [...prev, ...accepted.filter((f) => !names.has(f.name + f.size))];
    });
  };

  const removeFile = (idx: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== idx));

  const analyze = async () => {
    if (!requireAccess()) return;
    if (files.length === 0) {
      toast({ title: "No files", description: "Upload at least one agreement to analyze." });
      return;
    }
    const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > MAX_TOTAL_BYTES) {
      toast({
        title: "Documents are too large",
        description: "Combined upload exceeds 8MB. Please remove some files or split them.",
      });
      return;
    }
    setAnalyzing(true);
    setReport(null);
    try {
      const parts: any[] = [];
      const unsupported: string[] = [];
      for (const f of files) {
        const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
        if (isPdf) {
          const data = await fileToBase64(f);
          parts.push({ inline_data: { mime_type: "application/pdf", data } });
        } else {
          const text = await f.text().catch(() => "");
          if (text.trim()) {
            parts.push({ text: `Document "${f.name}":\n${text.slice(0, 30000)}` });
          } else {
            unsupported.push(f.name);
          }
        }
      }

      if (unsupported.length) {
        toast({
          title: "Some files couldn't be read",
          description: `For best results upload PDFs. Skipped: ${unsupported.join(", ")}`,
        });
      }

      const prompt = `You are a senior post-merger integration partner specializing in US insurance M&A. Analyze the attached transaction agreements (which may include a Purchase Agreement / SPA, Transition Services Agreement (TSA), reinsurance treaties, schedules, etc.) for a ${dealTypeLabel}.

Produce a comprehensive, executive-ready Transition Intelligence Report. Respond in valid JSON only (no markdown, no code fences) with EXACTLY these keys:
{
  "executive_summary": "One rich paragraph (4-6 sentences) overview of the deal and key transition implications",
  "obligations": [{ "obligation": "clear description", "responsible_party": "Buyer/Seller/Both/Specific party", "deadline": "specific date or relative timeline" }],
  "tsa_present": true or false,
  "tsa_overview": "2-3 sentence narrative summary of the TSA scope and overall approach. If no TSA, explain none was found.",
  "tsa_items": [{ "service": "service name", "duration": "duration", "cost": "cost / fee basis", "exit_conditions": "exit triggers / termination terms" }],
  "risks": [{ "risk": "description of risk, gap, unfavorable term, or regulatory concern", "severity": "high|medium|low", "mitigation": "recommended mitigation" }],
  "plan": {
    "day1": ["Day-1 critical actions"],
    "week1": ["Week-1 actions"],
    "day30": ["First 30-day actions"],
    "day100": ["By day-100 actions"]
  },
  "roadmap": [{ "milestone": "high-level integration milestone", "timeframe": "e.g. Q1, Months 4-6, Day 180" }],
  "synergies": [{ "area": "functional area", "type": "Cost Savings|Revenue Enhancement", "description": "specific opportunity" }],
  "next_steps": ["prioritized, actionable next steps for the buyer's integration team, most important first"]
}

Provide 6-9 obligations, 5-8 risks, 4-7 items per plan phase, 5-8 roadmap milestones, 5-8 synergies, 5-8 next steps, and TSA items only if a TSA is present.
Be specific to insurance: DOI approvals, Form A/D filings, policy admin & claims systems, reinsurance novation, actuarial/reserving, distribution/broker continuity, talent retention. Ground every point in what the documents actually say where possible.`;

      parts.unshift({ text: prompt });

      const { data, error } = await supabase.functions.invoke("gemini-proxy", {
        body: { parts, temperature: 0.5 },
      });

      // Surface the friendly "too large" message when the worker rejects the payload.
      const ctx: any = (error as any)?.context;
      const status = ctx?.status ?? (data as any)?.statusCode;
      if (status === 413 || (data as any)?.code === "PAYLOAD_TOO_LARGE") {
        throw new Error("Document is too large. Please try a smaller file or split it.");
      }
      if (error && /resource|memory|limit|546|WORKER/i.test(JSON.stringify(error))) {
        throw new Error("Document is too large. Please try a smaller file or split it.");
      }
      if (error || !data?.text) {
        throw new Error("AI is busy, please try again in a moment.");
      }


      const text = data.text as string;
      if (!text) throw new Error("Empty response");
      const parsed = JSON.parse(text) as Report;
      setReport(parsed);

      await Promise.all(
        files.map((f) =>
          saveDocument({ name: f.name, file_type: f.type || "document", size_bytes: f.size }),
        ),
      );
      await saveReport({
        report_type: "transition",
        title: `Transition Intelligence Report — ${dealTypeLabel}`,
        content: parsed,
      });
      toast({ title: "Report generated", description: "Your Transition Intelligence Report is ready." });
    } catch (e: any) {
      console.error(e);
      const msg = String(e?.message ?? "");
      const tooLarge = /too large/i.test(msg);
      toast({
        title: tooLarge ? "Document is too large" : "Analysis failed",
        description: tooLarge
          ? "Please try a smaller file or split it (max 5MB / 15 pages each)."
          : msg || "Couldn't analyze the documents. Try again or upload PDFs.",
        variant: "destructive",
      });

    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Dropzone */}
      <Card className="border-primary/20 bg-card p-6">
        <div
          onClick={() => {
            if (!requireAccess()) return;
            inputRef.current?.click();
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!requireAccess()) return;
            addFiles(e.dataTransfer.files);
          }}
          className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-primary/30 bg-background/40 px-6 py-10 text-center transition-colors hover:border-primary/60"
        >
          <UploadCloud className="mb-3 h-8 w-8 text-primary" />
          <p className="text-sm font-medium text-foreground">
            Drop your M&A agreements here, or click to browse
          </p>
          <p className="mt-1 text-xs text-foreground/80">
            SPA / Purchase Agreement, TSA, reinsurance treaties & schedules · PDF or Word · multiple files
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED}
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {files.length > 0 && (
          <div className="mt-4 space-y-2">
            {files.map((f, i) => (
              <div
                key={f.name + i}
                className="flex items-center gap-3 rounded-md border border-border/60 bg-background/40 px-3 py-2"
              >
                <FileText className="h-4 w-4 text-primary" />
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{f.name}</span>
                <span className="text-[10px] text-foreground/80">
                  {(f.size / 1024).toFixed(0)} KB
                </span>
                <button
                  onClick={() => removeFile(i)}
                  className="text-foreground/80 hover:text-destructive"
                  aria-label="Remove file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-xs text-foreground/80">
            {files.length} file{files.length === 1 ? "" : "s"} ready
          </p>
          <Button onClick={analyze} disabled={analyzing} className="gap-2">
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Analyzing…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Analyze & Generate Report
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Report */}
      {report && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* 1. Executive Summary */}
          <Section icon={<Sparkles className="h-4 w-4 text-primary" />} title="Executive Summary" gold>
            <p className="text-sm leading-relaxed text-foreground/90">{report.executive_summary}</p>
          </Section>

          {/* 2. Key Obligations & Timelines */}
          <Section
            icon={<ListChecks className="h-4 w-4 text-primary" />}
            title="Key Obligations & Timelines"
            count={report.obligations?.length}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Obligation</TableHead>
                  <TableHead className="w-[130px]">Responsible</TableHead>
                  <TableHead className="w-[150px]">Deadline</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.obligations?.map((o, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-foreground/90">{o.obligation}</TableCell>
                    <TableCell className="text-foreground/80">{o.responsible_party}</TableCell>
                    <TableCell className="text-foreground/80">{o.deadline}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>

          {/* 3. TSA Summary */}
          <Section icon={<ScrollText className="h-4 w-4 text-primary" />} title="TSA Summary">
            <p className="mb-3 text-sm leading-relaxed text-foreground/90">{report.tsa_overview}</p>
            {report.tsa_present && report.tsa_items?.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead className="w-[110px]">Duration</TableHead>
                    <TableHead className="w-[120px]">Cost</TableHead>
                    <TableHead className="w-[160px]">Exit Conditions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.tsa_items.map((t, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-foreground/90">{t.service}</TableCell>
                      <TableCell className="text-foreground/80">{t.duration}</TableCell>
                      <TableCell className="text-foreground/80">{t.cost}</TableCell>
                      <TableCell className="text-foreground/80">{t.exit_conditions}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Section>

          {/* 4. Risks & Red Flags */}
          <Section
            icon={<ShieldAlert className="h-4 w-4 text-destructive" />}
            title="Risks & Red Flags"
            count={report.risks?.length}
          >
            <div className="space-y-2">
              {report.risks?.map((r, i) => (
                <div
                  key={i}
                  className="rounded-md border border-border/60 bg-background/40 p-3"
                >
                  <div className="mb-1 flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-[10px] uppercase ${severityStyles[r.severity] ?? severityStyles.medium}`}
                    >
                      {r.severity}
                    </Badge>
                    <span className="text-sm font-medium text-foreground">{r.risk}</span>
                  </div>
                  <p className="pl-1 text-xs text-foreground/80">
                    <span className="font-semibold text-foreground/90">Mitigation: </span>
                    {r.mitigation}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          {/* 5. Recommended 100-Day Plan */}
          <Section icon={<Clock className="h-4 w-4 text-primary" />} title="Recommended 100-Day Plan">
            <div className="grid gap-4 md:grid-cols-2">
              <PlanColumn title="Day 1" items={report.plan?.day1} />
              <PlanColumn title="Week 1" items={report.plan?.week1} />
              <PlanColumn title="First 30 Days" items={report.plan?.day30} />
              <PlanColumn title="By Day 100" items={report.plan?.day100} />
            </div>
          </Section>

          {/* 6. 365-Day Integration Roadmap */}
          <Section
            icon={<CalendarRange className="h-4 w-4 text-primary" />}
            title="365-Day Integration Roadmap"
            count={report.roadmap?.length}
          >
            <div className="space-y-2">
              {report.roadmap?.map((m, i) => (
                <div key={i} className="flex items-start gap-3 rounded-md border border-border/60 bg-background/40 px-3 py-2">
                  <Badge variant="outline" className="shrink-0 border-primary/30 text-[10px] text-primary">
                    {m.timeframe}
                  </Badge>
                  <span className="text-sm text-foreground/90">{m.milestone}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* 7. Synergy Capture Opportunities */}
          <Section
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            title="Synergy Capture Opportunities"
            count={report.synergies?.length}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[160px]">Area</TableHead>
                  <TableHead className="w-[150px]">Type</TableHead>
                  <TableHead>Opportunity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.synergies?.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-foreground/90">{s.area}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-primary/30 text-[10px] text-foreground/80">
                        {s.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-foreground/80">{s.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>

          {/* 8. Recommended Next Steps */}
          <Section
            icon={<ArrowRight className="h-4 w-4 text-primary" />}
            title="Recommended Next Steps"
            count={report.next_steps?.length}
            gold
          >
            <ol className="space-y-2">
              {report.next_steps?.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[11px] font-semibold text-primary">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </Section>
        </motion.div>
      )}
    </div>
  );
};

const Section = ({
  icon,
  title,
  count,
  gold,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  count?: number;
  gold?: boolean;
  children: React.ReactNode;
}) => (
  <Card className={`bg-card p-6 ${gold ? "border-primary/30" : "border-primary/20"}`}>
    <div className="mb-3 flex items-center gap-2">
      {icon}
      <h3 className={`font-heading text-lg font-semibold ${gold ? "gold-text" : ""}`}>{title}</h3>
      {typeof count === "number" && (
        <Badge variant="outline" className="ml-auto border-primary/30 text-[10px] text-foreground/80">
          {count}
        </Badge>
      )}
    </div>
    {children}
  </Card>
);

const PlanColumn = ({ title, items }: { title: string; items?: string[] }) => (
  <div className="rounded-lg border border-border/60 bg-background/40 p-4">
    <h4 className="mb-2 font-heading text-sm font-semibold text-primary">{title}</h4>
    <ul className="space-y-2">
      {items?.map((it, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
          {it}
        </li>
      ))}
    </ul>
  </div>
);

export default AgreementUpload;
