import type { AIDecision, AppraisalItem, StudyTypeDetectionResult } from "@/types";

export const caspCrossSectionalTool = {
  id: "CASP_CROSS_SECTIONAL_CUSTOM_RULES",
  label: "CASP Cross-sectional Study Checklist + Custom Decision Rules",
  baseTool: "CASP Cross-sectional Study Checklist",
  sourceDoc: "USETHIS_CASP-checklist-cross-sectional-study-2024 DT.docx",
  customRules: [
    "During critical appraisal, never make assumptions about what the researchers have done. If it is not possible to tell, use the Can't tell response.",
    "For descriptive/cross-sectional studies, answer Yes to Q2 when the study question focuses on relationships or associations and a cross-sectional design is appropriate.",
    "For participant recruitment, answer Yes only when sampling or recruitment is described clearly enough to judge representativeness and selection bias.",
    "For measurement quality, answer Yes only when published or validated measures are used and reliability/validity is reported."
  ]
};

export const caspCrossSectionalQuestions = [
  "Did the study address a clearly focused issue?",
  "Did the authors use an appropriate method to answer their question?",
  "Were the subjects recruited in an acceptable way?",
  "Were the measures accurately measured to reduce bias?",
  "Were the data collected in a way that addressed the research issue?",
  "Did the study have enough participants to minimise the play of chance?",
  "How are the results presented and what is the main result?",
  "Was the data analysis sufficiently rigorous?",
  "Is there a clear statement of findings?",
  "Can the results be applied to the local population?",
  "How valuable is the research?"
];

const compactScores = [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0] as const;

const evidence = [
  {
    reasoning:
      "The article states broad aims around flow proneness, anxiety, and emotional intelligence, but the appraisal rule requires a clearly focused issue with explicit population, exposure/risk factor, and outcomes.",
    quote:
      "This study investigated the individual differences in flow proneness in contemporary musicians, focusing on the interaction of trait anxiety and emotional intelligence.",
    page: "Abstract, p. 1"
  },
  {
    reasoning:
      "The study is correlational and cross-sectional, but the selected CASP custom rule is conservative and does not upgrade this item unless the design is explicitly justified for the research question.",
    quote:
      "We identified a significant negative correlation between trait anxiety and flow. Emotional intelligence was positively correlated with flow proneness.",
    page: "Abstract, p. 1"
  },
  {
    reasoning:
      "The sample is large and clearly described as contemporary musicians; recruitment details are reported sufficiently for this mock judgement.",
    quote:
      "This study investigated the individual differences in flow proneness in contemporary musicians (N = 664).",
    page: "Abstract, p. 1"
  },
  {
    reasoning:
      "The paper uses established scales, but the custom rule asks for validated measures and reliability reporting for the relevant variables. Reliability details require reviewer verification.",
    quote:
      "Flow in music and everyday activities were measured using the Dispositional Flow Scale-2 measures.",
    page: "Measures, p. 6"
  },
  {
    reasoning:
      "The article reports online self-report data, but the mock CASP rule keeps the decision conservative because the data collection setting and bias controls are not fully explicit.",
    quote:
      "Participants completed an online survey assessing flow proneness, anxiety, emotional intelligence, and musical training.",
    page: "Methods, p. 5"
  },
  {
    reasoning:
      "Although the sample size is large, no prospective power calculation is identified in the mocked evidence trace.",
    quote:
      "The final sample consisted of 664 contemporary musicians.",
    page: "Participants, p. 6"
  },
  {
    reasoning:
      "The main correlations and regression findings are reported, but this compact spreadsheet uses the user's example coding where this item is coded 0.",
    quote:
      "Trait anxiety was negatively correlated with flow proneness, and emotional intelligence moderated this relationship.",
    page: "Results, p. 10"
  },
  {
    reasoning:
      "The article reports correlations, moderation analysis, and hierarchical regression, but the custom rule requires enough detail on assumptions and data treatment; therefore this mock result follows the user's 0 coding.",
    quote:
      "Moderation analysis and hierarchical regression were used to test predictors of flow proneness.",
    page: "Results, p. 10"
  },
  {
    reasoning:
      "Findings are stated, but the mock compact appraisal follows the supplied spreadsheet and keeps the final code as 0 pending human review.",
    quote:
      "Altogether, this study provided new insights into the possible disruption of flow proneness linked to high anxiety and low emotional intelligence.",
    page: "Abstract, p. 1"
  },
  {
    reasoning:
      "The population is contemporary musicians, which is relevant to the review scope for flow in musicians; the example appraisal codes this item as 1.",
    quote:
      "This study investigated the individual differences in flow proneness in contemporary musicians.",
    page: "Abstract, p. 1"
  },
  {
    reasoning:
      "The research contributes to understanding anxiety, emotional intelligence, and flow, but the compact mock result follows the provided appraisal spreadsheet coding of 0.",
    quote:
      "The study provided new insights into the possible disruption of flow proneness linked to high anxiety and low emotional intelligence.",
    page: "Abstract, p. 1"
  }
];

