import { NextResponse, type NextRequest } from "next/server";
import { buildArticle1StudyTypeDetection } from "@/lib/article1-fixtures";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!body.projectId || !body.documentId) {
    return NextResponse.json({ error: "Missing projectId or documentId" }, { status: 400 });
  }

  const result = buildArticle1StudyTypeDetection(body.projectId, body.documentId);
  const { data, error } = await supabase
    .from("study_type_detections")
    .upsert(
      {
        user_id: user.id,
        project_id: body.projectId,
        document_id: body.documentId,
        detected_study_type: result.detectedStudyType,
        confidence_level: result.confidenceLevel,
        supporting_evidence: result.supportingEvidence,
        page_or_section: result.pageOrSection,
        recommended_tool: result.recommendedTool,
        alternative_possibility: result.alternativePossibility ?? null,
        user_confirmed_study_type: result.userConfirmedStudyType ?? null,
        user_selected_tool: result.userSelectedTool ?? null,
        verification_status: result.verificationStatus,
        reviewer_notes: result.reviewerNotes ?? null
      },
      { onConflict: "document_id" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ result, warning: error?.message ?? "Could not save study type detection." });
  }

  await supabase.from("credit_events").insert({
    user_id: user.id,
    project_id: body.projectId,
    document_id: body.documentId,
    workflow_stage: "study_type_detection",
    credits_used: 1,
    notes: "Study type detection mock run"
  });

  return NextResponse.json({
    result: {
      id: data.id,
      projectId: data.project_id,
      documentId: data.document_id,
      detectedStudyType: data.detected_study_type,
      confidenceLevel: data.confidence_level,
      supportingEvidence: data.supporting_evidence,
      pageOrSection: data.page_or_section,
      recommendedTool: data.recommended_tool,
      alternativePossibility: data.alternative_possibility ?? undefined,
      userConfirmedStudyType: data.user_confirmed_study_type ?? undefined,
      userSelectedTool: data.user_selected_tool ?? undefined,
      verificationStatus: data.verification_status,
      reviewerNotes: data.reviewer_notes ?? undefined
    }
  });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Missing detection id" }, { status: 400 });
  }

  const { error } = await supabase
    .from("study_type_detections")
    .update({
      user_confirmed_study_type: body.userConfirmedStudyType ?? null,
      user_selected_tool: body.userSelectedTool ?? null,
      verification_status: body.verificationStatus,
      reviewer_notes: body.reviewerNotes ?? null
    })
    .eq("id", body.id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
