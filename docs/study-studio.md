# Study Studio

Self-serve field research: templates, your own field team, an offline field app, automatic quality checks, review, graded reports.

## Routes

| Route | Who | What |
|---|---|---|
| `/studio` | Owners, editors, reviewers | Studies, builder, places and team, live, review, report |
| `/studio/team`, `/studio/plans` | Workspace | Field agents, members, plans |
| `/f`, `/f/join/[token]`, `/f/s/[id]` | Field agents | Offline field app (installable, works with no signal) |
| `/check`, `/check/[code]` | Anyone | Verify a field researcher's badge |
| `/r/[token]` | Anyone with the link | Shared report: totals and quotes only |

## Setup

1. Create a Supabase project (London region is closest to Lagos).
2. Run `supabase/migrations/*.sql` in order in the SQL editor.
3. Authentication: enable Email (OTP) and **Anonymous sign-ins** (field agents). Set Site URL to `https://www.useeri.com` and add `https://www.useeri.com/studio/auth/callback` to redirect URLs.
4. Email template "Magic link": include `{{ .Token }}` so people can type the code as well as tap the link.
5. Vercel env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key). Never the service role key.

## Security model

- Every table has row-level security. Workspaces are isolated in the database, not just in the app.
- Field agents sign in anonymously through a one-time invite link bound to one phone; they can only insert interviews for places they are assigned to, and can never edit them after sending.
- Quality checks, plan limits and versioning run in database triggers, so the client cannot skip them.
- Evidence lives in a private bucket, read only through short-lived signed links.
- Shared reports and badge checks go through narrow security-definer functions that return no phone numbers or contacts.
