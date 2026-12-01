-- ============================================================================
-- ንሕናስ AI — Initial PostgreSQL Schema, RBAC, RLS & Storage Configuration
-- ============================================================================
-- Run in Supabase SQL Editor or via Supabase CLI (`supabase db push`).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. ENUMS
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.admin_role AS ENUM ('founder', 'administrator', 'content_editor');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.content_status AS ENUM ('draft', 'pending_review', 'published', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.event_status AS ENUM (
    'draft',
    'pending_review',
    'published',
    'completed',
    'cancelled',
    'archived'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.registration_status AS ENUM ('pending', 'approved', 'rejected', 'waitlisted');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.inquiry_status AS ENUM ('new', 'reviewed', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 2. ADMIN USERS & ROLE HELPERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role public.admin_role NOT NULL DEFAULT 'content_editor',
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Protect founder role from deletion, deactivation, or downgrade
CREATE OR REPLACE FUNCTION public.protect_founder_account()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.role = 'founder' THEN
      RAISE EXCEPTION 'Founder account cannot be removed through admin actions.';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.role = 'founder' AND (NEW.role <> 'founder' OR NEW.is_active = false) THEN
      RAISE EXCEPTION 'Founder role cannot be downgraded or deactivated.';
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_founder ON public.admin_users;
CREATE TRIGGER trg_protect_founder
  BEFORE UPDATE OR DELETE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.protect_founder_account();

-- Role helper functions (SECURITY DEFINER, safe search_path)
CREATE OR REPLACE FUNCTION public.get_my_admin_role()
RETURNS public.admin_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.admin_users
  WHERE id = auth.uid() AND is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.get_my_admin_role() IS NOT NULL;
$$;

CREATE OR REPLACE FUNCTION public.is_founder()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.get_my_admin_role() = 'founder';
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_founder()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.get_my_admin_role() IN ('founder', 'administrator');
$$;

-- ----------------------------------------------------------------------------
-- 3. SITE SETTINGS & EDITABLE WEBSITE PAGES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'default',
  organization_name text NOT NULL DEFAULT 'ንሕናስ AI',
  tagline text NOT NULL DEFAULT 'Born to Use AI. Ready to Shape the Future.',
  subtitle text NOT NULL DEFAULT 'AI Literacy & Digital Empowerment Initiative',
  location text NOT NULL DEFAULT 'Mekelle, Tigray, Ethiopia',
  expansion_note text NOT NULL,
  educational_notice text NOT NULL,
  official_email text NOT NULL,
  official_phone text,
  social_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  logo_path text,
  hero_eyebrow text NOT NULL,
  hero_headline text NOT NULL,
  hero_supporting_text text NOT NULL,
  hero_image_path text,
  pilot_plan_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.site_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  eyebrow text,
  summary text NOT NULL,
  body_sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  status public.content_status NOT NULL DEFAULT 'draft',
  updated_by uuid REFERENCES auth.users(id),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_pages_updated_at ON public.site_pages;
CREATE TRIGGER trg_site_pages_updated_at
  BEFORE UPDATE ON public.site_pages
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 4. PROGRAMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  theme_label text NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  audience text NOT NULL DEFAULT 'Grade 9–12 High-School Students',
  outcomes jsonb NOT NULL DEFAULT '[]'::jsonb,
  image_path text,
  display_order integer NOT NULL DEFAULT 1,
  status public.content_status NOT NULL DEFAULT 'draft',
  updated_by uuid REFERENCES auth.users(id),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_programs_updated_at ON public.programs;
CREATE TRIGGER trg_programs_updated_at
  BEFORE UPDATE ON public.programs
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 5. EVENTS & PRIVATE REGISTRATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  full_details text NOT NULL,
  category text NOT NULL,
  banner_image_path text,
  event_date date,
  start_time text,
  end_time text,
  venue text NOT NULL,
  target_audience text NOT NULL DEFAULT 'Grade 9–12 High-School Students',
  registration_opens_at timestamptz,
  registration_closes_at timestamptz,
  capacity integer CHECK (capacity IS NULL OR capacity > 0),
  registration_enabled boolean NOT NULL DEFAULT false,
  custom_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  status public.event_status NOT NULL DEFAULT 'draft',
  created_by uuid REFERENCES auth.users(id),
  updated_by uuid REFERENCES auth.users(id),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  student_full_name text NOT NULL,
  grade_level text NOT NULL,
  school_name text NOT NULL,
  contact_email text,
  contact_phone text,
  parent_guardian_contact text,
  consent_confirmed boolean NOT NULL DEFAULT false,
  custom_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  dedupe_key text NOT NULL,
  submission_status public.registration_status NOT NULL DEFAULT 'pending',
  reviewer_notes text,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_event_registration_dedupe UNIQUE (event_id, dedupe_key),
  CONSTRAINT chk_consent_required CHECK (consent_confirmed = true)
);

DROP TRIGGER IF EXISTS trg_event_registrations_updated_at ON public.event_registrations;
CREATE TRIGGER trg_event_registrations_updated_at
  BEFORE UPDATE ON public.event_registrations
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 6. ANNOUNCEMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text NOT NULL,
  body text NOT NULL,
  category text NOT NULL,
  image_path text,
  attachment_path text,
  attachment_name text,
  location text,
  related_event_id uuid REFERENCES public.events(id) ON DELETE SET NULL,
  registration_link text,
  status public.content_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_by uuid REFERENCES auth.users(id),
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_announcements_updated_at ON public.announcements;
CREATE TRIGGER trg_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 7. PUBLIC TEAM PROFILES (MAX 5 NON-ARCHIVED PROFILES)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  role_title text NOT NULL,
  short_bio text NOT NULL,
  photo_path text,
  skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  social_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  display_order integer NOT NULL DEFAULT 1,
  status public.content_status NOT NULL DEFAULT 'draft',
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_team_members_updated_at ON public.team_members;
CREATE TRIGGER trg_team_members_updated_at
  BEFORE UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.enforce_max_five_team_profiles()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  active_count integer;
BEGIN
  IF NEW.status <> 'archived' THEN
    SELECT COUNT(*) INTO active_count
    FROM public.team_members
    WHERE status <> 'archived'
      AND (TG_OP = 'INSERT' OR id <> NEW.id);

    IF active_count >= 5 THEN
      RAISE EXCEPTION 'Public founding team supports a maximum of 5 non-archived profiles initially.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_max_five_team_profiles ON public.team_members;
CREATE TRIGGER trg_max_five_team_profiles
  BEFORE INSERT OR UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.enforce_max_five_team_profiles();

-- ----------------------------------------------------------------------------
-- 8. RESOURCES & GALLERY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  theme_category text NOT NULL,
  resource_type text NOT NULL,
  audience text NOT NULL DEFAULT 'Grade 9–12 Students',
  file_path text,
  external_url text,
  status public.content_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_resources_updated_at ON public.resources;
CREATE TRIGGER trg_resources_updated_at
  BEFORE UPDATE ON public.resources
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  caption text NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video')),
  media_path text,
  external_video_url text,
  activity_date date,
  location text,
  status public.content_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_gallery_items_updated_at ON public.gallery_items;
CREATE TRIGGER trg_gallery_items_updated_at
  BEFORE UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 9. CERTIFICATES (PRIVATE FILE & METADATA, MINIMAL PUBLIC VERIFICATION RPC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_number text NOT NULL UNIQUE,
  recipient_name text NOT NULL,
  certificate_title text NOT NULL,
  program_or_event text NOT NULL,
  issue_date date NOT NULL,
  file_path text,
  is_file_public boolean NOT NULL DEFAULT false,
  is_revoked boolean NOT NULL DEFAULT false,
  status public.content_status NOT NULL DEFAULT 'published',
  issued_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Public verification function returns ONLY minimum verification fields (no listing, no private file path unless explicitly public)
CREATE OR REPLACE FUNCTION public.verify_certificate_by_number(p_certificate_number text)
RETURNS TABLE (
  valid boolean,
  certificate_number text,
  certificate_title text,
  recipient_name text,
  program_or_event text,
  issue_date date,
  status_label text,
  public_file_path text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    (c.status = 'published' AND c.is_revoked = false) AS valid,
    c.certificate_number,
    c.certificate_title,
    c.recipient_name,
    c.program_or_event,
    c.issue_date,
    CASE
      WHEN c.is_revoked THEN 'Revoked'
      WHEN c.status = 'published' THEN 'Valid'
      ELSE 'Unavailable'
    END AS status_label,
    CASE
      WHEN c.status = 'published' AND c.is_revoked = false AND c.is_file_public = true THEN c.file_path
      ELSE NULL
    END AS public_file_path
  FROM public.certificates c
  WHERE upper(trim(c.certificate_number)) = upper(trim(p_certificate_number))
    AND c.status = 'published'
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.verify_certificate_by_number(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate_by_number(text) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 10. PARTNERS, SCHOOLS & ACTIVITY RECORDS, IMPACT REPORTS, CONTACT, AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  partner_type text NOT NULL,
  description text,
  website_url text,
  logo_path text,
  display_order integer NOT NULL DEFAULT 1,
  status public.content_status NOT NULL DEFAULT 'draft',
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_partners_updated_at ON public.partners;
CREATE TRIGGER trg_partners_updated_at
  BEFORE UPDATE ON public.partners
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.schools_activity_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_name text NOT NULL,
  city_or_zone text NOT NULL DEFAULT 'Mekelle',
  session_date date NOT NULL,
  session_topic text NOT NULL,
  target_grade_range text NOT NULL DEFAULT 'Grade 9–12',
  attendance_total integer NOT NULL DEFAULT 0 CHECK (attendance_total >= 0),
  activity_report text NOT NULL,
  pre_session_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  post_session_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  feedback_summary text,
  is_archived boolean NOT NULL DEFAULT false,
  recorded_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_schools_activity_updated_at ON public.schools_activity_records;
CREATE TRIGGER trg_schools_activity_updated_at
  BEFORE UPDATE ON public.schools_activity_records
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.impact_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_key text NOT NULL UNIQUE,
  label text NOT NULL,
  recorded_value text NOT NULL,
  target_value text,
  notes text,
  is_published boolean NOT NULL DEFAULT false,
  verified_by uuid REFERENCES auth.users(id),
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_impact_metrics_updated_at ON public.impact_metrics;
CREATE TRIGGER trg_impact_metrics_updated_at
  BEFORE UPDATE ON public.impact_metrics
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL,
  contact_info text NOT NULL,
  organization text,
  inquiry_type text NOT NULL,
  message text NOT NULL,
  status public.inquiry_status NOT NULL DEFAULT 'new',
  admin_notes text,
  handled_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_contact_messages_updated_at ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id),
  actor_email text,
  actor_role public.admin_role,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 11. CONTENT EDITOR WORKFLOW ENFORCEMENT TRIGGER
-- Content editors can prepare/edit drafts and submit for pending_review,
-- but cannot directly set status to published/archived/completed/cancelled.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_editor_workflow()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.admin_role;
BEGIN
  IF auth.uid() IS NULL THEN
    -- Service role / migration runs bypass interactive user check
    RETURN NEW;
  END IF;

  v_role := public.get_my_admin_role();

  IF v_role = 'content_editor' THEN
    IF NEW.status::text NOT IN ('draft', 'pending_review') THEN
      RAISE EXCEPTION 'Content Editors can only save Draft or Pending Review status.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_editor_workflow_pages ON public.site_pages;
CREATE TRIGGER trg_editor_workflow_pages BEFORE INSERT OR UPDATE ON public.site_pages
  FOR EACH ROW EXECUTE FUNCTION public.enforce_editor_workflow();

DROP TRIGGER IF EXISTS trg_editor_workflow_programs ON public.programs;
CREATE TRIGGER trg_editor_workflow_programs BEFORE INSERT OR UPDATE ON public.programs
  FOR EACH ROW EXECUTE FUNCTION public.enforce_editor_workflow();

DROP TRIGGER IF EXISTS trg_editor_workflow_events ON public.events;
CREATE TRIGGER trg_editor_workflow_events BEFORE INSERT OR UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.enforce_editor_workflow();

DROP TRIGGER IF EXISTS trg_editor_workflow_announcements ON public.announcements;
CREATE TRIGGER trg_editor_workflow_announcements BEFORE INSERT OR UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.enforce_editor_workflow();

DROP TRIGGER IF EXISTS trg_editor_workflow_team ON public.team_members;
CREATE TRIGGER trg_editor_workflow_team BEFORE INSERT OR UPDATE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.enforce_editor_workflow();

DROP TRIGGER IF EXISTS trg_editor_workflow_resources ON public.resources;
CREATE TRIGGER trg_editor_workflow_resources BEFORE INSERT OR UPDATE ON public.resources
  FOR EACH ROW EXECUTE FUNCTION public.enforce_editor_workflow();

DROP TRIGGER IF EXISTS trg_editor_workflow_gallery ON public.gallery_items;
CREATE TRIGGER trg_editor_workflow_gallery BEFORE INSERT OR UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.enforce_editor_workflow();

-- ----------------------------------------------------------------------------
-- 12. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools_activity_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- admin_users: self-read + founder full control
DROP POLICY IF EXISTS "admin_users_select" ON public.admin_users;
CREATE POLICY "admin_users_select" ON public.admin_users
  FOR SELECT USING (public.is_founder() OR (auth.uid() = id AND is_active = true));

DROP POLICY IF EXISTS "admin_users_founder_manage" ON public.admin_users;
CREATE POLICY "admin_users_founder_manage" ON public.admin_users
  FOR ALL USING (public.is_founder()) WITH CHECK (public.is_founder());

-- site_settings: public read, admin/founder write
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read" ON public.site_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "site_settings_admin_write" ON public.site_settings;
CREATE POLICY "site_settings_admin_write" ON public.site_settings
  FOR ALL USING (public.is_admin_or_founder()) WITH CHECK (public.is_admin_or_founder());

-- Public content tables (site_pages, programs, announcements, team_members, resources, gallery_items, partners)
DROP POLICY IF EXISTS "site_pages_read" ON public.site_pages;
CREATE POLICY "site_pages_read" ON public.site_pages
  FOR SELECT USING (status = 'published' OR public.is_active_admin());
DROP POLICY IF EXISTS "site_pages_insert" ON public.site_pages;
CREATE POLICY "site_pages_insert" ON public.site_pages
  FOR INSERT WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "site_pages_update" ON public.site_pages;
CREATE POLICY "site_pages_update" ON public.site_pages
  FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "site_pages_delete" ON public.site_pages;
CREATE POLICY "site_pages_delete" ON public.site_pages
  FOR DELETE USING (public.is_admin_or_founder());

DROP POLICY IF EXISTS "programs_read" ON public.programs;
CREATE POLICY "programs_read" ON public.programs
  FOR SELECT USING (status = 'published' OR public.is_active_admin());
DROP POLICY IF EXISTS "programs_insert" ON public.programs;
CREATE POLICY "programs_insert" ON public.programs
  FOR INSERT WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "programs_update" ON public.programs;
CREATE POLICY "programs_update" ON public.programs
  FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "programs_delete" ON public.programs;
CREATE POLICY "programs_delete" ON public.programs
  FOR DELETE USING (public.is_admin_or_founder());

DROP POLICY IF EXISTS "events_read" ON public.events;
CREATE POLICY "events_read" ON public.events
  FOR SELECT USING (status IN ('published', 'completed', 'cancelled') OR public.is_active_admin());
DROP POLICY IF EXISTS "events_insert" ON public.events;
CREATE POLICY "events_insert" ON public.events
  FOR INSERT WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "events_update" ON public.events;
CREATE POLICY "events_update" ON public.events
  FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "events_delete" ON public.events;
CREATE POLICY "events_delete" ON public.events
  FOR DELETE USING (public.is_admin_or_founder());

DROP POLICY IF EXISTS "announcements_read" ON public.announcements;
CREATE POLICY "announcements_read" ON public.announcements
  FOR SELECT USING (status = 'published' OR public.is_active_admin());
DROP POLICY IF EXISTS "announcements_insert" ON public.announcements;
CREATE POLICY "announcements_insert" ON public.announcements
  FOR INSERT WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "announcements_update" ON public.announcements;
CREATE POLICY "announcements_update" ON public.announcements
  FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "announcements_delete" ON public.announcements;
CREATE POLICY "announcements_delete" ON public.announcements
  FOR DELETE USING (public.is_admin_or_founder());

DROP POLICY IF EXISTS "team_members_read" ON public.team_members;
CREATE POLICY "team_members_read" ON public.team_members
  FOR SELECT USING (status = 'published' OR public.is_active_admin());
DROP POLICY IF EXISTS "team_members_insert" ON public.team_members;
CREATE POLICY "team_members_insert" ON public.team_members
  FOR INSERT WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "team_members_update" ON public.team_members;
CREATE POLICY "team_members_update" ON public.team_members
  FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "team_members_delete" ON public.team_members;
CREATE POLICY "team_members_delete" ON public.team_members
  FOR DELETE USING (public.is_admin_or_founder());

DROP POLICY IF EXISTS "resources_read" ON public.resources;
CREATE POLICY "resources_read" ON public.resources
  FOR SELECT USING (status = 'published' OR public.is_active_admin());
DROP POLICY IF EXISTS "resources_insert" ON public.resources;
CREATE POLICY "resources_insert" ON public.resources
  FOR INSERT WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "resources_update" ON public.resources;
CREATE POLICY "resources_update" ON public.resources
  FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "resources_delete" ON public.resources;
CREATE POLICY "resources_delete" ON public.resources
  FOR DELETE USING (public.is_admin_or_founder());

DROP POLICY IF EXISTS "gallery_items_read" ON public.gallery_items;
CREATE POLICY "gallery_items_read" ON public.gallery_items
  FOR SELECT USING (status = 'published' OR public.is_active_admin());
DROP POLICY IF EXISTS "gallery_items_insert" ON public.gallery_items;
CREATE POLICY "gallery_items_insert" ON public.gallery_items
  FOR INSERT WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "gallery_items_update" ON public.gallery_items;
CREATE POLICY "gallery_items_update" ON public.gallery_items
  FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());
DROP POLICY IF EXISTS "gallery_items_delete" ON public.gallery_items;
CREATE POLICY "gallery_items_delete" ON public.gallery_items
  FOR DELETE USING (public.is_admin_or_founder());

DROP POLICY IF EXISTS "partners_read" ON public.partners;
CREATE POLICY "partners_read" ON public.partners
  FOR SELECT USING (status = 'published' OR public.is_admin_or_founder());
DROP POLICY IF EXISTS "partners_manage" ON public.partners;
CREATE POLICY "partners_manage" ON public.partners
  FOR ALL USING (public.is_admin_or_founder()) WITH CHECK (public.is_admin_or_founder());

-- Private student registrations: strictly Founder + Administrator ONLY (no public read, no content_editor read)
-- Public registrations are inserted by validated Next.js server Route Handlers using service_role.
DROP POLICY IF EXISTS "registrations_admin_only" ON public.event_registrations;
CREATE POLICY "registrations_admin_only" ON public.event_registrations
  FOR ALL USING (public.is_admin_or_founder()) WITH CHECK (public.is_admin_or_founder());

-- Certificates: strictly Founder + Administrator ONLY (public verifies via verify_certificate_by_number RPC)
DROP POLICY IF EXISTS "certificates_admin_only" ON public.certificates;
CREATE POLICY "certificates_admin_only" ON public.certificates
  FOR ALL USING (public.is_admin_or_founder()) WITH CHECK (public.is_admin_or_founder());

-- Schools, activity records & verified impact metrics: Founder + Administrator write; public reads ONLY verified published metrics
DROP POLICY IF EXISTS "schools_records_admin_only" ON public.schools_activity_records;
CREATE POLICY "schools_records_admin_only" ON public.schools_activity_records
  FOR ALL USING (public.is_admin_or_founder()) WITH CHECK (public.is_admin_or_founder());

DROP POLICY IF EXISTS "impact_metrics_read" ON public.impact_metrics;
CREATE POLICY "impact_metrics_read" ON public.impact_metrics
  FOR SELECT USING ((is_published = true AND verified_by IS NOT NULL) OR public.is_active_admin());
DROP POLICY IF EXISTS "impact_metrics_admin_write" ON public.impact_metrics;
CREATE POLICY "impact_metrics_admin_write" ON public.impact_metrics
  FOR ALL USING (public.is_admin_or_founder()) WITH CHECK (public.is_admin_or_founder());

-- Contact messages: Founder + Administrator ONLY (inserted via validated Next.js API route)
DROP POLICY IF EXISTS "contact_messages_admin_only" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_only" ON public.contact_messages
  FOR ALL USING (public.is_admin_or_founder()) WITH CHECK (public.is_admin_or_founder());

-- Audit logs: Founder + Administrator read; active admins insert own action rows
DROP POLICY IF EXISTS "audit_logs_admin_read" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_read" ON public.audit_logs
  FOR SELECT USING (public.is_admin_or_founder());
DROP POLICY IF EXISTS "audit_logs_admin_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_insert" ON public.audit_logs
  FOR INSERT WITH CHECK (public.is_active_admin() AND actor_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 13. SUPABASE STORAGE BUCKETS & POLICIES
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'public-media',
    'public-media',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf', 'video/mp4', 'video/webm']
  ),
  (
    'private-records',
    'private-records',
    false,
    10485760,
    ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_media_public_read" ON storage.objects;
CREATE POLICY "public_media_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'public-media');

DROP POLICY IF EXISTS "public_media_admin_upload" ON storage.objects;
CREATE POLICY "public_media_admin_upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'public-media' AND public.is_active_admin());

DROP POLICY IF EXISTS "public_media_admin_update" ON storage.objects;
CREATE POLICY "public_media_admin_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'public-media' AND public.is_active_admin());

DROP POLICY IF EXISTS "public_media_admin_delete" ON storage.objects;
CREATE POLICY "public_media_admin_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'public-media' AND public.is_admin_or_founder());

DROP POLICY IF EXISTS "private_records_admin_only" ON storage.objects;
CREATE POLICY "private_records_admin_only" ON storage.objects
  FOR ALL
  USING (bucket_id = 'private-records' AND public.is_admin_or_founder())
  WITH CHECK (bucket_id = 'private-records' AND public.is_admin_or_founder());
