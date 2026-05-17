import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { ProjectCard } from "@/components/project-card";
import { SupabaseRequired } from "@/components/supabase-required";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { mapProject } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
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

  const { data: projectRows, error } = await supabase
    .from("projects")
    .select("*, review_documents(count)")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const projects = (projectRows ?? []).map(mapProject);

  return (
    <AppShell userEmail={user.email}>
      <div className="space-y-6">
        <PageHeader
          title="Projects"
          description="Create and manage evidence synthesis workflows with human-verifiable AI suggestions."
          action={{ label: "New Project", href: "/projects/new" }}
        />
        {projects.length ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border bg-white p-8 text-center">
            <h2 className="text-lg font-semibold text-slate-950">No projects yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your first systematic review project, then upload PDFs into Supabase Storage.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
