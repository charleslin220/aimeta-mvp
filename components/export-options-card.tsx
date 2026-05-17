"use client";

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
          <a
            href={`/api/export/appraisal?projectId=${projectId}`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Export Appraisal XLSX
          </a>
          <a
            href={`/api/export/extraction?projectId=${projectId}`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Export Extraction XLSX
          </a>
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
      </CardContent>
    </Card>
  );
}
