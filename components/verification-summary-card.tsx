import type { VerificationStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Counts = Record<VerificationStatus, number>;

export function VerificationSummaryCard({ counts }: { counts: Counts }) {
  const rows: { label: string; value: number; className: string }[] = [
    { label: "Pending", value: counts.pending, className: "bg-slate-400" },
    { label: "Accepted", value: counts.accepted, className: "bg-emerald-500" },
    { label: "Edited", value: counts.edited, className: "bg-sky-500" },
    { label: "Rejected", value: counts.rejected, className: "bg-rose-500" }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Verification summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className={`h-2.5 w-2.5 rounded-full ${row.className}`} />
              {row.label}
            </div>
            <span className="font-semibold text-slate-950">{row.value}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
