import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Users,
  FileText,
  FileBarChart,
  Loader2,
  ShieldCheck,
  Ban,
  CheckCircle2,
} from "lucide-react";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { DocumentRow, ReportRow } from "@/lib/userData";

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  status: string;
  created_at: string;
}
interface RoleRow {
  user_id: string;
  role: "admin" | "user";
}

const AdminPanel = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [docs, setDocs] = useState<DocumentRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [p, ur, d, r] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role"),
      supabase.from("documents").select("*").order("created_at", { ascending: false }),
      supabase.from("reports").select("*").order("created_at", { ascending: false }),
    ]);
    setProfiles((p.data as Profile[]) ?? []);
    setRoles((ur.data as RoleRow[]) ?? []);
    setDocs((d.data as DocumentRow[]) ?? []);
    setReports((r.data as ReportRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const roleFor = (id: string) =>
    roles.find((r) => r.user_id === id && r.role === "admin") ? "admin" : "user";

  const emailFor = (id: string) =>
    profiles.find((p) => p.id === id)?.email ?? id.slice(0, 8);

  const toggleStatus = async (p: Profile) => {
    const next = p.status === "suspended" ? "active" : "suspended";
    const { error } = await supabase
      .from("profiles")
      .update({ status: next })
      .eq("id", p.id);
    if (error) {
      toast({ title: "Update failed", description: error.message });
      return;
    }
    setProfiles((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, status: next } : x)),
    );
    toast({ title: `User ${next === "suspended" ? "suspended" : "activated"}` });
  };

  const stats = useMemo(
    () => [
      { label: "Total Users", value: profiles.length, icon: Users },
      { label: "Documents", value: docs.length, icon: FileText },
      { label: "Reports Generated", value: reports.length, icon: FileBarChart },
    ],
    [profiles, docs, reports],
  );

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Header />
      <main className="container px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <ShieldCheck className="h-7 w-7 text-primary" />
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              Admin <span className="gold-text">Panel</span>
            </h1>
            <p className="text-sm text-foreground/80">
              Full oversight of users, documents and reports.
            </p>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {stats.map((s) => (
                <Card key={s.label} className="border-primary/20 bg-card p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground/70">{s.label}</p>
                      <p className="mt-1 font-heading text-3xl font-bold gold-text">
                        {s.value}
                      </p>
                    </div>
                    <s.icon className="h-8 w-8 text-primary/60" />
                  </div>
                </Card>
              ))}
            </div>

            <Tabs defaultValue="users" className="mt-8">
              <TabsList>
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
              </TabsList>

              <TabsContent value="users">
                <Card className="border-primary/20 bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profiles.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="text-foreground">
                            {p.full_name ?? "—"}
                          </TableCell>
                          <TableCell className="text-foreground/80">{p.email}</TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                roleFor(p.id) === "admin"
                                  ? "border-primary/50 text-primary"
                                  : "border-border text-foreground/70"
                              }
                            >
                              {roleFor(p.id)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                p.status === "suspended"
                                  ? "border-destructive/50 text-destructive"
                                  : "border-green-600/50 text-green-500"
                              }
                            >
                              {p.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-foreground/60">
                            {new Date(p.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toggleStatus(p)}
                              className="gap-1"
                            >
                              {p.status === "suspended" ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4" /> Activate
                                </>
                              ) : (
                                <>
                                  <Ban className="h-4 w-4" /> Suspend
                                </>
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="documents">
                <Card className="border-primary/20 bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Uploaded</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {docs.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-foreground/60">
                            No documents uploaded yet.
                          </TableCell>
                        </TableRow>
                      )}
                      {docs.map((d) => (
                        <TableRow key={d.id}>
                          <TableCell className="text-foreground">{d.name}</TableCell>
                          <TableCell className="text-foreground/80">
                            {emailFor(d.user_id)}
                          </TableCell>
                          <TableCell className="text-foreground/70">
                            {d.file_type ?? "—"}
                          </TableCell>
                          <TableCell className="text-foreground/60">
                            {new Date(d.created_at).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="reports">
                <Card className="border-primary/20 bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Generated</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reports.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-foreground/60">
                            No reports generated yet.
                          </TableCell>
                        </TableRow>
                      )}
                      {reports.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="text-foreground">{r.title}</TableCell>
                          <TableCell className="text-foreground/80">
                            {emailFor(r.user_id)}
                          </TableCell>
                          <TableCell className="capitalize text-foreground/70">
                            {r.report_type}
                          </TableCell>
                          <TableCell className="text-foreground/60">
                            {new Date(r.created_at).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
};

export default AdminPanel;
