alter table public.projects enable row level security;
alter table public.review_documents enable row level security;

alter table public.review_documents
alter column user_id set default auth.uid();

drop policy if exists "Users can read their own documents" on public.review_documents;
create policy "Users can read their own documents"
on public.review_documents
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can create documents in their own projects" on public.review_documents;
create policy "Users can create documents in their own projects"
on public.review_documents
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and project_id in (
    select id
    from public.projects
    where user_id = (select auth.uid())
  )
);

drop policy if exists "Users can update their own documents" on public.review_documents;
create policy "Users can update their own documents"
on public.review_documents
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own documents" on public.review_documents;
create policy "Users can delete their own documents"
on public.review_documents
for delete
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their own projects" on public.projects;
create policy "Users can read their own projects"
on public.projects
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own projects" on public.projects;
create policy "Users can create their own projects"
on public.projects
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own projects" on public.projects;
create policy "Users can update their own projects"
on public.projects
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own projects" on public.projects;
create policy "Users can delete their own projects"
on public.projects
for delete
to authenticated
using ((select auth.uid()) = user_id);
