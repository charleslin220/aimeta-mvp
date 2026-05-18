import Link from "next/link";
import { Sidebar } from "@/components/sidebar";
import { SignOutButton } from "@/components/sign-out-button";

const monthlyCreditLimit = 50;
const mockCreditsUsed = 12;

export function AppShell({
  children,
  userEmail,
  projectId
}: {
  children: React.ReactNode;
  userEmail?: string;
  projectId?: string;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <Sidebar projectId={projectId} />
        <div className="min-w-0 flex-1">
          <header className="flex h-16 items-center justify-between border-b border-border bg-white px-4 lg:px-8">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm text-white">
                AI
              </span>
              AIMeta
            </Link>
            <div className="hidden text-sm text-muted-foreground lg:block">
              Human-in-the-loop review workflow
            </div>
            <div className="flex items-center gap-3">
              {userEmail ? <span className="hidden text-sm text-muted-foreground sm:inline">{userEmail}</span> : null}
              <span className="hidden rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900 ring-1 ring-amber-200 md:inline">
                This month: {mockCreditsUsed} / {monthlyCreditLimit} AI review credits used
              </span>
              <Link
                href="/settings"
                className="rounded-md border border-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-muted"
              >
                Free Demo
              </Link>
              {userEmail ? <SignOutButton /> : null}
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
