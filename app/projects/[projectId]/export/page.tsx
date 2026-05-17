import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ExportOptionsCard } from "@/components/export-options-card";
import { PageHeader } from "@/components/page-header";
import { ProjectAccessError } from "@/components/project-access-error";
import { SupabaseRequired } from "@/components/supabase-required";
import { Card, CardContent } from "@/components/ui/card";
import {
  article1AppraisalExportRow,
  article1ExtractionColumns,
  article1ExtractionRows
} from "@/lib/article1-fixtures";
import { mockAuditTrailEntries, mockStudyTypeDetections } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOwnedProject } from "@/lib/supabase/project-access";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ExportPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  if (!isSupabaseConfigured) {
    return <SupabaseRequired />;
  }

  const { projectId } = await params;
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const project = await getOwnedProject(supabase, projectId);

  if (!project) {
    return (
      <AppShell userEmail={user.email}>
        <ProjectAccessError />
      </AppShell>
    );
  }

  const { count: documentCount, error: documentCountError } = await supabase
    .from("review_documents")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId);

  if (documentCountError) {
    throw new Error(documentCountError.message);
  }

  const studyTypeItems = mockStudyTypeDetections;
  const appraisalItemCount = Object.keys(article1AppraisalExportRow).filter((key) => key.startsWith("Q")).length;
  const extractionFieldCount = article1ExtractionColumns.length * article1ExtractionRows.length;
  const auditEntries = mockAuditTrailEntries;

  return (
    <AppShell userEmail={user.email} projectId={projectId}>
      <div className="space-y-6">
        <PageHeader
          title="Export"
          description="Prepare appraisal, extraction, and audit trail outputs for spreadsheet review."
        />
        <div className="grid gap-4 md:grid-cols-4">
          <SummaryCard title="Uploaded PDFs" value={(documentCount ?? 0).toString()} />
          <SummaryCard title="Study type results" value={studyTypeItems.length.toString()} />
          <SummaryCard title="Critical appraisal items" value={appraisalItemCount.toString()} />
          <SummaryCard title="Data extraction fields" value={extractionFieldCount.toString()} />
          <SummaryCard title="Audit trail entries" value={auditEntries.length.toString()} />
        </div>
        <ExportOptionsCard projectId={projectId} />
      </div>
    </AppShell>
  );
}

function SummaryCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
      </CardContent>
    </Card>
  );
}
