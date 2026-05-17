import type { RecommendedAppraisalTool, StudyDesignType } from "@/types";

export const studyDesignOptions: StudyDesignType[] = [
  "RCT",
  "Quasi-experimental",
  "Cross-sectional",
  "Cohort",
  "Case-control",
  "Qualitative",
  "Mixed-methods",
  "Systematic Review",
  "Diagnostic Study"
];

export const recommendedToolOptions: RecommendedAppraisalTool[] = [
  "JBI RCT",
  "JBI Cohort",
  "JBI Cross-sectional",
  "JBI Qualitative",
  "CASP RCT",
  "CASP Cohort",
  "CASP Cross-sectional",
  "CASP Qualitative",
  "MMAT",
  "Custom Tool"
];
