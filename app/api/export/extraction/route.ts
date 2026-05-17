import ExcelJS from "exceljs";
import { NextResponse, type NextRequest } from "next/server";
import { article1ExtractionColumns, article1ExtractionRows } from "@/lib/article1-fixtures";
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

  const { data: run, error: runError } = await supabase
    .from("extraction_runs")
    .select("id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: results } =
    run && !runError
      ? await supabase.from("extraction_results").select("*").eq("run_id", run.id).order("row_index", {
          ascending: true
        })
      : { data: [] };

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Sheet1");
  sheet.addRow(article1ExtractionColumns);

  const rowIndexes = Array.from(new Set((results ?? []).map((item) => item.row_index))).sort((a, b) => a - b);
  if (rowIndexes.length > 0) {
    rowIndexes.forEach((rowIndex) => {
      const rowValues = article1ExtractionColumns.map((column) => {
        const result = results?.find((item) => item.row_index === rowIndex && item.field_name === column);
        const value = result?.extracted_value;
        if (value == null) return null;
        const numeric = Number(value);
        return Number.isFinite(numeric) && value.trim() !== "" ? numeric : value;
      });
      sheet.addRow(rowValues);
    });
  } else {
    article1ExtractionRows.forEach((row) => {
      sheet.addRow(article1ExtractionColumns.map((column) => row[column] ?? null));
    });
  }

  sheet.columns.forEach((column) => {
    const header = String(column.header ?? "");
    column.width = Math.min(Math.max(header.length + 2, 12), 32);
  });
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: "frozen", ySplit: 1 }];

  const buffer = await workbook.xlsx.writeBuffer();
  await supabase.from("exports").insert({
    user_id: user.id,
    project_id: projectId,
    export_type: "data_extraction",
    file_name: "custom_data_extraction.xlsx"
  });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="custom_data_extraction.xlsx"'
    }
  });
}
