"use client";

import { useRouter } from "next/navigation";
import { Eye, Trash2 } from "lucide-react";
import type { ReviewDocument, StudyTypeDetectionResult } from "@/types";
import { ConfidenceBadge, StatusBadge, StudyTypeBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";

export function DocumentsTable({
  documents,
  detections = []
}: {
  documents: ReviewDocument[];
  detections?: StudyTypeDetectionResult[];
}) {
  const router = useRouter();

  async function previewDocument(documentId: string) {
    const response = await fetch(`/api/documents/${documentId}`);
    const payload = await response.json();

    if (!response.ok) {
      alert(payload.error ?? "Could not open PDF preview.");
      return;
    }

    window.open(payload.url, "_blank", "noopener,noreferrer");
  }

  async function deleteDocument(documentId: string, fileName: string) {
    if (!confirm(`Delete "${fileName}"? This will remove the PDF and its document record.`)) {
      return;
    }

    const response = await fetch(`/api/documents/${documentId}`, { method: "DELETE" });
    const payload = await response.json();

    if (!response.ok) {
      alert(payload.error ?? "Could not delete document.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-white">
      <table className="w-full min-w-[1060px] text-left text-sm">
        <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-semibold">File name</th>
            <th className="px-4 py-3 font-semibold">Document type</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Uploaded at</th>
            <th className="px-4 py-3 font-semibold">Parsed text status</th>
            <th className="px-4 py-3 font-semibold">Detected study type</th>
            <th className="px-4 py-3 font-semibold">Recommended tool</th>
            <th className="px-4 py-3 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {documents.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">
                No PDFs uploaded yet.
              </td>
            </tr>
          ) : null}
          {documents.map((document) => {
            const detection = detections.find((item) => item.documentId === document.id);

            return (
              <tr key={document.id} className="align-top">
                <td className="px-4 py-4 font-medium text-slate-900">{document.fileName}</td>
                <td className="px-4 py-4 uppercase text-muted-foreground">{document.documentType}</td>
                <td className="px-4 py-4">
                  <StatusBadge value={document.status} />
                </td>
                <td className="px-4 py-4 text-muted-foreground">{document.uploadedAt}</td>
                <td className="px-4 py-4">
                  <StatusBadge value={document.parsedTextStatus} />
                </td>
                <td className="px-4 py-4">
                  {detection ? (
                    <div className="space-y-2">
                      <StudyTypeBadge value={detection.detectedStudyType} />
                      <div>
                        <ConfidenceBadge value={detection.confidenceLevel} />
                      </div>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">Not detected</span>
                  )}
                </td>
                <td className="px-4 py-4 text-slate-700">{detection?.recommendedTool ?? "Not selected"}</td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => previewDocument(document.id)}>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      View
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => deleteDocument(document.id, document.fileName)}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
