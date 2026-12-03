# ንሕናስ AI — Setup, Deployment, Backups & Non-Technical Admin Guide

## 1. Environment Variables
Copy `.env.example` to `.env.local` and fill in the values from your Supabase Project (**Project Settings → API**):

- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL (`https://xxxx.supabase.co`).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase anon/publishable key.
- `SUPABASE_SERVICE_ROLE_KEY` — Server-only secret key (**never** expose to browser code or commit to git).
- `NEXT_PUBLIC_SITE_URL` — Public site URL (e.g. `https://nihnas-ai.org`).
- `INITIAL_FOUNDER_EMAIL` — Email used only by the one-time Founder setup script.

---

## 2. Database Setup & Migrations
1. Create a new Supabase project.
2. Open **SQL Editor** in the Supabase dashboard and run:
   - [0001_initial_schema.sql](file:///c:/Projects/Nihnas%20AI/supabase/migrations/0001_initial_schema.sql) — Creates all tables, role enums, founder protection triggers, content-editor workflow triggers, Row Level Security (RLS) policies, and `public-media` / `private-records` storage buckets.
   - [0002_seed_defaults.sql](file:///c:/Projects/Nihnas%20AI/supabase/migrations/0002_seed_defaults.sql) — Seeds default organization settings, three core proposal learning themes, and founding team profiles.
   - [0003_table_grants.sql](file:///c:/Projects/Nihnas%20AI/supabase/migrations/0003_table_grants.sql) — Grants explicit PostgreSQL role privileges (`anon`, `authenticated`, `service_role`) alongside RLS policies.
3. Confirm in **Storage** that:
   - `public-media` is **Public**.
   - `private-records` is **Private** (no public read access).

---

## 3. Creating the Initial Founder Account (Secure Bootstrap)
There is **no public admin signup page**. Create the initial Founder account once via terminal:

```bash
node scripts/bootstrap-founder.mjs
```

The script verifies no Founder exists yet, prompts for the Founder's email, full name, and a password (minimum 12 characters), creates the Supabase Auth user, registers them as `'founder'` in `public.admin_users`, and logs the bootstrap event in `audit_logs`.

After signing in at `/admin/login`, the Founder can create **Administrator** and **Content Editor** accounts under **Users & Settings** (`/admin/settings`). Database triggers and server checks prevent any ordinary admin action from deleting or downgrading the Founder role.

---

## 4. Roles & Permissions Summary
| Role | Capabilities | Restrictions |
| :--- | :--- | :--- |
| **Founder / Executive Lead** | Full access across all dashboard sections, site settings, admin users, and roles. | Protected from deletion or downgrade via UI and DB triggers. |
| **Administrator** | Publishes/archives pages, programs, events, announcements, team (max 5), school recognitions, resources, gallery; reviews/exports registrations; records school visits & verified impact metrics; views audit log & inquiries. | Cannot create, edit, or delete admin users or roles. |
| **Content Editor** | Creates and edits drafts for pages, programs, events, announcements, team, school recognitions, resources, and gallery; submits items for `Pending Review`. | Cannot publish/archive content, view private student registrations, edit verified impact metrics, or manage users. |

---

## 5. How to Manage the Website Without Coding
1. **Sign In**: Open `/admin/login` and sign in with your Founder, Administrator, or Content Editor credentials.
2. **Upload Official Logo & Hero Photo**: Go to **Users & Settings** (`/admin/settings`), upload the official ንሕናስ AI logo and hero photograph, update contact email/phone or hero wording, and click **Save Website Settings**. Public pages update immediately.
3. **Publish Content (`Draft → Pending Review → Published`)**:
   - Content Editors create items as **Draft** and move them to **Pending Review**.
   - Administrators or the Founder review them and change status to **Published** (or **Archived** to hide safely without breaking history).
   - Only **Published** items appear on the public website.
4. **Events & Student Registrations**:
   - Under **Events** (`/admin/events`), create an event, enable registration, set opening/closing dates and capacity, and add custom fields if needed.
   - Under **Registrations** (`/admin/registrations`), Administrators/Founder can approve, waitlist, or reject submissions and export filtered CSV attendance lists.
5. **School Recognition (`/admin/recognition`)**:
   - Post certificates of appreciation, recognition letters, and awards received from high schools and educational institutions for ንሕናስ AI's free student sessions.
   - Upload the certificate image or PDF, select the recognition type and date received, and publish it to appear on `/recognition`.
6. **Schools, Activity Records & Honest Reporting**:
   - Log every school visit, date, verified attendance total, and pre/post questionnaire feedback under **Schools & Activity** (`/admin/schools`).
   - Review real aggregated totals under **Reports & Impact** (`/admin/reports`), and explicitly publish verified metrics when ready.

---

## 6. Deployment & Backups
- **Deployment (Vercel or Node host)**:
  1. Push repository to GitHub (`.env.local` is ignored by `.gitignore`).
  2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in your hosting environment variables.
  3. Deploy (`pnpm run build` / `pnpm run start`).
- **Backups**:
  - Enable **Supabase Automated Daily Backups** (or Point-in-Time Recovery) in Supabase Project Settings → Database.
  - Export periodic CSV backups of `event_registrations` and run `pg_dump` or Supabase CLI backups before major updates.
  - Keep original copies of uploaded certificates and media files in an offline/organization archive.
