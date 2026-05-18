import { NextResponse, type NextRequest } from "next/server";
import {
  article1ExtractionColumns,
  article1ExtractionRows,
  codingManualFieldDescriptions
} from "@/lib/article1-fixtures";
import { createClient } from "@/lib/supabase/server";

const codingManualText =
  "Custom coding manual fields for Article 1. Missing values use -999 unless not applicable. Effect size rows are coded separately by ES_ID.";

export async function POST(request: NextRequest) {
  const { projectId, documentId } = await request.json();
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!projectId || !documentId) {
    return NextResponse.json({ error: "Missing projectId or documentId" }, { status: 400 });
  }

  const mockPayload = {
    templateId: null,
    runId: null,
    columns: article1ExtractionColumns,
    rows: article1ExtractionRows,
    fields: codingManualFieldDescriptions
  };

  const { data: template, error: templateError } = await supabase
    .from("extraction_templates")
    .insert({
      user_id: user.id,
      project_id: projectId,
      name: "Article 1 Custom Coding Manual Template",
      source_type: "custom",
      coding_manual_text: codingManualText
    })
    .select("id")
    .single();

  if (templateError || !template) {
    return NextResponse.json({
      ...mockPayload,
      warning:
        templateError?.message ??
        "Could not save the extraction template to Supabase. Returned Article 1 mock extraction results for the demo."
    });
  }

  const fields = codingManualFieldDescriptions.map((field, index) => ({
    user_id: user.id,
    project_id: projectId,
    template_id: template.id,
    column_order: index + 1,
    field_name: field.column,
    field_type:
      field.column.includes("N") ||
      field.column.includes("Age") ||
      field.column.includes("ES") ||
      field.column.includes("Percent") ||
      field.column.includes("Fisher") ||
      field.column.includes("Pears")
        ? "number"
        : "text",
    description: field.description,
    missing_value: "-999"
  }));

  const { error: fieldsError } = await supabase.from("extraction_fields").insert(fields);

  if (fieldsError) {
    return NextResponse.json({
      ...mockPayload,
      templateId: template.id,
      warning: `${fieldsError.message}. Returned Article 1 mock extraction results for the demo.`
    });
  }

  const { data: run, error: runError } = await supabase
    .from("extraction_runs")
    .insert({
      user_id: user.id,
      project_id: projectId,
      document_id: documentId,
      template_id: template.id
    })
    .select("id")
    .single();

  if (runError || !run) {
    return NextResponse.json({
      ...mockPayload,
      templateId: template.id,
      warning:
        runError?.message ??
        "Could not save the extraction run to Supabase. Returned Article 1 mock extraction results for the demo."
    });
  }

  const resultRows = article1ExtractionRows.flatMap((row, rowIndex) =>
    article1ExtractionColumns.map((column) => ({
      user_id: user.id,
      project_id: projectId,
      document_id: documentId,
      run_id: run.id,
      row_index: rowIndex + 1,
      field_name: column,
      extracted_value: row[column] == null ? null : String(row[column]),
      supporting_evidence:
        column === "N"
          ? "The final sample consisted of 664 contemporary musicians."
          : column === "Pears_r"
            ? "Correlation table reports Pearson associations between flow and trait anxiety."
            : column === "Reference"
              ? "Article citation and title page identify Rakei et al. (2022)."
              : null,
      page_or_section:
        column === "N" ? "Participants, p. 6" : column === "Pears_r" ? "Results table, p. 10" : null,
      confidence: column === "Pears_r" || column === "N" ? 0.86 : 0.72,
      verification_status: "needs_verification" as const
    }))
  );

  const { error: resultsError } = await supabase.from("extraction_results").insert(resultRows);

  if (resultsError) {
    return NextResponse.json({
      ...mockPayload,
      templateId: template.id,
      runId: run.id,
      warning: `${resultsError.message}. Returned Article 1 mock extraction results for the demo.`
    });
  }

  await supabase.from("credit_events").insert({
    user_id: user.id,
    project_id: projectId,
    document_id: documentId,
    workflow_stage: "data_extraction",
    credits_used: 10,
    notes: "Custom data extraction mock run"
  });

  return NextResponse.json({
    templateId: template.id,
    runId: run.id,
    columns: article1ExtractionColumns,
    rows: article1ExtractionRows,
    fields: codingManualFieldDescriptions
  });
}
