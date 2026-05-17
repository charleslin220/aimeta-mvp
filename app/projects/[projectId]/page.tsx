import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FileSearch, FileSpreadsheet, FileText, ShieldCheck, Table2, Upload } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { ProjectAccessError } from "@/components/project-access-error";
import { ResearchIntegrityBanner } from "@/components/research-integrity-banner";
import { SupabaseRequired } from "@/components/supabase-required";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";
import { getOwnedProject } from "@/lib/supabase/project-access";
import { mapProject } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";

type DocumentRow = Database["public"]["Tables"]["review_documents"]["Row"];

const reviewTypeLabel = {
  systematic_review: "Systematic Review",
  meta_analysis: "Meta-analysis",
  scoping_review: "Scoping Review",
  other: "Other"
};

export const dynamic = "force-dynamic";

export default async function ProjectOverviewPage({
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

  const projectRow = await getOwnedProject(supabase, projectId);

  if (!projectRow) {
    return (
      <AppShell userEmail={user.email}>
        <ProjectAccessError />
      </AppShell>
    );
  }

  const project = mapProject(projectRow);
  const { data: documents, error: documentsError } = await supabase
    .from("review_documents")
    .select("*")
    .eq("project_id", project.id)
    .order("uploaded_at", { ascending: false });

  if (documentsError) {
    throw new Error(documentsError.message);
  }

  const documentRows = (documents ?? []) as DocumentRow[];

  return (
    <AppShell userEmail={user.email} projectId={projectId}>
      <div className="space-y-6">
        <PageHeader
          title={project.title}
          description={`${reviewTypeLabel[project.reviewType]} · ${project.topic}`}
          action={{ label: "Edit Project", href: `/projects/${project.id}/edit` }}
        />
        <ResearchIntegrityBanner />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <StatusCard title="Documents uploaded" value={documentRows.length.toString()} detail="PDF evidence files" />
          <StatusCard title="Study type detection" value="Pending" detail="Mock AI phase, real files ready" />
          <StatusCard title="Critical appraisal status" value={`${project.appraisalProgress}%`} detail="AI suggestions reviewed" />
          <StatusCard title="Data extraction status" value={`${project.extractionProgress}%`} detail="Fields verified" />
          <StatusCard title="Human verification status" value="In progress" detail="Reviewer decisions required" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <ActionCard
            href={`/projects/${project.id}/documents`}
            icon={Upload}
            title="Documents"
            description="Upload and manage PDFs in Supabase Storage."
          />
          <ActionCard
            href={`/projects/${project.id}/study-type`}
            icon={FileSearch}
            title="Study Type"
            description="Confirm research design and recommended checklist."
          />
          <ActionCard
            href={`/projects/${project.id}/appraisal`}
            icon={ShieldCheck}
            title="Critical Appraisal"
            description="Review evidence-linked AI appraisal suggestions."
          />
          <ActionCard
            href={`/projects/${project.id}/extraction`}
            icon={Table2}
            title="Data Extraction"
            description="Verify extracted study characteristics and outcomes."
          />
          <ActionCard
            href={`/projects/${project.id}/export`}
            icon={FileSpreadsheet}
            title="Export"
            description="Prepare spreadsheet outputs and audit trail files."
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {documentRows.slice(0, 4).map((document) => (
                <div key={document.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span className="font-medium text-slate-900">PDF uploaded: {document.file_name}</span>
                  </div>
                  <span className="text-muted-foreground">{new Date(document.uploaded_at).toLocaleString()}</span>
                </div>
              ))}
              {documentRows.length === 0 ? (
                <div className="py-3 text-sm text-muted-foreground">No activity yet. Upload a PDF to begin.</div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function StatusCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

function ActionCard({
  href,
  icon: Icon,
  title,
  description
}: {
  href: string;
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <Link href={href} className="group rounded-lg border border-border bg-white p-5 shadow-sm transition hover:border-primary/40">
      <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
      <h2 className="mt-4 text-base font-semibold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary">
        Open
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
