import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { SupabaseRequired } from "@/components/supabase-required";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  if (!isSupabaseConfigured) {
    return <SupabaseRequired />;
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <AuthForm mode="signup" />
    </main>
  );
}
