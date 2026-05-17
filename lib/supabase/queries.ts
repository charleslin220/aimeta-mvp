import type { Project, ReviewDocument } from "@/types";
import type { Database } from "@/lib/supabase/database.types";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"] & {
  review_documents?: { count: number }[];
};

type DocumentRow = Database["public"]["Tables"]["review_documents"]["Row"];

export function mapProject(row: ProjectRow): Project {
  const documentCount = row.review_documents?.[0]?.count ?? 0;

  return {
    id: row.id,
    title: row.title,
    reviewType: row.review_type,
    topic: row.topic,
    description: row.description ?? undefined,
    primaryAppraisalTool: row.primary_appraisal_tool,
    documentCount,
    appraisalProgress: row.appraisal_progress,
    extractionProgress: row.extraction_progress,
    updatedAt: new Date(row.updated_at).toLocaleDateString()
  };
}

export function mapDocument(row: DocumentRow): ReviewDocument {
  return {
    id: row.id,
    projectId: row.project_id,
    fileName: row.file_name,
    storagePath: row.storage_path,
    documentType: row.document_type,
    status: row.status,
    uploadedAt: new Date(row.uploaded_at).toLocaleString(),
    parsedTextStatus: row.parsed_text_status
  };
}
