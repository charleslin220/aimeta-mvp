import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { SupabaseRequired } from "@/components/supabase-required";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  if (!isSupabaseConfigured) {
    return <SupabaseRequired />;
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { count: pdfCount } = await supabase
    .from("review_documents")
    .select("*", { count: "exact", head: true });

  return (
    <AppShell userEmail={user.email}>
      <div className="space-y-6">
        <PageHeader title="Settings" description="Account, usage, and billing placeholders for the demo workspace." />
        <div className="grid gap-5 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Email:</span> {user.email}
              </p>
              <p>
                <span className="text-muted-foreground">Role:</span> Evidence synthesis researcher
              </p>
              <p>
                <span className="text-muted-foreground">Workspace:</span> AIMeta Demo
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Usage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <UsageRow label="PDFs uploaded" value={(pdfCount ?? 0).toString()} />
              <UsageRow label="AI appraisal runs" value="0" />
              <UsageRow label="AI extraction runs" value="0" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Billing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                <span className="text-muted-foreground">Current plan:</span>{" "}
                <span className="font-semibold text-slate-950">Free Demo</span>
              </p>
              <Button disabled>Upgrade</Button>
              <p className="text-xs text-muted-foreground">Payments are not connected in this prototype.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function UsageRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-slate-950">{value}</span>
    </div>
  );
}
