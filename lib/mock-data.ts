import type {
  AppraisalItem,
  AuditTrailEntry,
  DecisionRule,
  ExtractionItem,
  Project,
  ReviewDocument,
  StudyTypeDetectionResult
} from "@/types";

export const mockProjects: Project[] = [
  {
    id: "demo-project",
    title: "Mindfulness-Based Interventions for Chinese Students",
    reviewType: "meta_analysis",
    topic: "Mindfulness interventions and psychological outcomes among Chinese university students",
    description:
      "A demo evidence synthesis project focused on intervention effects, study quality, and extraction consistency.",
    primaryAppraisalTool: "JBI",
    documentCount: 3,
    appraisalProgress: 64,
    extractionProgress: 52,
    updatedAt: "2026-05-14"
  },
  {
    id: "flow-motivation",
    title: "Flow and Student Motivation Meta-analysis",
    reviewType: "meta_analysis",
    topic: "Flow experiences, motivation, and learning outcomes in higher education",
    description:
      "Explores associations between flow, intrinsic motivation, engagement, and achievement.",
    primaryAppraisalTool: "CASP",
    documentCount: 8,
    appraisalProgress: 38,
    extractionProgress: 25,
    updatedAt: "2026-05-10"
  },
  {
    id: "crisis-model",
    title: "Narrative Crisis Model Scoping Review",
    reviewType: "scoping_review",
    topic: "Conceptual models of narrative crisis and identity disruption",
    description:
      "Maps the conceptual structure, populations, and intervention implications of narrative crisis models.",
    primaryAppraisalTool: "CUSTOM",
    documentCount: 5,
    appraisalProgress: 80,
    extractionProgress: 71,
    updatedAt: "2026-05-07"
  }
];

export const mockDocuments: ReviewDocument[] = [
  {
    id: "doc-1",
    projectId: "demo-project",
    fileName: "Li-2023-mindfulness-undergraduates.pdf",
    documentType: "pdf",
    status: "parsed",
    uploadedAt: "2026-05-12 09:24",
    parsedTextStatus: "completed"
  },
  {
    id: "doc-2",
    projectId: "demo-project",
    fileName: "Chen-2021-stress-reduction-trial.pdf",
    documentType: "pdf",
    status: "needs_ocr",
    uploadedAt: "2026-05-12 10:15",
    parsedTextStatus: "not_started"
  },
  {
    id: "doc-3",
    projectId: "demo-project",
    fileName: "Wang-2020-online-mindfulness-program.pdf",
    documentType: "pdf",
    status: "failed",
    uploadedAt: "2026-05-13 14:06",
    parsedTextStatus: "failed"
  }
];

export const mockStudyTypeDetections: StudyTypeDetectionResult[] = [
  {
    id: "study-type-1",
    projectId: "demo-project",
    documentId: "doc-1",
    detectedStudyType: "RCT",
    confidenceLevel: "High",
    supportingEvidence:
      "Participants were randomly allocated to the mindfulness group or wait-list control group using a computer-generated sequence.",
    pageOrSection: "Methods, p. 4",
    recommendedTool: "JBI RCT",
    alternativePossibility: "Quasi-experimental",
    userConfirmedStudyType: "RCT",
    userSelectedTool: "JBI RCT",
    verificationStatus: "accepted",
    reviewerNotes: "Random allocation is explicitly reported; retain RCT tool unless allocation concealment details change."
  },
  {
    id: "study-type-2",
    projectId: "demo-project",
    documentId: "doc-2",
    detectedStudyType: "Cross-sectional",
    confidenceLevel: "Medium",
    supportingEvidence:
      "A cross-sectional online survey was conducted to assess perceived stress and mindfulness practice among students.",
    pageOrSection: "Abstract",
    recommendedTool: "JBI Cross-sectional",
    alternativePossibility: "Cohort",
    verificationStatus: "pending"
  },
  {
    id: "study-type-3",
    projectId: "demo-project",
    documentId: "doc-3",
    detectedStudyType: "Quasi-experimental",
    confidenceLevel: "Low",
    supportingEvidence:
      "The paper describes an online mindfulness program and comparison group, but the allocation process is unclear in the extracted text.",
    pageOrSection: "Methods, OCR preview",
    recommendedTool: "Custom Tool",
    alternativePossibility: "RCT",
    verificationStatus: "pending",
    reviewerNotes: "Needs OCR before tool choice can be trusted."
  }
];

