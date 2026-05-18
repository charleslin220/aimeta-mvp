"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, PlayCircle, Save, Trash2, X } from "lucide-react";
import type { ExtractionItem, ReviewDocument, VerificationStatus } from "@/types";
import { article1ExtractionColumns, codingManualFieldDescriptions } from "@/lib/article1-fixtures";
import { VerificationBadge } from "@/components/badges";
import { ResearchIntegrityBanner } from "@/components/research-integrity-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type CustomRow = Record<string, string | number | null>;
type SavedTemplate = {
  id: string;
  name: string;
  coding_manual_text: string | null;
  extraction_fields?: {
    id: string;
    column_order: number;
    field_name: string;
    description: string | null;
    missing_value: string | null;
  }[];
};

export function ExtractionWorkspace({
  projectId,
  documents,
  initialItems,
  initialCustomColumns = article1ExtractionColumns,
  initialCustomRows = []
}: {
  projectId: string;
  documents: ReviewDocument[];
  initialItems: ExtractionItem[];
  initialCustomColumns?: string[];
  initialCustomRows?: CustomRow[];
}) {
  const [items, setItems] = useState<ExtractionItem[]>(initialItems);
  const [documentId, setDocumentId] = useState(documents[0]?.id ?? "");
  const [template, setTemplate] = useState(initialCustomRows.length ? "Custom Template" : "Generic Systematic Review Template");
  const [customColumns, setCustomColumns] = useState(initialCustomColumns);
  const [customRows, setCustomRows] = useState<CustomRow[]>(initialCustomRows);
  const [manualText, setManualText] = useState(
    "Use the Study coding manual fields. Missing values should be coded as -999 unless the field is not applicable."
  );
  const [running, setRunning] = useState(false);
  const [runMessage, setRunMessage] = useState("");
  const itemStorageKey = `aimeta-extraction-items-${projectId}`;
  const customStorageKey = `aimeta-extraction-custom-${projectId}`;

  useEffect(() => {
    const cachedItems = window.localStorage.getItem(itemStorageKey);
    const cachedCustom = window.localStorage.getItem(customStorageKey);

    if (cachedItems && initialItems.length === 0) {
      try {
        const parsedItems = JSON.parse(cachedItems) as ExtractionItem[];
        if (parsedItems.length > 0) setItems(parsedItems);
      } catch {
        window.localStorage.removeItem(itemStorageKey);
      }
    }

    if (cachedCustom && initialCustomRows.length === 0) {
      try {
        const parsedCustom = JSON.parse(cachedCustom) as {
          columns: string[];
          rows: CustomRow[];
          manualText: string;
        };
        setCustomColumns(parsedCustom.columns);
        setCustomRows(parsedCustom.rows);
        setManualText(parsedCustom.manualText);
      } catch {
        window.localStorage.removeItem(customStorageKey);
      }
    }
  }, [customStorageKey, initialCustomRows.length, initialItems.length, itemStorageKey]);

  useEffect(() => {
    if (items.length > 0) {
      window.localStorage.setItem(itemStorageKey, JSON.stringify(items));
    }
    if (customColumns.length > 0 || customRows.length > 0) {
      window.localStorage.setItem(
        customStorageKey,
        JSON.stringify({ columns: customColumns, rows: customRows, manualText })
      );
    }
  }, [customColumns, customRows, customStorageKey, itemStorageKey, items, manualText]);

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

  function updateItem(id: string, updater: (item: ExtractionItem) => ExtractionItem) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const next = updater(item);
        void fetch("/api/extraction/results", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next)
        });
        return next;
      })
    );
  }

  async function runExtraction() {
    if (template !== "Custom Template") {
      setItems(initialItems);
      setRunMessage("Generic mock extraction refreshed.");
      return;
    }

    setRunning(true);
    setRunMessage("Running custom mock extraction...");
    const response = await fetch("/api/mock/extraction", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, documentId })
    });
    const payload = await response.json();
    setRunning(false);

    if (!response.ok) {
      setRunMessage(payload.error ?? "Could not run extraction.");
      return;
    }

    setCustomColumns(payload.columns);
    setCustomRows(payload.rows);
    setRunMessage(payload.warning ?? "Custom extraction completed and saved to Supabase.");
  }

  return (
    <div className="space-y-5">
      <ResearchIntegrityBanner>
        Extraction values are AI-generated suggestions with supporting evidence. Please verify before export.
      </ResearchIntegrityBanner>
      <Card>
        <CardContent className="grid gap-4 pt-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div className="space-y-2">
            <label htmlFor="extraction-document" className="text-sm font-medium text-slate-700">
              Selected document
            </label>
            <Select id="extraction-document" value={documentId} onChange={(event) => setDocumentId(event.target.value)}>
              {documents.map((document) => (
                <option key={document.id} value={document.id}>
                  {document.fileName}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <label htmlFor="template" className="text-sm font-medium text-slate-700">
              Extraction template
            </label>
            <Select id="template" value={template} onChange={(event) => setTemplate(event.target.value)}>
              <option>JBI Extraction Template</option>
              <option>Generic Systematic Review Template</option>
              <option>Custom Template</option>
            </Select>
          </div>
          <Button type="button" disabled={!documentId || running} onClick={runExtraction}>
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            {running ? "Running..." : "Run AI Extraction"}
          </Button>
        </CardContent>
      </Card>
      <p className="rounded-md bg-slate-50 px-4 py-3 text-sm text-muted-foreground">
        This action uses additional review credits. Cached PDF parsing, OCR, and embeddings are reused when available.
      </p>
      {runMessage ? <p className="rounded-md bg-secondary px-4 py-3 text-sm text-primary">{runMessage}</p> : null}

      {template === "Custom Template" ? (
        <CustomExtractionView
          projectId={projectId}
          manualText={manualText}
          onManualTextChange={setManualText}
          columns={customColumns}
          setColumns={setCustomColumns}
          rows={customRows}
          setRows={setCustomRows}
        />
      ) : (
        <DefaultExtractionTable items={items} updateItem={updateItem} counts={counts} />
      )}
    </div>
  );
}

function DefaultExtractionTable({
  items,
  updateItem,
  counts
}: {
  items: ExtractionItem[];
  updateItem: (id: string, updater: (item: ExtractionItem) => ExtractionItem) => void;
  counts: Record<VerificationStatus, number>;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_220px]">
      <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-white">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold text-slate-950">Data extraction table</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit extracted values and record reviewer notes as needed.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] text-left text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3 font-semibold">Field</th>
                <th className="px-3 py-3 font-semibold">Extracted Value</th>
                <th className="px-3 py-3 font-semibold">Supporting Evidence</th>
                <th className="px-3 py-3 font-semibold">Page / Section</th>
                <th className="px-3 py-3 font-semibold">Confidence</th>
                <th className="px-3 py-3 font-semibold">Human Verification</th>
                <th className="px-3 py-3 font-semibold">Reviewer Notes</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No extraction results yet. Choose Custom Template for the Article 1 full mock flow.
                  </td>
                </tr>
              ) : null}
              {items.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="w-40 px-3 py-4 font-semibold text-slate-950">{item.fieldName}</td>
                  <td className="px-3 py-4">
                    <Textarea
                      aria-label={`Extracted value for ${item.fieldName}`}
                      value={item.extractedValue}
                      onChange={(event) =>
                        updateItem(item.id, (current) => ({
                          ...current,
                          extractedValue: event.target.value,
                          verificationStatus: "edited"
                        }))
                      }
                      className="min-h-20 w-64"
                    />
                  </td>
                  <td className="w-72 px-3 py-4 text-muted-foreground">{item.supportingEvidence}</td>
                  <td className="px-3 py-4 text-muted-foreground">{item.pageOrSection}</td>
                  <td className="px-3 py-4 font-medium text-slate-700">
                    {item.confidence ? `${Math.round(item.confidence * 100)}%` : "Not shown"}
                  </td>
                  <td className="px-3 py-4">
                    <VerificationBadge value={item.verificationStatus} />
                  </td>
                  <td className="px-3 py-4">
                    <Textarea
                      aria-label={`Reviewer notes for ${item.fieldName}`}
                      value={item.reviewerNotes ?? ""}
                      onChange={(event) =>
                        updateItem(item.id, (current) => ({
                          ...current,
                          reviewerNotes: event.target.value,
                          verificationStatus: "edited"
                        }))
                      }
                      className="min-h-20 w-56"
                      placeholder="Add note"
                    />
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-col gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          updateItem(item.id, (current) => ({
                            ...current,
                            verificationStatus: "accepted"
                          }))
                        }
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Accept
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateItem(item.id, (current) => ({
                            ...current,
                            verificationStatus: "rejected"
                          }))
                        }
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        Reject
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          updateItem(item.id, (current) => ({
                            ...current,
                            verificationStatus: "flagged_for_review"
                          }))
                        }
                      >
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

      <Card className="h-fit">
        <CardContent className="space-y-3 pt-5">
          <h2 className="text-base font-semibold text-slate-950">Verification</h2>
          {Object.entries(counts).map(([status, value]) => (
            <div key={status} className="flex items-center justify-between text-sm">
              <span className="capitalize text-muted-foreground">{status}</span>
              <span className="font-semibold">{value}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function CustomExtractionView({
  projectId,
  manualText,
  onManualTextChange,
  columns,
  setColumns,
  rows,
  setRows
}: {
  projectId: string;
  manualText: string;
  onManualTextChange: (value: string) => void;
  columns: string[];
  setColumns: (columns: string[]) => void;
  rows: CustomRow[];
  setRows: (rows: CustomRow[]) => void;
}) {
  const [newColumn, setNewColumn] = useState("");
  const [templateName, setTemplateName] = useState("Article 1 Custom Coding Manual Template");
  const [savedTemplates, setSavedTemplates] = useState<SavedTemplate[]>([]);
  const [templateMessage, setTemplateMessage] = useState("");

  async function loadTemplates() {
    const response = await fetch(`/api/extraction/templates?projectId=${projectId}`);
    const payload = await response.json();

    if (!response.ok) {
      setTemplateMessage(payload.error ?? "Could not load saved templates.");
      return;
    }

    setSavedTemplates(payload.templates ?? []);
  }

  useEffect(() => {
    void loadTemplates();
  }, []);

  async function saveTemplate() {
    setTemplateMessage("");
    const response = await fetch("/api/extraction/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId,
        name: templateName,
        manualText,
        columns
      })
    });
    const payload = await response.json();

    if (!response.ok) {
      setTemplateMessage(payload.error ?? "Could not save template.");
      return;
    }

    setTemplateMessage("Custom template saved to Supabase.");
    await loadTemplates();
  }

  async function deleteTemplate(templateId: string) {
    if (!confirm("Delete this saved extraction template?")) {
      return;
    }

    const response = await fetch(`/api/extraction/templates?templateId=${templateId}`, { method: "DELETE" });
    const payload = await response.json();

    if (!response.ok) {
      setTemplateMessage(payload.error ?? "Could not delete template.");
      return;
    }

    setTemplateMessage("Template deleted.");
    await loadTemplates();
  }

  function applyTemplate(template: SavedTemplate) {
    const fields = [...(template.extraction_fields ?? [])].sort((a, b) => a.column_order - b.column_order);
    setTemplateName(template.name);
    onManualTextChange(template.coding_manual_text ?? "");
    setColumns(fields.map((field) => field.field_name));
    setTemplateMessage("Saved template loaded into the builder.");
  }

  function updateCell(rowIndex: number, column: string, value: string) {
    setRows(
      rows.map((row, index) =>
        index === rowIndex
          ? {
              ...row,
              [column]: value
            }
          : row
      )
    );
  }

  function removeColumn(columnToRemove: string) {
    setColumns(columns.filter((column) => column !== columnToRemove));
    setRows(
      rows.map((row) => {
        const next = { ...row };
        delete next[columnToRemove];
        return next;
      })
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardContent className="space-y-4 pt-5">
            <h2 className="text-base font-semibold text-slate-950">Custom coding manual</h2>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="template-name">
                Template name
              </label>
              <Input
                id="template-name"
                value={templateName}
                onChange={(event) => setTemplateName(event.target.value)}
              />
            </div>
            <Textarea
              value={manualText}
              onChange={(event) => onManualTextChange(event.target.value)}
              className="min-h-36"
              aria-label="Custom coding manual"
            />
            <p className="text-sm text-muted-foreground">
              The mock builder uses your Study coding manual structure and creates the 41-column Article 1 extraction
              spreadsheet.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={saveTemplate}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Template
              </Button>
            </div>
            {templateMessage ? <p className="rounded-md bg-secondary px-3 py-2 text-sm text-primary">{templateMessage}</p> : null}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 pt-5">
            <h2 className="text-base font-semibold text-slate-950">Column builder</h2>
            <div className="flex gap-2">
              <Textarea
                value={newColumn}
                onChange={(event) => setNewColumn(event.target.value)}
                className="min-h-10"
                placeholder="Add column name"
                aria-label="New extraction column"
              />
              <Button
                type="button"
                onClick={() => {
                  const trimmed = newColumn.trim();
                  if (!trimmed) return;
                  setColumns([...columns, trimmed]);
                  setNewColumn("");
                }}
              >
                Add
              </Button>
            </div>
            <div className="max-h-64 space-y-2 overflow-auto pr-1">
              {columns.map((column, index) => (
                <div key={`${column}-${index}`} className="rounded-md border border-border px-3 py-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{column}</p>
                      <p className="mt-1 text-muted-foreground">
                        {codingManualFieldDescriptions.find((field) => field.column === column)?.description ??
                          "Custom user-defined column."}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove ${column}`}
                      onClick={() => removeColumn(column)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-3 pt-5">
          <h2 className="text-base font-semibold text-slate-950">Saved custom templates</h2>
          {savedTemplates.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved custom templates yet.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {savedTemplates.map((template) => (
                <div key={template.id} className="rounded-md border border-border p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-950">{template.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {template.extraction_fields?.length ?? 0} columns
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={() => applyTemplate(template)}>
                        Load
                      </Button>
                      <Button type="button" size="sm" variant="destructive" onClick={() => deleteTemplate(template.id)}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="overflow-hidden rounded-lg border border-border bg-white">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Custom data extraction spreadsheet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              This table mirrors the mock extraction spreadsheet and can be exported as XLSX.
            </p>
          </div>
          <a
            href={`/api/export/extraction?projectId=${projectId}`}
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-white px-4 text-sm font-medium hover:bg-muted"
          >
            Export Extraction XLSX
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[2200px] text-left text-xs">
            <thead className="bg-muted uppercase tracking-wide text-muted-foreground">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-3 py-3 font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Run AI Extraction to populate Article 1 custom extraction rows.
                  </td>
                </tr>
              ) : null}
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="align-top">
                  {columns.map((column) => (
                    <td key={column} className="px-3 py-3">
                      <Textarea
                        value={row[column] == null ? "" : String(row[column])}
                        onChange={(event) => updateCell(rowIndex, column, event.target.value)}
                        className="min-h-16 w-44 text-xs"
                        aria-label={`${column} row ${rowIndex + 1}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
