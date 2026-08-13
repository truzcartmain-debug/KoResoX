# YTResources

A full-stack Supabase-backed resource community for YouTube creators.

## Stack

- React + Vite
- Supabase Auth
- Supabase PostgreSQL
- Supabase Storage
- Supabase Row Level Security
- Supabase Edge Functions

## 1. Create Supabase project

Create a project at Supabase and copy the project URL and anon/public key.

Create `.env` from `.env.example`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Never put the Supabase service-role key in frontend environment variables.

## 2. Database

Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.

Then optionally run `supabase/seed.sql`.

The migration creates:

- profiles
- categories
- tags
- resources
- resource_tags
- downloads
- saved_resources
- reviews
- reports

It also creates RLS policies and Storage buckets.

If your Supabase project does not allow bucket creation through SQL, create these buckets manually:

- `resources` — private
- `thumbnails` — public
- `avatars` — public

## 3. Admin

After registering your account, make it an admin from the Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR_AUTH_USER_UUID';
```

Do not expose service-role credentials to the browser.

## 4. Edge Function

Install the Supabase CLI, link your project, and deploy:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy secure-download
```

The Edge Function uses the authenticated user's JWT, verifies the resource is approved, creates a one-minute signed Storage URL, and records the download.

## 5. Run locally

```bash
npm install
npm run dev
```

## 6. Production build

```bash
npm run build
```

Deploy the generated `dist` directory to Vercel, Netlify, Cloudflare Pages, or another static frontend host.

Set the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` production environment variables.

## Important production hardening

This project intentionally does not include DRM bypassing, paywall bypassing, YouTube video downloading, or other copyright-protection circumvention.

For a public launch, also add:

- CAPTCHA/rate limiting at your edge/WAF
- stricter per-file size/type limits
- malware scanning/quarantine for uploaded files
- email confirmation
- password reset UI
- full report-management UI
- avatar upload UI
- richer admin user controls
- audit logs
- pagination
- server-side search function for large datasets
- production monitoring
- legal contact/takedown address

Uploaded resources must be files the uploader has permission to distribute.
