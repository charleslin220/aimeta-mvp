import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { DocumentUploadBox } from "@/components/document-upload-box";
import { DuplicateDetectionPanel } from "@/components/duplicate-detection-panel";
import { DocumentsTable } from "@/components/documents-table";
import { PageHeader } from "@/components/page-header";
import { ProjectAccessError } from "@/components/project-access-error";
import { SupabaseRequired } from "@/components/supabase-required";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOwnedProject } from "@/lib/supabase/project-access";
import { mapDocument } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DocumentsPage({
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

  return (
    <AppShell userEmail={user.email} projectId={projectId}>
      <div className="space-y-6">
        <PageHeader
          title="Documents"
          description="Upload, parse, and track research PDFs for appraisal and extraction workflows."
          action={{ label: "Detect Study Type", href: `/projects/${projectId}/study-type` }}
        />
        <DocumentUploadBox projectId={projectId} userId={user.id} />
        <DuplicateDetectionPanel documents={documents} />
        <DocumentsTable documents={documents} />
      </div>
    </AppShell>
  );
}
