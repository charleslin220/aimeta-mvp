create extension if not exists "pgcrypto";

create type public.review_type as enum (
  'systematic_review',
  'meta_analysis',
  'scoping_review',
  'other'
);

create type public.appraisal_tool as enum (
  'JBI',
  'CASP',
  'CUSTOM'
);

create type public.document_status as enum (
  'uploaded',
  'parsed',
  'failed',
  'needs_ocr'
);

create type public.parsed_text_status as enum (
  'not_started',
  'completed',
  'failed'
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  review_type public.review_type not null,
  topic text not null,
  description text,
  primary_appraisal_tool public.appraisal_tool not null,
  appraisal_progress integer not null default 0 check (appraisal_progress between 0 and 100),
  extraction_progress integer not null default 0 check (extraction_progress between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.review_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  file_name text not null,
  storage_path text not null unique,
  document_type text not null default 'pdf' check (document_type = 'pdf'),
  status public.document_status not null default 'uploaded',
  parsed_text_status public.parsed_text_status not null default 'not_started',
  uploaded_at timestamptz not null default now()
);

create index projects_user_id_idx on public.projects(user_id);
create index review_documents_project_id_idx on public.review_documents(project_id);
create index review_documents_user_id_idx on public.review_documents(user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_set_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

alter table public.projects enable row level security;
alter table public.review_documents enable row level security;

create policy "Users can read their own projects"
on public.projects
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own projects"
on public.projects
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own projects"
on public.projects
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own projects"
on public.projects
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can read their own documents"
on public.review_documents
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create documents in their own projects"
on public.review_documents
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.projects
    where projects.id = review_documents.project_id
      and projects.user_id = (select auth.uid())
  )
);

create policy "Users can update their own documents"
on public.review_documents
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own documents"
on public.review_documents
for delete
to authenticated
using ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-pdfs',
  'project-pdfs',
  false,
  52428800,
  array['application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can upload PDFs to their own folder"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'project-pdfs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can read their own PDFs"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'project-pdfs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can update their own PDFs"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'project-pdfs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'project-pdfs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can delete their own PDFs"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'project-pdfs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