export const mockDecisionRules: DecisionRule[] = [
  {
    id: "rule-1",
    projectId: "demo-project",
    content:
      "If information is not explicitly reported, select 'Can't tell'. Do not infer unreported methods.",
    createdAt: "2026-05-12 09:30",
    updatedAt: "2026-05-12 09:30"
  },
  {
    id: "rule-2",
    projectId: "demo-project",
    questionId: "Q3",
    content:
      "For generalisability questions, if the sample only includes university students, judge external validity as 'No' unless the review population is specifically university students.",
    createdAt: "2026-05-12 09:35",
    updatedAt: "2026-05-12 09:35"
  },
  {
    id: "rule-3",
    projectId: "demo-project",
    questionId: "Q6",
    content:
      "Where randomisation or allocation concealment is not described in sufficient detail, avoid upgrading the decision based on reported group balance alone.",
    createdAt: "2026-05-12 09:41",
    updatedAt: "2026-05-12 09:41"
  },
  {
    id: "rule-4",
    projectId: "demo-project",
    content:
      "Flag any outcome reporting decision that relies on supplementary material, appendices, or trial registrations for human review.",
    createdAt: "2026-05-12 09:50",
    updatedAt: "2026-05-12 09:50"
  }
];

export const mockAppraisalItems: AppraisalItem[] = [
  {
    id: "app-1",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q1",
    questionText: "Were the criteria for inclusion in the sample clearly defined?",
    aiDecision: "Yes",
    aiReasoning:
      "The study reported participant eligibility criteria in the Methods section, including student status and age.",
    supportingQuote:
      "Participants were eligible if they were undergraduate students aged 18 years or above and enrolled full-time at the university.",
    pageOrSection: "Methods, p. 4",
    confidence: 0.91,
    verificationStatus: "pending"
  },
  {
    id: "app-2",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q2",
    questionText: "Were the study subjects and setting described in detail?",
    aiDecision: "Yes",
    aiReasoning:
      "The paper described the university setting, recruitment period, participant year of study, and baseline demographic characteristics.",
    supportingQuote:
      "The trial was conducted at a large public university in Guangzhou between March and June 2022.",
    pageOrSection: "Participants, p. 4",
    confidence: 0.86,
    verificationStatus: "pending"
  },
  {
    id: "app-3",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q3",
    questionText: "Was the exposure or intervention measured in a valid and reliable way?",
    aiDecision: "Yes",
    aiReasoning:
      "The intervention content was manualised and session attendance was recorded by trained facilitators.",
    supportingQuote:
      "Facilitators followed a structured eight-session mindfulness protocol and recorded attendance after each session.",
    pageOrSection: "Intervention, p. 5",
    confidence: 0.82,
    verificationStatus: "pending"
  },
  {
    id: "app-4",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q4",
    questionText: "Were objective, standard criteria used for measurement of the condition?",
    aiDecision: "Can't tell",
    aiReasoning:
      "The article names validated scales but does not clearly describe diagnostic or objective criteria for baseline stress classification.",
    supportingQuote:
      "Perceived stress was measured using the Chinese version of the PSS-10.",
    pageOrSection: "Measures, p. 6",
    confidence: 0.67,
    verificationStatus: "pending"
  },
  {
    id: "app-5",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q5",
    questionText: "Were confounding factors identified?",
    aiDecision: "No",
    aiReasoning:
      "The methods do not list potential confounders or explain why particular covariates were selected.",
    supportingQuote:
      "Analyses compared post-intervention scores between groups using independent samples t-tests.",
    pageOrSection: "Analysis, p. 7",
    confidence: 0.74,
    verificationStatus: "pending"
  },
  {
    id: "app-6",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q6",
    questionText: "Were strategies to deal with confounding factors stated?",
    aiDecision: "No",
    aiReasoning:
      "No adjustment, stratification, matching, or sensitivity analysis strategy was explicitly reported.",
    supportingQuote:
      "No covariate-adjusted model was described in the statistical analysis section.",
    pageOrSection: "Analysis, p. 7",
    confidence: 0.77,
    verificationStatus: "pending"
  },
  {
    id: "app-7",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q7",
    questionText: "Were the outcomes measured in a valid and reliable way?",
    aiDecision: "Yes",
    aiReasoning:
      "Primary outcomes were measured with named Chinese-language versions of established psychometric scales.",
    supportingQuote:
      "Anxiety symptoms were assessed using the validated Chinese version of the GAD-7.",
    pageOrSection: "Measures, p. 6",
    confidence: 0.88,
    verificationStatus: "pending"
  },
  {
    id: "app-8",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q8",
    questionText: "Was appropriate statistical analysis used?",
    aiDecision: "Can't tell",
    aiReasoning:
      "The analysis approach is described briefly, but missing-data handling and model assumptions are not reported.",
    supportingQuote:
      "Between-group differences were tested at post-intervention with significance set at p < .05.",
    pageOrSection: "Analysis, p. 7",
    confidence: 0.61,
    verificationStatus: "pending"
  },
  {
    id: "app-9",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q9",
    questionText: "Was follow-up complete, and if not, were differences between groups described and analyzed?",
    aiDecision: "No",
    aiReasoning:
      "Attrition is reported, but the paper does not compare characteristics of completers and non-completers.",
    supportingQuote:
      "Twelve participants did not complete the post-intervention survey.",
    pageOrSection: "Results, p. 8",
    confidence: 0.72,
    verificationStatus: "pending"
  },
  {
    id: "app-10",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q10",
    questionText: "Were outcome assessors blinded to treatment assignment?",
    aiDecision: "Can't tell",
    aiReasoning:
      "The article does not explicitly state whether outcome assessment or data cleaning was blinded.",
    supportingQuote:
      "Participants completed self-report questionnaires online after the final session.",
    pageOrSection: "Data collection, p. 6",
    confidence: 0.58,
    verificationStatus: "pending"
  },
  {
    id: "app-11",
    projectId: "demo-project",
    documentId: "doc-1",
    questionId: "Q11",
    questionText: "Were the conclusions supported by the reported results?",
    aiDecision: "Yes",
    aiReasoning:
      "The conclusions are cautious and refer to short-term improvements rather than definitive clinical effectiveness.",
    supportingQuote:
      "Findings suggest short-term reductions in perceived stress, although longer follow-up is needed.",
    pageOrSection: "Discussion, p. 11",
    confidence: 0.84,
    verificationStatus: "pending"
  }
];

