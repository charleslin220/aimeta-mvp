import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { NewProjectForm } from "@/components/new-project-form";
import { PageHeader } from "@/components/page-header";
import { SupabaseRequired } from "@/components/supabase-required";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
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

  return (
    <AppShell userEmail={user.email}>
      <div className="space-y-6">
        <PageHeader
          title="Create Project"
          description="Set up a systematic review, meta-analysis, scoping review, or custom evidence synthesis project."
        />
        <NewProjectForm />
      </div>
    </AppShell>
  );
}
