export type ReviewType =
  | "systematic_review"
  | "meta_analysis"
  | "scoping_review"
  | "other";

export type AppraisalTool = "JBI" | "CASP" | "CUSTOM";

export type AIDecision = "Yes" | "No" | "Can't tell";

export type VerificationStatus =
  | "pending"
  | "needs_verification"
  | "accepted"
  | "edited"
  | "rejected"
  | "flagged_for_review"
  | "requires_attention";

export type DocumentStatus = "uploaded" | "parsed" | "failed" | "needs_ocr";

export type StudyDesignType =
  | "RCT"
  | "Quasi-experimental"
  | "Cross-sectional"
  | "Cohort"
  | "Case-control"
  | "Qualitative"
  | "Mixed-methods"
  | "Systematic Review"
  | "Diagnostic Study";

export type ConfidenceLevel = "High" | "Medium" | "Low";

export type RecommendedAppraisalTool =
  | "JBI RCT"
  | "JBI Cohort"
  | "JBI Cross-sectional"
  | "JBI Qualitative"
  | "CASP RCT"
  | "CASP Cohort"
  | "CASP Cross-sectional"
  | "CASP Qualitative"
  | "MMAT"
  | "Custom Tool";

export type Project = {
  id: string;
  title: string;
  reviewType: ReviewType;
  topic: string;
  description?: string;
  primaryAppraisalTool: AppraisalTool;
  documentCount: number;
  appraisalProgress: number;
  extractionProgress: number;
  updatedAt: string;
};

export type ReviewDocument = {
  id: string;
  projectId: string;
  fileName: string;
  storagePath?: string;
  documentType: "pdf";
  status: DocumentStatus;
  uploadedAt: string;
  parsedTextStatus: "not_started" | "completed" | "failed";
};

export type StudyTypeDetectionResult = {
  id: string;
  projectId: string;
  documentId: string;
  detectedStudyType: StudyDesignType;
  confidenceLevel: ConfidenceLevel;
  supportingEvidence: string;
  pageOrSection: string;
  recommendedTool: RecommendedAppraisalTool;
  alternativePossibility?: StudyDesignType;
  userConfirmedStudyType?: StudyDesignType;
  userSelectedTool?: RecommendedAppraisalTool;
  verificationStatus: VerificationStatus;
  reviewerNotes?: string;
};

export type DecisionRule = {
  id: string;
  projectId: string;
  questionId?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type AppraisalQuestion = {
  id: string;
  questionId: string;
  questionText: string;
};

export type AppraisalItem = {
  id: string;
  projectId: string;
  documentId: string;
  questionId: string;
  questionText: string;
  aiDecision: AIDecision;
  aiReasoning: string;
  supportingQuote: string;
  pageOrSection: string;
  confidence?: number;
  humanFinalDecision?: AIDecision;
  verificationStatus: VerificationStatus;
  reviewerNotes?: string;
};

export type ExtractionFieldType =
  | "text"
  | "number"
  | "single_choice"
  | "multi_choice"
  | "boolean"
  | "effect_size"
  | "long_text";

export type ExtractionItem = {
  id: string;
  projectId: string;
  documentId: string;
  fieldName: string;
  fieldType: ExtractionFieldType;
  extractedValue: string;
  supportingEvidence: string;
  pageOrSection: string;
  confidence?: number;
  verificationStatus: VerificationStatus;
  reviewerNotes?: string;
};

export type AuditTrailEntry = {
  id: string;
  projectId: string;
  entityType: "study_type" | "appraisal" | "extraction" | "document" | "export";
  entityId: string;
  action: string;
  previousValue?: string;
  newValue?: string;
  createdAt: string;
};
