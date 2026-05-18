import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { HumanVerificationQueue, type VerificationQueueItem } from "@/components/human-verification-queue";
import { PageHeader } from "@/components/page-header";
import { ProjectAccessError } from "@/components/project-access-error";
import { SupabaseRequired } from "@/components/supabase-required";
import { buildArticle1AppraisalItems, buildArticle1StudyTypeDetection } from "@/lib/article1-fixtures";
import { mockExtractionItems } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOwnedProject } from "@/lib/supabase/project-access";
import { mapDocument } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import type { VerificationStatus } from "@/types";

export const dynamic = "force-dynamic";

const verifiedStatuses: VerificationStatus[] = ["accepted", "edited", "rejected"];

export default async function ReviewQueuePage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  if (!isSupabaseConfigured) {
    return <SupabaseRequired />;
  }

  const { projectId } = await params;
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const project = await getOwnedProject(supabase, projectId);

  if (!project) {
    return (
      <AppShell userEmail={user.email}>
        <ProjectAccessError />
      </AppShell>
    );
  }

  const { data: documentRows } = await supabase
    .from("review_documents")
    .select("*")
    .eq("project_id", projectId)
    .order("uploaded_at", { ascending: false });

  const documents = (documentRows ?? []).map(mapDocument);
  const firstDocument = documents[0];
  const documentName = firstDocument?.fileName ?? "Article 1";
  const documentId = firstDocument?.id ?? "article-1";

  const { data: studyRows } = await supabase.from("study_type_detections").select("*").eq("project_id", projectId);
  const { data: latestAppraisalRun } = await supabase
    .from("appraisal_runs")
    .select("id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data: appraisalRows } = latestAppraisalRun
    ? await supabase.from("appraisal_results").select("*").eq("run_id", latestAppraisalRun.id).order("question_id")
    : { data: [] };
  const { data: latestExtractionRun } = await supabase
    .from("extraction_runs")
    .select("id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data: extractionRows } = latestExtractionRun
    ? await supabase.from("extraction_results").select("*").eq("run_id", latestExtractionRun.id).limit(40)
    : { data: [] };

  const studyItems: VerificationQueueItem[] =
    studyRows && studyRows.length > 0
      ? studyRows.map((row) => ({
          id: `study-${row.id}`,
          entityId: row.id,
          entityType: "study_type",
          documentName,
          workflowStage: "Study Type Detection",
          label: "Detected study type",
          aiOutput: row.detected_study_type,
          humanOutput: row.user_confirmed_study_type ?? undefined,
          rationale: "Rule-based metadata and document-structure signal.",
          supportingQuote: row.supporting_evidence,
          pageOrSection: row.page_or_section,
          confidence: row.confidence_level,
          verificationStatus: row.verification_status,
          reviewerNotes: row.reviewer_notes ?? undefined
        }))
      : firstDocument
        ? [
            (() => {
              const item = buildArticle1StudyTypeDetection(projectId, documentId);
              return {
                id: `study-${item.id}`,
                entityId: item.id,
                entityType: "study_type" as const,
                documentName,
                workflowStage: "Study Type Detection",
                label: "Detected study type",
                aiOutput: item.detectedStudyType,
                humanOutput: item.userConfirmedStudyType,
                rationale: "Rule-based metadata and document-structure signal.",
                supportingQuote: item.supportingEvidence,
                pageOrSection: item.pageOrSection,
                confidence: item.confidenceLevel,
                verificationStatus: item.verificationStatus,
                reviewerNotes: item.reviewerNotes
              };
            })()
          ]
        : [];

  const appraisalItems: VerificationQueueItem[] =
    appraisalRows && appraisalRows.length > 0
      ? appraisalRows.map((row) => ({
          id: `appraisal-${row.id}`,
          entityId: row.id,
          entityType: "appraisal",
          documentName,
          workflowStage: "Critical Appraisal",
          label: row.question_id,
          aiOutput: row.ai_decision,
          humanOutput: row.human_final_decision ?? undefined,
          rationale: row.ai_reasoning ?? undefined,
          supportingQuote: row.supporting_quote ?? undefined,
          pageOrSection: row.page_or_section ?? undefined,
          verificationStatus: row.verification_status,
          reviewerNotes: row.reviewer_notes ?? undefined
        }))
      : firstDocument
        ? buildArticle1AppraisalItems(projectId, documentId).map((item) => ({
            id: `appraisal-${item.id}`,
            entityId: item.id,
            entityType: "appraisal" as const,
            documentName,
            workflowStage: "Critical Appraisal",
            label: item.questionId,
            aiOutput: item.aiDecision,
            humanOutput: item.humanFinalDecision,
            rationale: item.aiReasoning,
            supportingQuote: item.supportingQuote,
            pageOrSection: item.pageOrSection,
            confidence: item.confidence,
            verificationStatus: item.verificationStatus,
            reviewerNotes: item.reviewerNotes
          }))
        : [];

  const extractionItems: VerificationQueueItem[] =
    extractionRows && extractionRows.length > 0
      ? extractionRows.map((row) => ({
          id: `extraction-${row.id}`,
          entityId: row.id,
          entityType: "extraction",
          documentName,
          workflowStage: "Data Extraction",
          label: row.field_name,
          aiOutput: row.extracted_value ?? "",
          humanOutput: row.extracted_value ?? undefined,
          rationale: "Extracted from Article 1 mock data using the selected template.",
          supportingQuote: row.supporting_evidence ?? undefined,
          pageOrSection: row.page_or_section ?? undefined,
          confidence: row.confidence ?? undefined,
          verificationStatus: row.verification_status,
          reviewerNotes: row.reviewer_notes ?? undefined
        }))
      : firstDocument
        ? mockExtractionItems.map((item) => ({
            id: `extraction-${item.id}`,
            entityId: item.id,
            entityType: "extraction" as const,
            documentName,
            workflowStage: "Data Extraction",
            label: item.fieldName,
            aiOutput: item.extractedValue,
            humanOutput: item.extractedValue,
            rationale: "Extracted from built-in mock systematic review template.",
            supportingQuote: item.supportingEvidence,
            pageOrSection: item.pageOrSection,
            confidence: item.confidence,
            verificationStatus: item.verificationStatus,
            reviewerNotes: item.reviewerNotes
          }))
        : [];

  const allItems = [...studyItems, ...appraisalItems, ...extractionItems].sort((a, b) => {
    const aVerified = verifiedStatuses.includes(a.verificationStatus);
    const bVerified = verifiedStatuses.includes(b.verificationStatus);
    return Number(aVerified) - Number(bVerified);
  });

  return (
    <AppShell userEmail={user.email} projectId={projectId}>
      <div className="space-y-6">
        <PageHeader
          title="Needs Human Verification"
          description="Central queue for AI-generated study type, appraisal, and extraction outputs before final use."
        />
        <HumanVerificationQueue initialItems={allItems} reviewerEmail={user.email} />
      </div>
    </AppShell>
  );
}
