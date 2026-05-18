"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileSearch,
  FileText,
  FolderOpen,
  Home,
  ListChecks,
  Settings,
  ShieldCheck,
  Table2,
  Upload
} from "lucide-react";
import { cn } from "@/lib/utils";

const baseNav = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "New Project", href: "/projects/new", icon: FolderOpen },
  { label: "Settings", href: "/settings", icon: Settings }
];

function getProjectNav(projectId: string) {
  return [
    { label: "Overview", href: `/projects/${projectId}`, icon: BarChart3 },
    { label: "Documents", href: `/projects/${projectId}/documents`, icon: Upload },
    { label: "Study Type", href: `/projects/${projectId}/study-type`, icon: FileSearch },
    { label: "Review Queue", href: `/projects/${projectId}/review-queue`, icon: ListChecks },
    { label: "Appraisal", href: `/projects/${projectId}/appraisal`, icon: ShieldCheck },
    { label: "Extraction", href: `/projects/${projectId}/extraction`, icon: Table2 },
    { label: "Export", href: `/projects/${projectId}/export`, icon: FileText }
  ];
}

export function Sidebar({ projectId }: { projectId?: string }) {
  const pathname = usePathname();
  const projectNav = projectId ? getProjectNav(projectId) : [];

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-white lg:block">
      <div className="sticky top-0 flex h-screen flex-col">
        <Link href="/" className="flex h-16 items-center gap-2 border-b border-border px-5 font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm text-white">
            AI
          </span>
          AIMeta
        </Link>
        <nav className="space-y-6 p-4">
          <div className="space-y-1">
            {baseNav.map((item) => (
              <NavItem key={item.href} item={item} active={pathname === item.href} />
            ))}
          </div>
          {projectId ? (
            <div>
              <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Current Project
              </p>
              <div className="space-y-1">
                {projectNav.map((item) => (
                  <NavItem key={item.href} item={item} active={pathname === item.href} />
                ))}
              </div>
            </div>
          ) : null}
        </nav>
      </div>
    </aside>
  );
}

function NavItem({
  item,
  active
}: {
  item: { label: string; href: string; icon: React.ElementType };
  active: boolean;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-slate-950",
        active && "bg-secondary text-primary"
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {item.label}
    </Link>
  );
}
