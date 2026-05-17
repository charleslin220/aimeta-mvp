import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TopNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-950">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm text-white">
            AI
          </span>
          <span>AIMeta</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="/#features" className="hover:text-slate-950">
            Features
          </a>
          <a href="/#workflow" className="hover:text-slate-950">
            Workflow
          </a>
          <a href="/#pricing" className="hover:text-slate-950">
            Pricing
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/auth/login">
            <Button variant="ghost">Login</Button>
          </Link>
          <Link href="/auth/signup" className="hidden sm:block">
            <Button>
              Sign up
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
