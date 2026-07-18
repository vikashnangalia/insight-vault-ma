import { supabase } from "@/integrations/supabase/client";
import { saveReport } from "@/lib/userData";

export interface AIReport {
  strategic: string;
  impact: string;
  risks: string;
  outlook: string;
}

export async function generateIntelligenceReport(
  headline: string,
  excerpt: string
): Promise<AIReport> {
  const prompt = `You are a senior M&A analyst at a top-tier investment bank specializing in the US insurance sector. Given the deal headline and summary, produce a concise executive intelligence report.

Deal Headline: ${headline}
Deal Summary: ${excerpt}

Respond in valid JSON with exactly these four keys and no markdown/code fences:
{
  "strategic": "2-3 concise sentences on strategic implications for the parties involved and broader M&A market",
  "impact": "2-3 concise sentences focused on impact to the US insurance sector",
  "risks": "2-4 crisp bullet-style points or short clauses covering risks and opportunities",
  "outlook": "1-2 forward-looking sentences on market outlook"
}

Make the analysis specific to this deal, executive-level, insightful, and efficient. Avoid generic commentary.`;

  const { data, error } = await supabase.functions.invoke("gemini-proxy", {
    body: { parts: [{ text: prompt }], temperature: 0.7 },
  });

  if (error || !data?.text) {
    throw new Error("AI is busy, please try again in a moment.");
  }

  const report = JSON.parse(data.text) as AIReport;
  await saveReport({
    report_type: "intelligence",
    title: `Intelligence — ${headline}`,
    content: report,
  });
  return report;
}
