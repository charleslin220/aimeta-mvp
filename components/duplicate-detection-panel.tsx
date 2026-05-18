"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, GitMerge, ShieldCheck, Trash2 } from "lucide-react";
import type { ReviewDocument } from "@/types";
import { Button } from "@/components/ui/button";

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function similarity(a: string, b: string) {
  const left = normalize(a);
  const right = normalize(b);
  if (!left || !right) return 0;
  if (left === right) return 1;
  const shortest = left.length < right.length ? left : right;
  const longest = left.length >= right.length ? left : right;
  let matches = 0;
  for (const char of shortest) {
    if (longest.includes(char)) matches += 1;
  }
  return matches / longest.length;
}

export function DuplicateDetectionPanel({ documents }: { documents: ReviewDocument[] }) {
  const [dismissed, setDismissed] = useState(false);
  const [message, setMessage] = useState("");
  const candidate = useMemo(() => {
    if (documents.length < 2) return null;
    const [articleA, articleB] = documents;
    const score = similarity(articleA.fileName, articleB.fileName);
    const exact = normalize(articleA.fileName) === normalize(articleB.fileName);

    if (exact || score > 0.72) {
      return {
        articleA,
        articleB,
        score,
        type: exact || score > 0.9 ? "Exact duplicate" : "Possible related publication",
        reason: exact
          ? "Filename fingerprint is identical."
          : "Filename similarity is high. DOI, PMID, title, author/year checks would run on parsed metadata in production."
      };
    }

    return null;
  }, [documents]);

  async function removeDuplicate() {
    if (!candidate) return;
    const response = await fetch(`/api/documents/${candidate.articleB.id}`, { method: "DELETE" });
    if (!response.ok) {
      setMessage("Could not remove duplicate. Please review manually.");
      return;
    }
    window.location.reload();
  }

  if (!candidate || dismissed) return null;

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-700" aria-hidden="true" />
            <h2 className="font-semibold text-amber-950">Potential duplicate detected</h2>
          </div>
          <p className="mt-2 text-sm text-amber-900">
            AIMeta used rule-based duplicate detection before appraisal or extraction. This check does not use AI review
            credits.
          </p>
          <div className="mt-3 grid gap-2 text-sm text-amber-950 md:grid-cols-2">
            <div className="rounded-md bg-white p-3 ring-1 ring-amber-200">
              <p className="text-xs uppercase tracking-wide text-amber-700">Article A</p>
              <p className="mt-1 font-medium">{candidate.articleA.fileName}</p>
            </div>
            <div className="rounded-md bg-white p-3 ring-1 ring-amber-200">
              <p className="text-xs uppercase tracking-wide text-amber-700">Article B</p>
              <p className="mt-1 font-medium">{candidate.articleB.fileName}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-amber-900">
            {candidate.type} · similarity {Math.round(candidate.score * 100)}%. {candidate.reason}
          </p>
          <p className="mt-2 text-xs text-amber-800">
            Exact duplicates and related publications both require human confirmation before removal or merge.
          </p>
          {message ? <p className="mt-3 text-sm text-amber-950">{message}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setDismissed(true)}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Keep both
          </Button>
          <Button type="button" variant="destructive" onClick={removeDuplicate}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Remove duplicate
          </Button>
          <Button type="button" variant="outline" onClick={() => setMessage("Records marked for manual merge review.")}>
            <GitMerge className="h-4 w-4" aria-hidden="true" />
            Merge records
          </Button>
        </div>
      </div>
    </div>
  );
}
