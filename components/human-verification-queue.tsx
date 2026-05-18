"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, Flag, Pencil, X } from "lucide-react";
import type { VerificationStatus } from "@/types";
import { VerificationBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export type VerificationQueueItem = {
  id: string;
  entityId: string;
  entityType: "study_type" | "appraisal" | "extraction";
  documentName: string;
  workflowStage: string;
  label: string;
  aiOutput: string;
  humanOutput?: string;
  rationale?: string;
  supportingQuote?: string;
  pageOrSection?: string;
  confidence?: number | string;
  verificationStatus: VerificationStatus;
  reviewerNotes?: string;
};

const verifiedStatuses: VerificationStatus[] = ["accepted", "edited", "rejected"];

export function HumanVerificationQueue({
  initialItems,
  reviewerEmail
}: {
  initialItems: VerificationQueueItem[];
  reviewerEmail?: string;
}) {
  const [items, setItems] = useState(initialItems);

  const progress = useMemo(() => {
    const verified = items.filter((item) => verifiedStatuses.includes(item.verificationStatus)).length;
    return { verified, total: items.length };
  }, [items]);

  function updateItem(id: string, status: VerificationStatus, patch: Partial<VerificationQueueItem> = {}) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...patch, verificationStatus: status };
        void fetch("/api/verification/actions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...next,
            reviewerEmail,
            action: status
          })
        });
        return next;
      })
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Verification progress</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">
              {progress.verified}/{progress.total}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Needs verification</p>
            <p className="mt-2 text-3xl font-semibold text-amber-700">
              {items.filter((item) => item.verificationStatus === "needs_verification").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Requires attention</p>
            <p className="mt-2 text-3xl font-semibold text-red-700">
              {items.filter((item) => item.verificationStatus === "requires_attention").length}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-white">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold text-slate-950">AI outputs awaiting human verification</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            AI is an assistant reviewer only. Accept, edit, reject, or flag each item before final export.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1500px] text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3 font-semibold">Document</th>
                <th className="px-3 py-3 font-semibold">Stage</th>
                <th className="px-3 py-3 font-semibold">Question / Field</th>
                <th className="px-3 py-3 font-semibold">AI Output</th>
                <th className="px-3 py-3 font-semibold">Rationale</th>
                <th className="px-3 py-3 font-semibold">Evidence</th>
                <th className="px-3 py-3 font-semibold">Page / Section</th>
                <th className="px-3 py-3 font-semibold">Confidence</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Reviewer Note / Edit</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="w-52 px-3 py-4 font-medium text-slate-900">{item.documentName}</td>
                  <td className="px-3 py-4 text-muted-foreground">{item.workflowStage}</td>
                  <td className="w-56 px-3 py-4 text-slate-800">{item.label}</td>
                  <td className="w-52 px-3 py-4 font-medium text-slate-900">{item.aiOutput}</td>
                  <td className="w-72 px-3 py-4 text-muted-foreground">{item.rationale}</td>
                  <td className="w-72 px-3 py-4">
                    {item.supportingQuote ? (
                      <blockquote className="rounded-md border-l-4 border-secondary bg-slate-50 px-3 py-2 text-xs leading-5">
                        {item.supportingQuote}
                      </blockquote>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        Missing evidence
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-4 text-muted-foreground">{item.pageOrSection ?? "Not shown"}</td>
                  <td className="px-3 py-4 text-muted-foreground">{item.confidence ?? "Not shown"}</td>
                  <td className="px-3 py-4">
                    <VerificationBadge value={item.verificationStatus} />
                  </td>
                  <td className="px-3 py-4">
                    <Textarea
                      value={item.reviewerNotes ?? item.humanOutput ?? ""}
                      onChange={(event) =>
                        updateItem(item.id, "edited", {
                          reviewerNotes: event.target.value,
                          humanOutput: event.target.value
                        })
                      }
                      className="min-h-20 w-60"
                      aria-label={`Reviewer note for ${item.label}`}
                    />
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-col gap-2">
                      <Button size="sm" onClick={() => updateItem(item.id, "accepted", { humanOutput: item.aiOutput })}>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateItem(item.id, "edited")}>
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateItem(item.id, "rejected")}>
                        <X className="h-4 w-4" aria-hidden="true" />
                        Reject
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => updateItem(item.id, "flagged_for_review")}>
                        <Flag className="h-4 w-4" aria-hidden="true" />
                        Flag
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