export const mockExtractionItems: ExtractionItem[] = [
  {
    id: "ext-1",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Author",
    fieldType: "text",
    extractedValue: "Li et al.",
    supportingEvidence: "The citation line lists Li, Zhang, Huang, and Chen as authors.",
    pageOrSection: "Title page",
    confidence: 0.96,
    verificationStatus: "pending"
  },
  {
    id: "ext-2",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Year",
    fieldType: "number",
    extractedValue: "2023",
    supportingEvidence: "The publication year is shown in the journal header.",
    pageOrSection: "Title page",
    confidence: 0.95,
    verificationStatus: "pending"
  },
  {
    id: "ext-3",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Country",
    fieldType: "text",
    extractedValue: "China",
    supportingEvidence: "The study was conducted at a public university in Guangzhou.",
    pageOrSection: "Methods, p. 4",
    confidence: 0.9,
    verificationStatus: "pending"
  },
  {
    id: "ext-4",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Study design",
    fieldType: "single_choice",
    extractedValue: "Randomized controlled trial",
    supportingEvidence:
      "Participants were randomly allocated to the mindfulness group or wait-list control group.",
    pageOrSection: "Methods, p. 4",
    confidence: 0.78,
    verificationStatus: "pending"
  },
  {
    id: "ext-5",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Sample size",
    fieldType: "number",
    extractedValue: "128",
    supportingEvidence: "A total of 128 students completed baseline assessment.",
    pageOrSection: "Results, p. 8",
    confidence: 0.92,
    verificationStatus: "pending"
  },
  {
    id: "ext-6",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Population",
    fieldType: "long_text",
    extractedValue: "Full-time undergraduate students aged 18 years or above",
    supportingEvidence:
      "Eligible participants were undergraduate students aged 18 years or above and enrolled full-time.",
    pageOrSection: "Participants, p. 4",
    confidence: 0.89,
    verificationStatus: "pending"
  },
  {
    id: "ext-7",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Intervention",
    fieldType: "long_text",
    extractedValue: "Eight-session mindfulness-based stress reduction program",
    supportingEvidence:
      "The intervention consisted of eight weekly mindfulness sessions delivered by trained facilitators.",
    pageOrSection: "Intervention, p. 5",
    confidence: 0.87,
    verificationStatus: "pending"
  },
  {
    id: "ext-8",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Comparator",
    fieldType: "text",
    extractedValue: "Wait-list control",
    supportingEvidence:
      "Control participants received no active intervention during the study period and were offered materials afterward.",
    pageOrSection: "Methods, p. 5",
    confidence: 0.83,
    verificationStatus: "pending"
  },
  {
    id: "ext-9",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Outcomes",
    fieldType: "multi_choice",
    extractedValue: "Perceived stress; anxiety symptoms; mindfulness attention awareness",
    supportingEvidence: "The measures section lists PSS-10, GAD-7, and MAAS outcomes.",
    pageOrSection: "Measures, p. 6",
    confidence: 0.86,
    verificationStatus: "pending"
  },
  {
    id: "ext-10",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Main findings",
    fieldType: "long_text",
    extractedValue:
      "The mindfulness group showed lower perceived stress and anxiety symptoms after the intervention compared with wait-list control.",
    supportingEvidence:
      "Post-intervention stress and anxiety scores were significantly lower in the mindfulness group.",
    pageOrSection: "Results, p. 9",
    confidence: 0.8,
    verificationStatus: "pending"
  },
  {
    id: "ext-11",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Limitations",
    fieldType: "long_text",
    extractedValue:
      "Single-university sample, short follow-up, reliance on self-report outcomes, and incomplete attrition analysis.",
    supportingEvidence:
      "The authors note that the single-site sample and short follow-up limit interpretation.",
    pageOrSection: "Discussion, p. 11",
    confidence: 0.74,
    verificationStatus: "pending"
  },
  {
    id: "ext-12",
    projectId: "demo-project",
    documentId: "doc-1",
    fieldName: "Funding / conflict of interest",
    fieldType: "long_text",
    extractedValue: "University teaching innovation grant; no competing interests declared",
    supportingEvidence:
      "The funding statement names a university grant and states that the authors declare no competing interests.",
    pageOrSection: "Declarations, p. 12",
    confidence: 0.81,
    verificationStatus: "pending"
  }
];