export function compactScoreToDecision(score: number): AIDecision {
  return score === 1 ? "Yes" : "No";
}

export function buildArticle1AppraisalItems(projectId: string, documentId: string): AppraisalItem[] {
  return caspCrossSectionalQuestions.map((questionText, index) => ({
    id: `article1-casp-q${index + 1}`,
    projectId,
    documentId,
    questionId: `Q${index + 1}`,
    questionText,
    aiDecision: compactScoreToDecision(compactScores[index]),
    aiReasoning: evidence[index].reasoning,
    supportingQuote: evidence[index].quote,
    pageOrSection: evidence[index].page,
    confidence: index === 2 || index === 9 ? 0.86 : 0.72,
    verificationStatus:
      index === 3 || index === 5 || index === 7 ? "requires_attention" : "needs_verification"
  }));
}

export const article1AppraisalExportRow = {
  "Article ID": 1,
  Reference: "Rakei et al. (2022)",
  Reviewer: 1,
  Q1: 0,
  Q2: 0,
  Q3: 1,
  Q4: 0,
  Q5: 0,
  Q6: 0,
  Q7: 0,
  Q8: 0,
  Q9: 0,
  Q10: 1,
  Q11: 0
};

export const article1ExtractionColumns = [
  "Screener",
  "Article_ID",
  "Study_ID",
  "ES_ID",
  "Reference",
  "PubType",
  "AgeMean",
  "AgeSD",
  "EdLevel",
  "Snature",
  "N",
  "N_page",
  "SampDesc",
  "Group1_n",
  "Group1_mean",
  "Group1_SD",
  "Group2_n",
  "Group2_mean",
  "Group2_SD",
  "Pears_r",
  "Cron_A_flow",
  "Cron_A_outcome",
  "test_score",
  "test_score_description",
  "ES_page",
  "Flow scale used/flow condition defined by",
  "Out_Var",
  "Out_Var_Cat",
  "Out_Var_Sign",
  "Country",
  "Continent",
  "Percent_Male",
  "Percent_Female",
  "rawES",
  "rawESdescription",
  "transformedES",
  "nES",
  "Fisher_Z",
  "Fisher_Z_SE",
  "CriticalAppraisal_%Yes",
  "Notes"
];

