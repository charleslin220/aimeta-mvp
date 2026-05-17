import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ExtractionWorkspace } from "@/components/extraction-workspace";
import { PageHeader } from "@/components/page-header";
import { ProjectAccessError } from "@/components/project-access-error";
import { SupabaseRequired } from "@/components/supabase-required";
import { article1ExtractionColumns } from "@/lib/article1-fixtures";
import { mockExtractionItems } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOwnedProject } from "@/lib/supabase/project-access";
import { mapDocument } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ExtractionPage({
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

  const { data: documentRows, error } = await supabase
    .from("review_documents")
    .select("*")
    .eq("project_id", projectId)
    .order("uploaded_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const documents = (documentRows ?? []).map(mapDocument);
  const items =
    documents.length > 0
      ? mockExtractionItems.map((item) => ({
          ...item,
          id: `${documents[0].id}-${item.id}`,
          projectId,
          documentId: documents[0].id
        }))
      : projectId === "demo-project"
        ? mockExtractionItems
        : [];
  const { data: latestRun } = await supabase
    .from("extraction_runs")
    .select("id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: savedResults } = latestRun
    ? await supabase.from("extraction_results").select("*").eq("run_id", latestRun.id).order("row_index")
    : { data: [] };

  const initialCustomRows = Array.from(new Set((savedResults ?? []).map((item) => item.row_index)))
    .sort((a, b) => a - b)
    .map((rowIndex) => {
      const row: Record<string, string | number | null> = {};
      article1ExtractionColumns.forEach((column) => {
        const result = savedResults?.find((item) => item.row_index === rowIndex && item.field_name === column);
        row[column] = result?.extracted_value ?? null;
      });
      return row;
    });

  return (
    <AppShell userEmail={user.email} projectId={projectId}>
      <div className="space-y-6">
        <PageHeader
          title="Data Extraction"
          description="Verify study characteristics, outcomes, and evidence traces before export."
        />
        <ExtractionWorkspace
          projectId={projectId}
          documents={documents}
          initialItems={items}
          initialCustomColumns={article1ExtractionColumns}
          initialCustomRows={initialCustomRows}
        />
      </div>
    </AppShell>
  );
}
