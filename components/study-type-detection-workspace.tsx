"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, PlayCircle } from "lucide-react";
import type {
  RecommendedAppraisalTool,
  ReviewDocument,
  StudyDesignType,
  StudyTypeDetectionResult
} from "@/types";
import { ConfidenceBadge, StudyTypeBadge, VerificationBadge } from "@/components/badges";
import { ResearchIntegrityBanner } from "@/components/research-integrity-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { recommendedToolOptions, studyDesignOptions } from "@/lib/study-type-options";

export function StudyTypeDetectionWorkspace({
  documents,
  initialResults,
  projectId
}: {
  documents: ReviewDocument[];
  initialResults: StudyTypeDetectionResult[];
  projectId: string;
}) {
  const [results, setResults] = useState(initialResults);
  const [selectedDocumentId, setSelectedDocumentId] = useState(documents[0]?.id ?? "");
  const [message, setMessage] = useState("Mock detection results are available for uploaded PDFs.");
  const storageKey = `aimeta-study-type-${projectId}`;

  useEffect(() => {
    const cached = window.localStorage.getItem(storageKey);
    if (!cached || initialResults.length > 0) return;

    try {
      const parsed = JSON.parse(cached) as StudyTypeDetectionResult[];
      if (parsed.length > 0) setResults(parsed);
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, [initialResults.length, storageKey]);

  useEffect(() => {
    if (results.length > 0) {
      window.localStorage.setItem(storageKey, JSON.stringify(results));
    }
  }, [results, storageKey]);

  const selectedResult = useMemo(
    () => results.find((result) => result.documentId === selectedDocumentId) ?? results[0],
    [results, selectedDocumentId]
  );

  function updateResult(id: string, updater: (result: StudyTypeDetectionResult) => StudyTypeDetectionResult) {
    setResults((current) =>
      current.map((result) => {
        if (result.id !== id) return result;
        const next = updater(result);
        void fetch("/api/study-type/detections", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next)
        });
        return next;
      })
    );
  }

  return (
    <div className="space-y-5">
      <ResearchIntegrityBanner>
        Study type detection is an AI-generated suggestion. Confirm the study design and appraisal tool before running
        critical appraisal.
      </ResearchIntegrityBanner>

      <div className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Detection setup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="study-type-document" className="text-sm font-medium text-slate-700">
                Uploaded PDF
              </label>
              <Select
                id="study-type-document"
                value={selectedDocumentId}
                onChange={(event) => setSelectedDocumentId(event.target.value)}
              >
                {documents.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.fileName}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              type="button"
              className="w-full"
              onClick={async () => {
                if (!selectedDocumentId) return;
                const response = await fetch("/api/study-type/detections", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ projectId, documentId: selectedDocumentId })
                });
                const payload = await response.json();
                const nextResult = payload.result as StudyTypeDetectionResult | undefined;

                if (nextResult) {
                  setResults((current) => {
                    const others = current.filter((result) => result.documentId !== selectedDocumentId);
                    return [...others, nextResult];
                  });
                } else {
                  setResults(initialResults);
                }

                setMessage(payload.warning ?? "Study type detection saved with evidence-linked recommendations.");
              }}
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              Run Study Type Detection
            </Button>
            <p className="text-xs leading-5 text-muted-foreground">
              AIMeta first identifies the likely research design, then recommends the appraisal checklist. The reviewer
              can override both.
            </p>
            <p className="rounded-md bg-secondary px-3 py-2 text-xs text-primary">{message}</p>
            {selectedResult ? (
              <div className="rounded-lg border border-border bg-slate-50 p-3 text-sm">
                <p className="font-semibold text-slate-950">Selected result</p>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Detected type</span>
                    <StudyTypeBadge value={selectedResult.detectedStudyType} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Confidence</span>
                    <ConfidenceBadge value={selectedResult.confidenceLevel} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Recommended tool</span>
                    <span className="font-medium text-slate-950">{selectedResult.recommendedTool}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-white">
          <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Study type detection results</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Confirm the study design and appraisal tool before moving to critical appraisal.
              </p>
            </div>
            <Link
              href={`/projects/${projectId}/appraisal`}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-medium hover:bg-muted"
            >
              Continue to appraisal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] text-left text-sm">
              <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-3 font-semibold">PDF</th>
                  <th className="px-3 py-3 font-semibold">Detected Study Type</th>
                  <th className="px-3 py-3 font-semibold">Confidence</th>
                  <th className="px-3 py-3 font-semibold">Supporting Evidence</th>
                  <th className="px-3 py-3 font-semibold">Page / Section</th>
                  <th className="px-3 py-3 font-semibold">Recommended Tool</th>
                  <th className="px-3 py-3 font-semibold">Alternative</th>
                  <th className="px-3 py-3 font-semibold">User Confirmation</th>
                  <th className="px-3 py-3 font-semibold">Selected Tool</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Reviewer Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {results.map((result) => {
                  const document = documents.find((item) => item.id === result.documentId);

                  return (
                    <tr key={result.id} className="align-top">
                      <td className="w-56 px-3 py-4 font-medium text-slate-900">{document?.fileName}</td>
                      <td className="px-3 py-4">
                        <StudyTypeBadge value={result.detectedStudyType} />
                      </td>
                      <td className="px-3 py-4">
                        <ConfidenceBadge value={result.confidenceLevel} />
                      </td>
                      <td className="w-72 px-3 py-4">
                        <blockquote className="rounded-md border-l-4 border-secondary bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-700">
                          {result.supportingEvidence}
                        </blockquote>
                      </td>
                      <td className="px-3 py-4 text-muted-foreground">{result.pageOrSection}</td>
                      <td className="px-3 py-4 font-medium text-slate-800">{result.recommendedTool}</td>
                      <td className="px-3 py-4 text-muted-foreground">
                        {result.alternativePossibility ?? "None"}
                      </td>
                      <td className="px-3 py-4">
                        <Select
                          aria-label={`Confirm study type for ${document?.fileName}`}
                          value={result.userConfirmedStudyType ?? ""}
                          onChange={(event) =>
                            updateResult(result.id, (current) => ({
                              ...current,
                              userConfirmedStudyType: event.target.value as StudyDesignType,
                              verificationStatus: "edited"
                            }))
                          }
                          className="w-48"
                        >
                          <option value="">Confirm type</option>
                          {studyDesignOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-3 py-4">
                        <Select
                          aria-label={`Select appraisal tool for ${document?.fileName}`}
                          value={result.userSelectedTool ?? ""}
                          onChange={(event) =>
                            updateResult(result.id, (current) => ({
                              ...current,
                              userSelectedTool: event.target.value as RecommendedAppraisalTool,
                              verificationStatus: "edited"
                            }))
                          }
                          className="w-48"
                        >
                          <option value="">Select tool</option>
                          {recommendedToolOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-3 py-4">
                        <VerificationBadge value={result.verificationStatus} />
                      </td>
                      <td className="px-3 py-4">
                        <Textarea
                          aria-label={`Reviewer notes for study type ${document?.fileName}`}
                          value={result.reviewerNotes ?? ""}
                          onChange={(event) =>
                            updateResult(result.id, (current) => ({
                              ...current,
                              reviewerNotes: event.target.value,
                              verificationStatus: "edited"
                            }))
                          }
                          className="min-h-20 w-56"
                          placeholder="Add note"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
