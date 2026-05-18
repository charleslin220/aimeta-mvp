"use client";

import { useEffect, useMemo, useState } from "react";
import { PlayCircle } from "lucide-react";
import type {
  AIDecision,
  AppraisalItem,
  DecisionRule,
  RecommendedAppraisalTool,
  ReviewDocument,
  StudyDesignType,
  StudyTypeDetectionResult,
  VerificationStatus
} from "@/types";
import { ConfidenceBadge, DecisionBadge, StudyTypeBadge, VerificationBadge } from "@/components/badges";
import { DecisionRulesPanel } from "@/components/decision-rules-panel";
import { ResearchIntegrityBanner } from "@/components/research-integrity-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { recommendedToolOptions, studyDesignOptions } from "@/lib/study-type-options";
import { builtInAppraisalTemplates } from "@/lib/appraisal-tool-templates";

const decisionOptions: AIDecision[] = ["Yes", "No", "Can't tell"];

export function AppraisalWorkspace({
  projectId,
  documents,
  initialItems,
  rules,
  studyTypeResults
}: {
  projectId: string;
  documents: ReviewDocument[];
  initialItems: AppraisalItem[];
  rules: DecisionRule[];
  studyTypeResults: StudyTypeDetectionResult[];
}) {
  const [items, setItems] = useState<AppraisalItem[]>(initialItems);
  const [selectedDocument, setSelectedDocument] = useState(documents[0]?.id ?? "");
  const initialDetection = studyTypeResults.find((result) => result.documentId === documents[0]?.id);
  const [confirmedStudyType, setConfirmedStudyType] = useState<StudyDesignType | "">(
    initialDetection?.userConfirmedStudyType ?? initialDetection?.detectedStudyType ?? ""
  );
  const [tool, setTool] = useState<RecommendedAppraisalTool | "">(
    initialDetection?.userSelectedTool ?? initialDetection?.recommendedTool ?? ""
  );
  const [runMessage, setRunMessage] = useState("Mock appraisal results are ready for verification.");
  const [running, setRunning] = useState(false);
  const storageKey = `aimeta-appraisal-${projectId}`;

  useEffect(() => {
    const cached = window.localStorage.getItem(storageKey);
    if (!cached) return;

    try {
      const cachedItems = JSON.parse(cached) as AppraisalItem[];
      if (cachedItems.length > 0 && initialItems.length === 0) {
        setItems(cachedItems);
      }
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, [initialItems.length, storageKey]);

  useEffect(() => {
    if (items.length > 0) {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    }
  }, [items, storageKey]);

  const currentDetection = useMemo(
    () => studyTypeResults.find((result) => result.documentId === selectedDocument),
    [selectedDocument, studyTypeResults]
  );

  useEffect(() => {
    setConfirmedStudyType(currentDetection?.userConfirmedStudyType ?? currentDetection?.detectedStudyType ?? "");
    setTool(currentDetection?.userSelectedTool ?? currentDetection?.recommendedTool ?? "");
  }, [currentDetection]);

  const counts = useMemo(
    () =>
      items.reduce(
        (acc, item) => {
          acc[item.verificationStatus] += 1;
          return acc;
        },
        {
          pending: 0,
          needs_verification: 0,
          accepted: 0,
          edited: 0,
          rejected: 0,
          flagged_for_review: 0,
          requires_attention: 0
        } as Record<VerificationStatus, number>
      ),
    [items]
  );

  function updateItem(id: string, updater: (item: AppraisalItem) => AppraisalItem) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const next = updater(item);
        void fetch("/api/appraisal/results", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next)
        });
        return next;
      })
    );
  }

  function acceptItem(id: string) {
    updateItem(id, (item) => ({
      ...item,
      humanFinalDecision: item.aiDecision,
      verificationStatus: "accepted"
    }));
  }

  function rejectItem(id: string) {
    updateItem(id, (item) => ({
      ...item,
      verificationStatus: "rejected"
    }));
  }

  function flagItem(id: string) {
    updateItem(id, (item) => ({
      ...item,
      verificationStatus: "flagged_for_review"
    }));
  }

  function editDecision(id: string, value: string) {
    updateItem(id, (item) => ({
      ...item,
      humanFinalDecision: value as AIDecision,
      verificationStatus: "edited"
    }));
  }

  function editNotes(id: string, value: string) {
    updateItem(id, (item) => ({
      ...item,
      reviewerNotes: value,
      verificationStatus: "edited"
    }));
  }

  return (
    <div className="space-y-5">
      <ResearchIntegrityBanner>
        AI suggestions are not final appraisal decisions. Please verify all outputs against the original paper.
      </ResearchIntegrityBanner>
      <div className="grid gap-5 2xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Document and setup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="document" className="text-sm font-medium text-slate-700">
                Selected document
              </label>
              <Select
                id="document"
                value={selectedDocument}
                onChange={(event) => setSelectedDocument(event.target.value)}
              >
                {documents.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.fileName}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="tool" className="text-sm font-medium text-slate-700">
                Confirmed study type
              </label>
              <Select
                id="confirmed-study-type"
                value={confirmedStudyType}
                onChange={(event) => setConfirmedStudyType(event.target.value as StudyDesignType)}
              >
                <option value="">Confirm study type</option>
                {studyDesignOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </div>
            {currentDetection ? (
              <div className="rounded-lg border border-border bg-slate-50 p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <StudyTypeBadge value={currentDetection.detectedStudyType} />
                  <ConfidenceBadge value={currentDetection.confidenceLevel} />
                </div>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">{currentDetection.supportingEvidence}</p>
                <p className="mt-2 text-xs font-medium text-slate-700">{currentDetection.pageOrSection}</p>
              </div>
            ) : (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Run study type detection before appraisal for a checklist recommendation.
              </p>
            )}
            <div className="space-y-2">
              <label htmlFor="tool" className="text-sm font-medium text-slate-700">
                Appraisal tool
              </label>
              <Select
                id="tool"
                value={tool}
                onChange={(event) => setTool(event.target.value as RecommendedAppraisalTool)}
              >
                <option value="">Select tool</option>
                {recommendedToolOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </div>
            <div className="rounded-lg border border-border bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-950">Built-in appraisal templates</p>
              <div className="mt-3 space-y-2">
                {builtInAppraisalTemplates.map((template) => (
                  <div key={template.id} className="rounded-md bg-white p-2 text-xs ring-1 ring-border">
                    <p className="font-semibold text-slate-900">{template.name}</p>
                    <p className="mt-1 text-muted-foreground">
                      {template.questions} questions · {template.source}
                    </p>
                    <p className="mt-1 text-muted-foreground">{template.note}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Advanced users can customize decision rules without replacing the built-in checklist.
              </p>
            </div>
            <Button
              type="button"
              className="w-full"
              disabled={!selectedDocument || running}
              onClick={async () => {
                setRunning(true);
                setRunMessage("Running CASP cross-sectional mock appraisal...");
                const response = await fetch("/api/mock/appraisal", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ projectId, documentId: selectedDocument })
                });
                const payload = await response.json();
                setRunning(false);

                if (!response.ok) {
                  setRunMessage(payload.error ?? "Could not run appraisal.");
                  return;
                }

                setItems(payload.items);
                setRunMessage(
                  payload.warning ??
                    `CASP cross-sectional appraisal completed using ${
                      tool || "CASP Cross-sectional Study Checklist + Custom Decision Rules"
                    } for ${confirmedStudyType || "the confirmed study type"}.`
                );
              }}
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              {running ? "Running..." : "Run AI Appraisal"}
            </Button>
            <a
              href={`/api/export/appraisal?projectId=${projectId}`}
              className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border bg-white px-4 text-sm font-medium hover:bg-muted"
            >
              Export Appraisal XLSX
            </a>
            <p className="text-xs leading-5 text-muted-foreground">
              AI will generate structured suggestions. Final decisions must be verified by a human reviewer.
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              This action uses additional review credits. Cached OCR and embeddings are reused when available.
            </p>
            <p className="rounded-md bg-secondary px-3 py-2 text-xs text-primary">{runMessage}</p>
          </CardContent>
        </Card>

        <AppraisalTable
          items={items}
          onAccept={acceptItem}
          onReject={rejectItem}
          onFlag={flagItem}
          onDecisionChange={editDecision}
          onNotesChange={editNotes}
        />

        <DecisionRulesPanel rules={rules} counts={counts} />
      </div>
    </div>
  );
}

function AppraisalTable({
  items,
  onAccept,
  onReject,
  onFlag,
  onDecisionChange,
  onNotesChange
}: {
  items: AppraisalItem[];
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onFlag: (id: string) => void;
  onDecisionChange: (id: string, value: string) => void;
  onNotesChange: (id: string, value: string) => void;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-white">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-base font-semibold text-slate-950">AI-generated appraisal table</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review each decision against the quote and page reference before accepting it.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1320px] text-left text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-3 font-semibold">Question ID</th>
              <th className="px-3 py-3 font-semibold">Question</th>
              <th className="px-3 py-3 font-semibold">AI Decision</th>
              <th className="px-3 py-3 font-semibold">AI Reasoning</th>
              <th className="px-3 py-3 font-semibold">Supporting Quote</th>
              <th className="px-3 py-3 font-semibold">Page / Section</th>
              <th className="px-3 py-3 font-semibold">Human Final Decision</th>
              <th className="px-3 py-3 font-semibold">Verification Status</th>
              <th className="px-3 py-3 font-semibold">Reviewer Notes</th>
              <th className="px-3 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No appraisal results yet. Select the uploaded Article 1 PDF and run CASP appraisal.
                </td>
              </tr>
            ) : null}
            {items.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="px-3 py-4 font-semibold text-slate-950">{item.questionId}</td>
                <td className="w-60 px-3 py-4 text-slate-800">{item.questionText}</td>
                <td className="px-3 py-4">
                  <DecisionBadge value={item.aiDecision} />
                </td>
                <td className="w-72 px-3 py-4 text-muted-foreground">{item.aiReasoning}</td>
                <td className="w-72 px-3 py-4">
                  <blockquote className="rounded-md border-l-4 border-secondary bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-700">
                    {item.supportingQuote}
                  </blockquote>
                </td>
                <td className="px-3 py-4 text-muted-foreground">{item.pageOrSection}</td>
                <td className="px-3 py-4">
                  <Select
                    aria-label={`Human final decision for ${item.questionId}`}
                    value={item.humanFinalDecision ?? ""}
                    onChange={(event) => onDecisionChange(item.id, event.target.value)}
                    className="w-36"
                  >
                    <option value="">Select</option>
                    {decisionOptions.map((decision) => (
                      <option key={decision} value={decision}>
                        {decision}
                      </option>
                    ))}
                  </Select>
                </td>
                <td className="px-3 py-4">
                  <VerificationBadge value={item.verificationStatus} />
                </td>
                <td className="px-3 py-4">
                  <Textarea
                    aria-label={`Reviewer notes for ${item.questionId}`}
                    value={item.reviewerNotes ?? ""}
                    onChange={(event) => onNotesChange(item.id, event.target.value)}
                    className="min-h-20 w-56"
                    placeholder="Add note"
                  />
                </td>
                <td className="px-3 py-4">
                  <div className="flex flex-col gap-2">
                    <Button type="button" size="sm" onClick={() => onAccept(item.id)}>
                      Accept
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => onReject(item.id)}>
                      Reject
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => onFlag(item.id)}>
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
  );
}
