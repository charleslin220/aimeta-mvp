import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function ResearchIntegrityBanner({
  children = "AI-assisted outputs require human verification before final use.",
  className
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900",
        className
      )}
    >
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
