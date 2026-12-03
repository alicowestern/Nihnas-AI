-- ============================================================================
-- ንሕናስ AI — Explicit PostgreSQL Role Grants for Supabase PostgREST Access
-- ============================================================================
-- Ensures anon, authenticated, and service_role hold the required table/sequence
-- privileges alongside the RLS policies defined in 0001_initial_schema.sql.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Service role (server-only routes & bootstrap scripts)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Authenticated admin sessions (restricted by RLS policies per role)
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Anonymous public readers (SELECT only on public-facing tables; private tables stay blocked)
GRANT SELECT ON TABLE
  public.site_settings,
  public.site_pages,
  public.programs,
  public.events,
  public.announcements,
  public.team_members,
  public.resources,
  public.gallery_items,
  public.partners,
  public.school_recognitions,
  public.impact_metrics
TO anon;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON SEQUENCES TO service_role;
