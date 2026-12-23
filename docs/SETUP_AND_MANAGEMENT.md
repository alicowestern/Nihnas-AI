# Setup and management guide

## Environment variables

Copy `.env.example` to `.env.local` for Next.js development and provide values from the Supabase project settings:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public anon/publishable key. It is expected to be visible in browser code; database access must be protected by RLS.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only privileged key. Never expose it to browser code or commit it.
- `NEXT_PUBLIC_SITE_URL` — the current environment's site origin, e.g. `http://localhost:3000` or the deployed HTTPS origin.
- `INITIAL_FOUNDER_EMAIL` — email used only by the one-time Founder bootstrap script.

Production builds require `NEXT_PUBLIC_SITE_URL`; it is used to generate canonical metadata and the sitemap. See [deployment guide](DEPLOYMENT.md) for provider-specific configuration.

## Database and storage setup

Create a Supabase project and run the SQL files in `supabase/migrations/` in order:

1. [0001_initial_schema.sql](../supabase/migrations/0001_initial_schema.sql) creates tables, role enums, protections, RLS policies, and the `public-media` and `private-records` storage buckets.
2. [0002_seed_defaults.sql](../supabase/migrations/0002_seed_defaults.sql) seeds organization settings, learning themes, and founding team profiles.
3. [0003_table_grants.sql](../supabase/migrations/0003_table_grants.sql) grants PostgreSQL role privileges alongside RLS policies.
4. [0004_production_rate_limits_and_atomic_registrations.sql](../supabase/migrations/0004_production_rate_limits_and_atomic_registrations.sql) adds shared rate limiting and transactional registration capacity enforcement.
5. [0005_editor_workflow_guard.sql](../supabase/migrations/0005_editor_workflow_guard.sql) stops Content Editors from changing published or archived items.

Confirm `public-media` is public and `private-records` is private. Keep Supabase as the source of truth for application data and uploaded media regardless of hosting provider.

## Create the initial Founder account

There is no public admin signup page. Once the Supabase project and environment variables are configured, run:

```bash
node scripts/bootstrap-founder.mjs
```

The script verifies there is no Founder yet, prompts for account details, creates the Supabase Auth user and Founder record, and logs the bootstrap event. After signing in at `/admin/login`, the Founder can manage Administrator and Content Editor accounts under Users & Settings. Database and server checks protect the Founder role from ordinary deletion or downgrade.

## Roles and permissions

| Role | Capabilities | Restrictions |
| --- | --- | --- |
| Founder / Executive Lead | Full dashboard access, content, site settings, users, and roles. | Protected from deletion or downgrade through the UI and database triggers. |
| Administrator | Publishes and archives content; manages registrations, verified activity, and reports. | Cannot create, edit, or delete administrator users or roles. |
| Content Editor | Creates and edits drafts and submits them for review. | Cannot publish/archive or change published items, access private student registrations, edit verified metrics, or manage users. |

## Day-to-day administration

1. Sign in at `/admin/login` with a provisioned admin account.
2. In Users & Settings (`/admin/settings`), update the official logo, contact details, and site settings.
3. Content Editors prepare drafts and submit them for review. Administrators or the Founder publish or archive reviewed content.
4. Under Events, configure registration windows and capacity. Under Registrations, review submissions and export filtered CSV lists.
5. Use School Recognition to publish verified certificates, letters, and awards.
6. Manage confirmed partners under Partners, and the public About page under Website Pages (slug `about`).
7. Change your own password under My Password. Use “Forgot password?” on the sign-in page if you are locked out.
8. Record school visits and verified attendance under Schools & Activity, then review totals under Reports & Impact.

## Backups

- Enable Supabase automated backups or Point-in-Time Recovery and periodically verify restore access.
- Export important registration records before major changes.
- Keep an organization-controlled archive of original uploaded documents and media.

See [deployment guide](DEPLOYMENT.md) for Cloudflare and Vercel build and hosting instructions.
