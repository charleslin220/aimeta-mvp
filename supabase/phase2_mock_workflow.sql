create table if not exists public.appraisal_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  document_id uuid not null references public.review_documents(id) on delete cascade,
  base_tool text not null,
  checklist_source text,
  custom_rules_snapshot jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.study_type_detections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  document_id uuid not null references public.review_documents(id) on delete cascade,
  detected_study_type text not null,
  confidence_level text not null,
  supporting_evidence text not null,
  page_or_section text not null,
  recommended_tool text not null,
  alternative_possibility text,
  user_confirmed_study_type text,
  user_selected_tool text,
  verification_status text not null default 'needs_verification' check (verification_status in ('pending', 'needs_verification', 'accepted', 'edited', 'rejected', 'flagged_for_review', 'requires_attention')),
  reviewer_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (document_id)
);

create table if not exists public.appraisal_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  document_id uuid not null references public.review_documents(id) on delete cascade,
  run_id uuid not null references public.appraisal_runs(id) on delete cascade,
  question_id text not null,
  question_text text not null,
  ai_decision text not null check (ai_decision in ('Yes', 'No', 'Can''t tell')),
  compact_value integer check (compact_value in (0, 1)),
  ai_reasoning text,
  supporting_quote text,
  page_or_section text,
  human_final_decision text check (human_final_decision in ('Yes', 'No', 'Can''t tell')),
  verification_status text not null default 'needs_verification' check (verification_status in ('pending', 'needs_verification', 'accepted', 'edited', 'rejected', 'flagged_for_review', 'requires_attention')),
  reviewer_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.extraction_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  source_type text not null default 'custom',
  coding_manual_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.extraction_fields (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  template_id uuid not null references public.extraction_templates(id) on delete cascade,
  column_order integer not null,
  field_name text not null,
  field_type text not null default 'text',
  description text,
  missing_value text default '-999',
  created_at timestamptz not null default now()
);

create table if not exists public.extraction_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  document_id uuid not null references public.review_documents(id) on delete cascade,
  template_id uuid not null references public.extraction_templates(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.extraction_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  document_id uuid not null references public.review_documents(id) on delete cascade,
  run_id uuid not null references public.extraction_runs(id) on delete cascade,
  row_index integer not null,
  field_name text not null,
  extracted_value text,
  supporting_evidence text,
  page_or_section text,
  confidence numeric,
  verification_status text not null default 'needs_verification' check (verification_status in ('pending', 'needs_verification', 'accepted', 'edited', 'rejected', 'flagged_for_review', 'requires_attention')),
  reviewer_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.exports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  export_type text not null,
  file_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.verification_audit_trail (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  ai_original_output text,
  human_output text,
  reviewer_email text,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  document_id uuid references public.review_documents(id) on delete set null,
  workflow_stage text not null,
  credits_used integer not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.duplicate_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  document_a_id uuid references public.review_documents(id) on delete cascade,
  document_b_id uuid references public.review_documents(id) on delete cascade,
  match_type text not null,
  match_reason text not null,
  similarity_score numeric,
  user_decision text not null default 'needs_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.study_type_detections
drop constraint if exists study_type_detections_verification_status_check;
alter table public.study_type_detections
add constraint study_type_detections_verification_status_check
check (verification_status in ('pending', 'needs_verification', 'accepted', 'edited', 'rejected', 'flagged_for_review', 'requires_attention'));

alter table public.appraisal_results
drop constraint if exists appraisal_results_verification_status_check;
alter table public.appraisal_results
add constraint appraisal_results_verification_status_check
check (verification_status in ('pending', 'needs_verification', 'accepted', 'edited', 'rejected', 'flagged_for_review', 'requires_attention'));

alter table public.extraction_results
drop constraint if exists extraction_results_verification_status_check;
alter table public.extraction_results
add constraint extraction_results_verification_status_check
check (verification_status in ('pending', 'needs_verification', 'accepted', 'edited', 'rejected', 'flagged_for_review', 'requires_attention'));

create index if not exists appraisal_runs_project_idx on public.appraisal_runs(project_id);
create index if not exists study_type_detections_project_idx on public.study_type_detections(project_id);
create index if not exists appraisal_results_run_idx on public.appraisal_results(run_id);
create index if not exists extraction_templates_project_idx on public.extraction_templates(project_id);
create index if not exists extraction_fields_template_idx on public.extraction_fields(template_id);
create index if not exists extraction_runs_project_idx on public.extraction_runs(project_id);
create index if not exists extraction_results_run_idx on public.extraction_results(run_id);
create index if not exists exports_project_idx on public.exports(project_id);
create index if not exists verification_audit_project_idx on public.verification_audit_trail(project_id);
create index if not exists credit_events_project_idx on public.credit_events(project_id);
create index if not exists duplicate_reviews_project_idx on public.duplicate_reviews(project_id);

alter table public.appraisal_runs enable row level security;
alter table public.study_type_detections enable row level security;
alter table public.appraisal_results enable row level security;
alter table public.extraction_templates enable row level security;
alter table public.extraction_fields enable row level security;
alter table public.extraction_runs enable row level security;
alter table public.extraction_results enable row level security;
alter table public.exports enable row level security;
alter table public.verification_audit_trail enable row level security;
alter table public.credit_events enable row level security;
alter table public.duplicate_reviews enable row level security;

drop policy if exists "Users can manage their own appraisal runs" on public.appraisal_runs;
create policy "Users can manage their own appraisal runs"
on public.appraisal_runs
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own study type detections" on public.study_type_detections;
create policy "Users can manage their own study type detections"
on public.study_type_detections
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own appraisal results" on public.appraisal_results;
create policy "Users can manage their own appraisal results"
on public.appraisal_results
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own extraction templates" on public.extraction_templates;
create policy "Users can manage their own extraction templates"
on public.extraction_templates
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own extraction fields" on public.extraction_fields;
create policy "Users can manage their own extraction fields"
on public.extraction_fields
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own extraction runs" on public.extraction_runs;
create policy "Users can manage their own extraction runs"
on public.extraction_runs
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own extraction results" on public.extraction_results;
create policy "Users can manage their own extraction results"
on public.extraction_results
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own exports" on public.exports;
create policy "Users can manage their own exports"
on public.exports
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own verification audit trail" on public.verification_audit_trail;
create policy "Users can manage their own verification audit trail"
on public.verification_audit_trail
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own credit events" on public.credit_events;
create policy "Users can manage their own credit events"
on public.credit_events
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own duplicate reviews" on public.duplicate_reviews;
create policy "Users can manage their own duplicate reviews"
on public.duplicate_reviews
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
