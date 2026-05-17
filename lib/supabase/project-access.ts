import type { Database } from "@/lib/supabase/database.types";
import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;
type ProjectRow = Database["public"]["Tables"]["projects"]["Row"] & {
  review_documents?: { count: number }[];
};

export async function getOwnedProject(supabase: SupabaseServerClient, projectId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select("*, review_documents(count)")
    .eq("id", projectId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as ProjectRow | null;
}
