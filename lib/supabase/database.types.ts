export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          review_type: "systematic_review" | "meta_analysis" | "scoping_review" | "other";
          topic: string;
          description: string | null;
          primary_appraisal_tool: "JBI" | "CASP" | "CUSTOM";
          appraisal_progress: number;
          extraction_progress: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          review_type: "systematic_review" | "meta_analysis" | "scoping_review" | "other";
          topic: string;
          description?: string | null;
          primary_appraisal_tool: "JBI" | "CASP" | "CUSTOM";
          appraisal_progress?: number;
          extraction_progress?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          review_type?: "systematic_review" | "meta_analysis" | "scoping_review" | "other";
          topic?: string;
          description?: string | null;
          primary_appraisal_tool?: "JBI" | "CASP" | "CUSTOM";
          appraisal_progress?: number;
          extraction_progress?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      review_documents: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          file_name: string;
          storage_path: string;
          document_type: "pdf";
          status: "uploaded" | "parsed" | "failed" | "needs_ocr";
          parsed_text_status: "not_started" | "completed" | "failed";
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          file_name: string;
          storage_path: string;
          document_type?: "pdf";
          status?: "uploaded" | "parsed" | "failed" | "needs_ocr";
          parsed_text_status?: "not_started" | "completed" | "failed";
          uploaded_at?: string;
        };
        Update: {
          file_name?: string;
          storage_path?: string;
          status?: "uploaded" | "parsed" | "failed" | "needs_ocr";
          parsed_text_status?: "not_started" | "completed" | "failed";
        };
        Relationships: [
          {
            foreignKeyName: "review_documents_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          }
        ];
      };
      study_type_detections: {
        Row: {
          id: string;
          user_id: string;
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
          verification_status: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          document_id: string;
          detected_study_type: string;
          confidence_level: string;
          supporting_evidence: string;
          page_or_section: string;
          recommended_tool: string;
          alternative_possibility?: string | null;
          user_confirmed_study_type?: string | null;
          user_selected_tool?: string | null;
          verification_status?: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_confirmed_study_type?: string | null;
          user_selected_tool?: string | null;
          verification_status?: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      appraisal_runs: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          document_id: string;
          base_tool: string;
          checklist_source: string | null;
          custom_rules_snapshot: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          document_id: string;
          base_tool: string;
          checklist_source?: string | null;
          custom_rules_snapshot?: Json;
          created_at?: string;
        };
        Update: {
          base_tool?: string;
          checklist_source?: string | null;
          custom_rules_snapshot?: Json;
        };
        Relationships: [];
      };
      appraisal_results: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          document_id: string;
          run_id: string;
          question_id: string;
          question_text: string;
          ai_decision: "Yes" | "No" | "Can't tell";
          compact_value: number | null;
          ai_reasoning: string | null;
          supporting_quote: string | null;
          page_or_section: string | null;
          human_final_decision: "Yes" | "No" | "Can't tell" | null;
          verification_status: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          document_id: string;
          run_id: string;
          question_id: string;
          question_text: string;
          ai_decision: "Yes" | "No" | "Can't tell";
          compact_value?: number | null;
          ai_reasoning?: string | null;
          supporting_quote?: string | null;
          page_or_section?: string | null;
          human_final_decision?: "Yes" | "No" | "Can't tell" | null;
          verification_status?: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes?: string | null;
          created_at?: string;
        };
        Update: {
          human_final_decision?: "Yes" | "No" | "Can't tell" | null;
          verification_status?: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes?: string | null;
        };
        Relationships: [];
      };
      extraction_templates: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          name: string;
          source_type: string;
          coding_manual_text: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          name: string;
          source_type?: string;
          coding_manual_text?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          source_type?: string;
          coding_manual_text?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      extraction_fields: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          template_id: string;
          column_order: number;
          field_name: string;
          field_type: string;
          description: string | null;
          missing_value: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          template_id: string;
          column_order: number;
          field_name: string;
          field_type?: string;
          description?: string | null;
          missing_value?: string | null;
          created_at?: string;
        };
        Update: {
          column_order?: number;
          field_name?: string;
          field_type?: string;
          description?: string | null;
          missing_value?: string | null;
        };
        Relationships: [];
      };
      extraction_runs: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          document_id: string;
          template_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          document_id: string;
          template_id: string;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      extraction_results: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          document_id: string;
          run_id: string;
          row_index: number;
          field_name: string;
          extracted_value: string | null;
          supporting_evidence: string | null;
          page_or_section: string | null;
          confidence: number | null;
          verification_status: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          document_id: string;
          run_id: string;
          row_index: number;
          field_name: string;
          extracted_value?: string | null;
          supporting_evidence?: string | null;
          page_or_section?: string | null;
          confidence?: number | null;
          verification_status?: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes?: string | null;
          created_at?: string;
        };
        Update: {
          extracted_value?: string | null;
          verification_status?: "pending" | "needs_verification" | "accepted" | "edited" | "rejected" | "flagged_for_review" | "requires_attention";
          reviewer_notes?: string | null;
        };
        Relationships: [];
      };
      exports: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          export_type: string;
          file_name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          export_type: string;
          file_name: string;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      verification_audit_trail: {
        Row: {
          id: string;
          user_id: string;
          project_id: string | null;
          entity_type: string;
          entity_id: string;
          action: string;
          ai_original_output: string | null;
          human_output: string | null;
          reviewer_email: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id?: string | null;
          entity_type: string;
          entity_id: string;
          action: string;
          ai_original_output?: string | null;
          human_output?: string | null;
          reviewer_email?: string | null;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      credit_events: {
        Row: {
          id: string;
          user_id: string;
          project_id: string | null;
          document_id: string | null;
          workflow_stage: string;
          credits_used: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id?: string | null;
          document_id?: string | null;
          workflow_stage: string;
          credits_used: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      duplicate_reviews: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          document_a_id: string | null;
          document_b_id: string | null;
          match_type: string;
          match_reason: string;
          similarity_score: number | null;
          user_decision: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          document_a_id?: string | null;
          document_b_id?: string | null;
          match_type: string;
          match_reason: string;
          similarity_score?: number | null;
          user_decision?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_decision?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
