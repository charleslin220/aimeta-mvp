import type { AIDecision, ConfidenceLevel, DocumentStatus, StudyDesignType, VerificationStatus } from "@/types";
import { cn } from "@/lib/utils";

function Badge({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", className)}>
      {children}
    </span>
  );
}

export function DecisionBadge({ value }: { value: AIDecision }) {
  const styles = {
    Yes: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    No: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    "Can't tell": "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
  };

  return <Badge className={styles[value]}>{value}</Badge>;
}

export function VerificationBadge({ value }: { value: VerificationStatus }) {
  const labels: Record<VerificationStatus, string> = {
    pending: "Pending",
    needs_verification: "Needs verification",
    accepted: "Accepted",
    edited: "Edited",
    rejected: "Rejected",
    flagged_for_review: "Flagged",
    requires_attention: "Requires attention"
  };
  const styles: Record<VerificationStatus, string> = {
    pending: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    needs_verification: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    accepted: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    edited: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    rejected: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    flagged_for_review: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
    requires_attention: "bg-red-50 text-red-700 ring-1 ring-red-200"
  };

  return <Badge className={styles[value]}>{labels[value]}</Badge>;
}

export function StatusBadge({ value }: { value: DocumentStatus | string }) {
  const label = value.replace("_", " ");
  const styles: Record<string, string> = {
    uploaded: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
    parsed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    failed: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    needs_ocr: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    not_started: "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
  };

  return (
    <Badge className={styles[value] ?? "bg-slate-100 text-slate-700 ring-1 ring-slate-200"}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </Badge>
  );
}

export function ConfidenceBadge({ value }: { value: ConfidenceLevel }) {
  const styles: Record<ConfidenceLevel, string> = {
    High: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    Medium: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    Low: "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
  };

  return <Badge className={styles[value]}>{value}</Badge>;
}

export function StudyTypeBadge({ value }: { value: StudyDesignType }) {
  return <Badge className="bg-sky-50 text-sky-800 ring-1 ring-sky-200">{value}</Badge>;
}
