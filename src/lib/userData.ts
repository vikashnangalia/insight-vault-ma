import { supabase } from "@/integrations/supabase/client";

export interface DocumentRow {
  id: string;
  user_id: string;
  name: string;
  file_type: string | null;
  size_bytes: number | null;
  context: string | null;
  created_at: string;
}

export interface ReportRow {
  id: string;
  user_id: string;
  report_type: string;
  title: string;
  content: any;
  created_at: string;
}

/** Saves a document record for the signed-in user. No-op when not signed in (e.g. demo). */
export async function saveDocument(input: {
  name: string;
  file_type?: string;
  size_bytes?: number;
  context?: string;
}) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  await supabase.from("documents").insert({
    user_id: auth.user.id,
    name: input.name,
    file_type: input.file_type ?? null,
    size_bytes: input.size_bytes ?? null,
    context: input.context ?? null,
  });
}

/** Saves an AI report for the signed-in user. No-op when not signed in (e.g. demo). */
export async function saveReport(input: {
  report_type: string;
  title: string;
  content: unknown;
}) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  await supabase.from("reports").insert({
    user_id: auth.user.id,
    report_type: input.report_type,
    title: input.title,
    content: input.content as any,
  });
}
