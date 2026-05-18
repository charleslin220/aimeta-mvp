import { NextResponse, type NextRequest } from "next/server";
import {
  article1AppraisalExportRow,
  buildArticle1AppraisalItems,
  caspCrossSectionalTool
} from "@/lib/article1-fixtures";
import { createClient } from "@/lib/supabase/server";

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

  const items = buildArticle1AppraisalItems(projectId, documentId);
  const { data: run, error: runError } = await supabase
    .from("appraisal_runs")
    .insert({
      user_id: user.id,
      project_id: projectId,
      document_id: documentId,
      base_tool: caspCrossSectionalTool.label,
      checklist_source: caspCrossSectionalTool.sourceDoc,
      custom_rules_snapshot: caspCrossSectionalTool.customRules
    })
    .select("id")
    .single();

  if (runError || !run) {
    return NextResponse.json({
      runId: null,
      tool: caspCrossSectionalTool,
      items,
      warning:
        runError?.message ??
        "Could not save the appraisal run to Supabase. Returned Article 1 mock appraisal results for the demo."
    });
  }

  const rows = items.map((item) => ({
    user_id: user.id,
    project_id: projectId,
    document_id: documentId,
    run_id: run.id,
    question_id: item.questionId,
    question_text: item.questionText,
    ai_decision: item.aiDecision,
    compact_value: article1AppraisalExportRow[item.questionId as keyof typeof article1AppraisalExportRow] as number,
    ai_reasoning: item.aiReasoning,
    supporting_quote: item.supportingQuote,
    page_or_section: item.pageOrSection,
    verification_status: item.verificationStatus
  }));

  const { data: savedRows, error: resultsError } = await supabase.from("appraisal_results").insert(rows).select("*");

  if (resultsError) {
    return NextResponse.json({
      runId: run.id,
      tool: caspCrossSectionalTool,
      items,
      warning: `${resultsError.message}. Returned Article 1 mock appraisal results for the demo.`
    });
  }

  const savedItems = (savedRows ?? []).map((result) => ({
    id: result.id,
    projectId: result.project_id,
    documentId: result.document_id,
    questionId: result.question_id,
    questionText: result.question_text,
    aiDecision: result.ai_decision,
    aiReasoning: result.ai_reasoning ?? "",
    supportingQuote: result.supporting_quote ?? "",
    pageOrSection: result.page_or_section ?? "",
    confidence: items.find((item) => item.questionId === result.question_id)?.confidence,
    humanFinalDecision: result.human_final_decision ?? undefined,
    verificationStatus: result.verification_status,
    reviewerNotes: result.reviewer_notes ?? undefined
  }));

  await supabase.from("credit_events").insert({
    user_id: user.id,
    project_id: projectId,
    document_id: documentId,
    workflow_stage: "critical_appraisal",
    credits_used: 5,
    notes: "CASP cross-sectional appraisal mock run"
  });

  return NextResponse.json({
    runId: run.id,
    tool: caspCrossSectionalTool,
    items: savedItems
  });
}
