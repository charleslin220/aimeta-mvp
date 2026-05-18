import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AppraisalWorkspace } from "@/components/appraisal-workspace";
import { PageHeader } from "@/components/page-header";
import { ProjectAccessError } from "@/components/project-access-error";
import { SupabaseRequired } from "@/components/supabase-required";
import type { AppraisalItem } from "@/types";
import type {
  ConfidenceLevel,
  RecommendedAppraisalTool,
  StudyDesignType,
  StudyTypeDetectionResult
} from "@/types";
import { buildArticle1StudyTypeDetection } from "@/lib/article1-fixtures";
import { mockDecisionRules, mockStudyTypeDetections } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getOwnedProject } from "@/lib/supabase/project-access";
import { mapDocument } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type StudyTypeRow = {
  id: string;
  project_id: string;
  document_id: string;
  detected_study_type: string;
  confidence_level: string;
  supporting_evidence: string;
  page_or_section: string;
  recommended_tool: string;
  alternative_possibility: string | null;
  user_confirmed_study_type: string | null;
  user_selected_tool: string | null;
  verification_status:
    | "pending"
    | "needs_verification"
    | "accepted"
    | "edited"
    | "rejected"
    | "flagged_for_review"
    | "requires_attention";
  reviewer_notes: string | null;
};

function mapStudyTypeDetection(result: StudyTypeRow): StudyTypeDetectionResult {
  return {
    id: result.id,
    projectId: result.project_id,
    documentId: result.document_id,
    detectedStudyType: result.detected_study_type as StudyDesignType,
    confidenceLevel: result.confidence_level as ConfidenceLevel,
    supportingEvidence: result.supporting_evidence,
    pageOrSection: result.page_or_section,
    recommendedTool: result.recommended_tool as RecommendedAppraisalTool,
    alternativePossibility: result.alternative_possibility as StudyDesignType | undefined,
    userConfirmedStudyType: result.user_confirmed_study_type as StudyDesignType | undefined,
    userSelectedTool: result.user_selected_tool as RecommendedAppraisalTool | undefined,
    verificationStatus: result.verification_status,
    reviewerNotes: result.reviewer_notes ?? undefined
  };
}

export default async function AppraisalPage({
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

  const { data: documentRows, error } = await supabase
    .from("review_documents")
    .select("*")
    .eq("project_id", projectId)
    .order("uploaded_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const documents = (documentRows ?? []).map(mapDocument);
  const { data: savedStudyTypeResults } = await supabase
    .from("study_type_detections")
    .select("*")
    .eq("project_id", projectId);
  const { data: latestRun } = await supabase
    .from("appraisal_runs")
    .select("id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: savedResults } = latestRun
    ? await supabase.from("appraisal_results").select("*").eq("run_id", latestRun.id).order("question_id")
    : { data: [] };

  const items: AppraisalItem[] = (savedResults ?? []).map((result) => ({
    id: result.id,
    projectId: result.project_id,
    documentId: result.document_id,
    questionId: result.question_id,
    questionText: result.question_text,
    aiDecision: result.ai_decision,
    aiReasoning: result.ai_reasoning ?? "",
    supportingQuote: result.supporting_quote ?? "",
    pageOrSection: result.page_or_section ?? "",
    humanFinalDecision: result.human_final_decision ?? undefined,
    verificationStatus: result.verification_status,
    reviewerNotes: result.reviewer_notes ?? undefined
  }));
  const rules = projectId === "demo-project" ? mockDecisionRules : [];
  const studyTypeResults =
    projectId === "demo-project"
      ? mockStudyTypeDetections
      : savedStudyTypeResults && savedStudyTypeResults.length > 0
        ? savedStudyTypeResults.map(mapStudyTypeDetection)
        : documents.map((document) => buildArticle1StudyTypeDetection(projectId, document.id));

  return (
    <AppShell userEmail={user.email} projectId={projectId}>
      <div className="space-y-6">
        <PageHeader
          title="Critical Appraisal"
          description="Review AI-generated suggestions with supporting quotes, conservative judgement, and human final decisions."
        />
        <AppraisalWorkspace
          projectId={projectId}
          documents={documents}
          initialItems={items}
          rules={rules}
          studyTypeResults={studyTypeResults}
        />
      </div>
    </AppShell>
  );
}
