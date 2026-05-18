"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const options = [
  "Include Study Type Detection",
  "Include Critical Appraisal",
  "Include Data Extraction",
  "Include Audit Trail",
  "Include Supporting Quotes",
  "Include Reviewer Notes"
];

export function ExportOptionsCard({ projectId }: { projectId: string }) {
  const [checked, setChecked] = useState<Record<string, boolean>>(
    Object.fromEntries(options.map((option) => [option, true]))
  );
  const [message, setMessage] = useState("");
  const [pendingExport, setPendingExport] = useState<"appraisal" | "extraction" | null>(null);
  const hasUnverifiedOutputs = true;

  function showPlaceholder(format: "CSV") {
    setMessage(`Export placeholder: real ${format} export will be connected in a later phase.`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export options</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((option) => (
            <label key={option} className="flex items-center gap-3 rounded-md border border-border bg-white p-3 text-sm">
              <Checkbox
                checked={checked[option]}
                onChange={(event) =>
                  setChecked((current) => ({
                    ...current,
                    [option]: event.currentTarget.checked
                  }))
                }
                aria-label={option}
              />
              {option}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            onClick={() => setPendingExport(hasUnverifiedOutputs ? "appraisal" : null)}
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Export Appraisal XLSX
          </Button>
          <Button
            type="button"
            onClick={() => setPendingExport(hasUnverifiedOutputs ? "extraction" : null)}
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Export Extraction XLSX
          </Button>
          <Button type="button" variant="outline" onClick={() => showPlaceholder("CSV")}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
        </div>
        {message ? (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </div>
        ) : null}
        {pendingExport ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">AI-generated outputs still need human verification.</p>
            <p className="mt-1">
              You can export a draft for internal review, or continue verification before final use.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`/api/export/${pendingExport}?projectId=${projectId}`}
                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Export Draft
              </a>
              <Link
                href={`/projects/${projectId}/review-queue`}
                className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-white px-3 text-sm font-medium hover:bg-muted"
              >
                Continue Verification
              </Link>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