export const mockAuditTrailEntries: AuditTrailEntry[] = [
  {
    id: "audit-1",
    projectId: "demo-project",
    entityType: "document",
    entityId: "doc-1",
    action: "PDF uploaded",
    newValue: "Li-2023-mindfulness-undergraduates.pdf",
    createdAt: "2026-05-12 09:24"
  },
  {
    id: "audit-2",
    projectId: "demo-project",
    entityType: "study_type",
    entityId: "study-type-1",
    action: "Study type detected",
    newValue: "RCT; recommended tool: JBI RCT",
    createdAt: "2026-05-12 09:45"
  },
  {
    id: "audit-3",
    projectId: "demo-project",
    entityType: "appraisal",
    entityId: "app-1",
    action: "AI appraisal completed",
    newValue: "11 suggested decisions generated",
    createdAt: "2026-05-12 09:58"
  },
  {
    id: "audit-4",
    projectId: "demo-project",
    entityType: "appraisal",
    entityId: "app-3",
    action: "Q3 edited by reviewer",
    previousValue: "Yes",
    newValue: "No",
    createdAt: "2026-05-12 10:18"
  },
  {
    id: "audit-5",
    projectId: "demo-project",
    entityType: "extraction",
    entityId: "ext-5",
    action: "Sample size accepted",
    newValue: "128",
    createdAt: "2026-05-12 10:24"
  },
  {
    id: "audit-6",
    projectId: "demo-project",
    entityType: "document",
    entityId: "doc-2",
    action: "OCR review flagged",
    newValue: "Needs OCR",
    createdAt: "2026-05-12 10:31"
  },
  {
    id: "audit-7",
    projectId: "demo-project",
    entityType: "export",
    entityId: "export-1",
    action: "Export generated",
    newValue: "Appraisal, extraction, and audit trail selected",
    createdAt: "2026-05-13 15:02"
  }
];

export function getProject(projectId: string) {
  return mockProjects.find((project) => project.id === projectId) ?? mockProjects[0];
}