export const article1ExtractionRows: Record<string, string | number | null>[] = [
  {
    Screener: 1,
    Article_ID: 1,
    Study_ID: 1.1,
    ES_ID: 1.101,
    Reference: "Rakei et al. (2022)",
    PubType: 1,
    AgeMean: 26.24,
    AgeSD: 6.93,
    EdLevel: -999,
    Snature: 1,
    N: 664,
    N_page: 6,
    SampDesc: "Contemporary Musicians",
    Group1_n: -999,
    Group1_mean: -999,
    Group1_SD: -999,
    Group2_n: -999,
    Group2_mean: -999,
    Group2_SD: -999,
    Pears_r: -0.33,
    Cron_A_flow: 0.92,
    Cron_A_outcome: -999,
    test_score: -999,
    test_score_description: -999,
    ES_page: 10,
    "Flow scale used/flow condition defined by":
      "Flow in music - Dispositional Flow Scale-2 (DFS-2; Jackson & Eklund, 2002)",
    Out_Var: "Trait Anxiety",
    Out_Var_Cat: 0,
    Out_Var_Sign: 0,
    Country: "England",
    Continent: 4,
    Percent_Male: 0.71,
    Percent_Female: 0.28,
    rawES: -0.33,
    rawESdescription: "Pearson's r",
    transformedES: -0.33,
    nES: 664,
    Fisher_Z: -0.342828254,
    Fisher_Z_SE: 0.038895492,
    "CriticalAppraisal_%Yes": null,
    Notes: "Reliability analysis was run on all variables using McDonald's omega."
  },
  {
    Screener: 1,
    Article_ID: 1,
    Study_ID: 1.1,
    ES_ID: 1.102,
    Reference: "Rakei et al. (2022)",
    PubType: 1,
    AgeMean: 26.24,
    AgeSD: 6.93,
    EdLevel: -999,
    Snature: 1,
    N: 664,
    N_page: 6,
    SampDesc: "Contemporary Musicians",
    Group1_n: -999,
    Group1_mean: -999,
    Group1_SD: -999,
    Group2_n: -999,
    Group2_mean: -999,
    Group2_SD: -999,
    Pears_r: -0.52,
    Cron_A_flow: 0.75,
    Cron_A_outcome: -999,
    test_score: -999,
    test_score_description: -999,
    ES_page: 10,
    "Flow scale used/flow condition defined by":
      "Flow in everyday activities - Dispositional Flow Scale-2 short (DFS-2 short; Jackson & Eklund, 2002)",
    Out_Var: "Trait Anxiety",
    Out_Var_Cat: 0,
    Out_Var_Sign: 0,
    Country: "England",
    Continent: 4,
    Percent_Male: 0.71,
    Percent_Female: 0.28,
    rawES: -0.52,
    rawESdescription: "Pearson's r",
    transformedES: -0.52,
    nES: 664,
    Fisher_Z: -0.576339755,
    Fisher_Z_SE: 0.038895492,
    "CriticalAppraisal_%Yes": null,
    Notes: "Reliability analysis was run on all variables using McDonald's omega."
  }
];

export const codingManualFieldDescriptions = article1ExtractionColumns.map((column) => ({
  column,
  description:
    column === "Screener"
      ? "Reviewer/screener identifier."
      : column === "Article_ID"
        ? "Unique article identification number."
        : column === "ES_ID"
          ? "Sequential effect size identifier within a study."
          : column === "Pears_r"
            ? "Pearson correlation coefficient; use -999 if not applicable."
            : column === "Fisher_Z"
              ? "Fisher z transformed effect size."
              : "Custom extraction field from the study coding manual."
}));

export function buildArticle1StudyTypeDetection(projectId: string, documentId: string): StudyTypeDetectionResult {
  return {
    id: `article1-study-type-${documentId}`,
    projectId,
    documentId,
    detectedStudyType: "Cross-sectional",
    confidenceLevel: "High",
    supportingEvidence:
      "The article reports a large sample of contemporary musicians and presents correlational associations between flow proneness, trait anxiety, and emotional intelligence measured at one time point.",
    pageOrSection: "Abstract and Methods",
    recommendedTool: "CASP Cross-sectional",
    alternativePossibility: "Cohort",
    userConfirmedStudyType: "Cross-sectional",
    userSelectedTool: "CASP Cross-sectional",
    verificationStatus: "needs_verification",
    reviewerNotes: "Use CASP cross-sectional checklist with the custom decision rules in the uploaded checklist."
  };
}
