import { NextResponse, type NextRequest } from "next/server";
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

  if (!body.entityId || !body.entityType || !body.verificationStatus) {
    return NextResponse.json({ error: "Missing verification payload" }, { status: 400 });
  }

  if (body.entityType === "study_type") {
    await supabase
      .from("study_type_detections")
      .update({
        user_confirmed_study_type: body.humanOutput ?? null,
        verification_status: body.verificationStatus,
        reviewer_notes: body.reviewerNotes ?? null
      })
      .eq("id", body.entityId)
      .eq("user_id", user.id);
  }

  if (body.entityType === "appraisal") {
    await supabase
      .from("appraisal_results")
      .update({
        human_final_decision: body.humanOutput ?? null,
        verification_status: body.verificationStatus,
        reviewer_notes: body.reviewerNotes ?? null
      })
      .eq("id", body.entityId)
      .eq("user_id", user.id);
  }

  if (body.entityType === "extraction") {
    await supabase
      .from("extraction_results")
      .update({
        extracted_value: body.humanOutput ?? body.aiOutput ?? null,
        verification_status: body.verificationStatus,
        reviewer_notes: body.reviewerNotes ?? null
      })
      .eq("id", body.entityId)
      .eq("user_id", user.id);
  }

  await supabase.from("verification_audit_trail").insert({
    user_id: user.id,
    project_id: body.projectId ?? null,
    entity_type: body.entityType,
    entity_id: body.entityId,
    action: body.action,
    ai_original_output: body.aiOutput ?? null,
    human_output: body.humanOutput ?? null,
    reviewer_email: body.reviewerEmail ?? user.email ?? null
  });

  return NextResponse.json({ ok: true });
}
