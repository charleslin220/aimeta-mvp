import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SupabaseRequired() {
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl items-center px-4">
      <Card>
        <CardHeader>
          <CardTitle>Supabase configuration needed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`, then restart the
            development server.
          </p>
          <p>
            The SQL setup file is in{" "}
            <span className="font-medium text-slate-800">supabase/schema.sql</span>.
          </p>
          <Link href="/" className="font-medium text-primary">
            Back to landing page
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
