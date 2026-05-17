import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { ProjectAccessError } from "@/components/project-access-error";
import { ProjectEditForm } from "@/components/project-edit-form";
import { SupabaseRequired } from "@/components/supabase-required";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOwnedProject } from "@/lib/supabase/project-access";
import { mapProject } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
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

  return (
    <AppShell userEmail={user.email} projectId={projectId}>
      <div className="space-y-6">
        <PageHeader title="Project Settings" description="Update project metadata or delete this project." />
        <ProjectEditForm project={mapProject(projectRow)} />
      </div>
    </AppShell>
  );
}
