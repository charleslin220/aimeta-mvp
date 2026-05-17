import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
    return NextResponse.json({ error: "Missing appraisal result id" }, { status: 400 });
  }

  const { error } = await supabase
    .from("appraisal_results")
    .update({
      human_final_decision: body.humanFinalDecision ?? null,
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
