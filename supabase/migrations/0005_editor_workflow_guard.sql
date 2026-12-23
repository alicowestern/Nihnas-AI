-- Content editors may only change rows that are still draft or pending review.
-- 0001 checked only the new status, so an editor could take live content offline
-- by saving a published row as a draft. Triggers from 0001 keep using this function.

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
    IF TG_OP = 'UPDATE' AND OLD.status::text NOT IN ('draft', 'pending_review') THEN
      RAISE EXCEPTION 'Content Editors cannot change published or archived content.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
