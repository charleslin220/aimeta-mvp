import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get("projectId");
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!projectId) {
    return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
  }

  const { data: templates, error } = await supabase
    .from("extraction_templates")
    .select("id, name, coding_manual_text, extraction_fields(id, column_order, field_name, description, missing_value)")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ templates: templates ?? [] });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!body.projectId || !body.name || !Array.isArray(body.columns)) {
    return NextResponse.json({ error: "Missing projectId, name, or columns" }, { status: 400 });
  }

  const { data: template, error: templateError } = await supabase
    .from("extraction_templates")
    .insert({
      user_id: user.id,
      project_id: body.projectId,
      name: body.name,
      source_type: "custom",
      coding_manual_text: body.manualText ?? null
    })
    .select("id, name, coding_manual_text")
    .single();

  if (templateError || !template) {
    return NextResponse.json({ error: templateError?.message ?? "Could not save template" }, { status: 500 });
  }

  const fieldRows = body.columns.map((column: string, index: number) => ({
    user_id: user.id,
    project_id: body.projectId,
    template_id: template.id,
    column_order: index + 1,
    field_name: column,
    field_type: "text",
    description: "User-defined extraction column.",
    missing_value: "-999"
  }));

  const { error: fieldsError } = await supabase.from("extraction_fields").insert(fieldRows);

  if (fieldsError) {
    return NextResponse.json({ error: fieldsError.message }, { status: 500 });
  }

  return NextResponse.json({ template });
}

export async function DELETE(request: NextRequest) {
  const templateId = request.nextUrl.searchParams.get("templateId");
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!templateId) {
    return NextResponse.json({ error: "Missing templateId" }, { status: 400 });
  }

  const { error } = await supabase
    .from("extraction_templates")
    .delete()
    .eq("id", templateId)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
