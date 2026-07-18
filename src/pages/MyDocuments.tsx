import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Sparkles, Loader2, FileBarChart } from "lucide-react";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { DocumentRow, ReportRow } from "@/lib/userData";

const MyDocuments = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<DocumentRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [d, r] = await Promise.all([
        supabase.from("documents").select("*").order("created_at", { ascending: false }),
        supabase.from("reports").select("*").order("created_at", { ascending: false }),
      ]);
      setDocs((d.data as DocumentRow[]) ?? []);
      setReports((r.data as ReportRow[]) ?? []);
      setLoading(false);
    })();
  }, [user]);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Header />
      <main className="container px-4 py-8 md:px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
            My <span className="gold-text">Documents</span>
          </h1>
          <p className="mt-1 text-sm text-foreground/80">
            Your private uploads and AI-generated reports.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <Tabs defaultValue="documents" className="mt-6">
            <TabsList>
              <TabsTrigger value="documents">Documents ({docs.length})</TabsTrigger>
              <TabsTrigger value="reports">Reports ({reports.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="documents" className="space-y-3">
              {docs.length === 0 && (
                <p className="py-10 text-center text-sm text-foreground/70">
                  No documents yet. Upload agreements in the Transition Hub.
                </p>
              )}
              {docs.map((d) => (
                <Card
                  key={d.id}
                  className="flex items-center gap-3 border-primary/20 bg-card p-4"
                >
                  <FileText className="h-5 w-5 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{d.name}</p>
                    <p className="text-xs text-foreground/60">
                      {new Date(d.created_at).toLocaleString()}
                      {d.size_bytes ? ` · ${(d.size_bytes / 1024).toFixed(0)} KB` : ""}
                    </p>
                  </div>
                  {d.file_type && (
                    <Badge variant="outline" className="border-primary/30 text-[10px]">
                      {d.file_type}
                    </Badge>
                  )}
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="reports" className="space-y-3">
              {reports.length === 0 && (
                <p className="py-10 text-center text-sm text-foreground/70">
                  No reports yet. Generate intelligence or transition strategies.
                </p>
              )}
              {reports.map((r) => (
                <Card key={r.id} className="border-primary/20 bg-card p-4">
                  <div className="flex items-center gap-3">
                    {r.report_type === "intelligence" ? (
                      <Sparkles className="h-5 w-5 text-primary" />
                    ) : (
                      <FileBarChart className="h-5 w-5 text-primary" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{r.title}</p>
                      <p className="text-xs text-foreground/60">
                        {new Date(r.created_at).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant="outline" className="border-primary/30 text-[10px] capitalize">
                      {r.report_type}
                    </Badge>
                  </div>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        )}
      </main>
      <BottomNav />
    </div>
  );
};

export default MyDocuments;
