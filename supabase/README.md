# AIMeta Supabase Setup

Run `schema.sql` in the Supabase SQL Editor for Phase 1.

Run `phase2_mock_workflow.sql` after `schema.sql` for the Article 1 full mock workflow.

If PDF upload shows `Bucket not found`, run `storage_setup.sql` in the Supabase SQL Editor. It only creates the private `project-pdfs` Storage bucket and the upload/read/update/delete policies, so it is safe to run after the main schema has already been created.

If PDF upload succeeds but saving the document row shows `new row violates row-level security policy for table "review_documents"`, run `rls_fix_documents.sql` in the Supabase SQL Editor. It refreshes the project/document RLS policies used by the upload workflow.

It creates:

- `projects`
- `review_documents`
- enum types for review type, appraisal tool, document status, parsed text status
- RLS policies for authenticated users
- private Storage bucket `project-pdfs`
- Storage policies so users can only access files under their own `{auth.uid()}/...` folder

Required environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
```

Email Auth:

- Enable Email provider in Supabase Auth.
- For local development, add `http://localhost:3000/auth/callback` and `http://127.0.0.1:3000/auth/callback` to Auth redirect URLs.
- In Supabase Auth URL Configuration, set Site URL to the same origin used by `NEXT_PUBLIC_SITE_URL`.
- If confirmation email links do not open, check that the email redirect URL host exactly matches the browser host. `localhost` and `127.0.0.1` are treated as different origins.
- If email confirmation is enabled, users must confirm their email before logging in.
