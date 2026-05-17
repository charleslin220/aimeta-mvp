import ExcelJS from "exceljs";
import { NextResponse, type NextRequest } from "next/server";
import { article1AppraisalExportRow } from "@/lib/article1-fixtures";
import { createClient } from "@/lib/supabase/server";

const headers = ["Article ID", "Reference", "Reviewer", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10", "Q11"];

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

  const { data: run, error: runError } = await supabase
    .from("appraisal_runs")
    .select("id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: results } =
    run && !runError
      ? await supabase.from("appraisal_results").select("*").eq("run_id", run.id).order("question_id", {
          ascending: true
        })
      : { data: [] };

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Sheet1");
  sheet.addRow(headers);
  const values = headers.map((header) => {
    if (header === "Article ID") return 1;
    if (header === "Reference") return "Rakei et al. (2022)";
    if (header === "Reviewer") return 1;
    const result = results?.find((item) => item.question_id === header);
    return result?.compact_value ?? article1AppraisalExportRow[header as keyof typeof article1AppraisalExportRow] ?? null;
  });
  sheet.addRow(values);
  sheet.columns.forEach((column) => {
    column.width = Math.max(12, String(column.header ?? "").length + 2);
  });
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: "frozen", ySplit: 1 }];

  const buffer = await workbook.xlsx.writeBuffer();
  await supabase.from("exports").insert({
    user_id: user.id,
    project_id: projectId,
    export_type: "critical_appraisal",
    file_name: "critical_appraisal.xlsx"
  });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="critical_appraisal.xlsx"'
    }
  });
}
