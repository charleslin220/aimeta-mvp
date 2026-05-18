# AIMeta

AI-assisted appraisal and extraction workflow prototype for systematic reviews and meta-analyses.

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Add your Supabase values to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Supabase Setup

Run these SQL files in the Supabase SQL Editor:

1. `supabase/schema.sql`
2. `supabase/storage_setup.sql`
3. `supabase/rls_fix_documents.sql`
4. `supabase/phase2_mock_workflow.sql`

`phase2_mock_workflow.sql` adds persistence for:

- study duplicate review records
- study type detection
- appraisal runs and results
- extraction templates and fields
- extraction runs and results
- monthly review credit events
- human verification audit trail
- export audit rows

## Demo Flow

1. Create a project.
2. Upload `Article1_Rakei 2022.PDF`.
3. Run Study Type Detection.
4. Review duplicate detection warnings if a possible duplicate or related publication is detected.
5. Run CASP cross-sectional appraisal.
6. Accept, edit, reject, or flag AI outputs in the Review Queue.
6. Open Data Extraction.
7. Choose a default extraction template or Custom Template.
8. Save custom templates to Supabase.
9. Run mock extraction.
10. Export appraisal and extraction XLSX files.

## Deployment

This app uses Next.js App Router server routes and Supabase Auth, so GitHub Pages is not a good production host for the full application. Use Vercel, Netlify, Render, Railway, or another Node-capable host.

Recommended option: Vercel.

1. Push this repository to GitHub.
2. Import the repo in Vercel.
3. Add the environment variables from `.env.example`.
4. Deploy.
5. In Supabase Auth settings, add the Vercel URL to allowed redirect URLs:
   - `https://your-domain.vercel.app/auth/callback`

GitHub Pages can only host static files. It cannot run this app's API routes, Supabase server auth callback, signed PDF preview route, or XLSX export routes.
