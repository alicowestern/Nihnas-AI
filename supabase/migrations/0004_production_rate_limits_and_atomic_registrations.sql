-- Shared, privacy-preserving rate limits and serialized event registration.

CREATE TABLE IF NOT EXISTS public.api_rate_limit_windows (
  scope text NOT NULL CHECK (length(scope) BETWEEN 1 AND 40),
  identifier_hash text NOT NULL CHECK (identifier_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz NOT NULL,
  request_count integer NOT NULL CHECK (request_count > 0),
  PRIMARY KEY (scope, identifier_hash)
);

ALTER TABLE public.api_rate_limit_windows ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.api_rate_limit_windows FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.api_rate_limit_windows TO service_role;

CREATE OR REPLACE FUNCTION public.consume_api_rate_limit(
  p_scope text,
  p_identifier_hash text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS TABLE (allowed boolean, remaining integer, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_window_start timestamptz;
  v_count integer;
BEGIN
  IF p_scope IS NULL OR length(p_scope) NOT BETWEEN 1 AND 40
    OR p_identifier_hash IS NULL OR p_identifier_hash !~ '^[0-9a-f]{64}$'
    OR p_limit IS NULL OR p_limit < 1
    OR p_window_seconds IS NULL OR p_window_seconds < 1 THEN
    RAISE EXCEPTION 'Invalid rate limit parameters';
  END IF;

  v_window_start := to_timestamp(
    floor(extract(epoch FROM v_now) / p_window_seconds) * p_window_seconds
  );

  INSERT INTO public.api_rate_limit_windows AS limits (
    scope, identifier_hash, window_started_at, request_count
  ) VALUES (
    p_scope, p_identifier_hash, v_window_start, 1
  )
  ON CONFLICT (scope, identifier_hash) DO UPDATE
    SET window_started_at = EXCLUDED.window_started_at,
        request_count = CASE
          WHEN limits.window_started_at = EXCLUDED.window_started_at
            THEN LEAST(limits.request_count + 1, p_limit + 1)
          ELSE 1
        END
  RETURNING request_count INTO v_count;

  IF random() < 0.01 THEN
    DELETE FROM public.api_rate_limit_windows
    WHERE window_started_at < v_now - interval '1 day';
  END IF;

  RETURN QUERY SELECT
    v_count <= p_limit,
    greatest(0, p_limit - v_count),
    CASE WHEN v_count <= p_limit THEN 0 ELSE greatest(
      1,
      ceil(extract(epoch FROM (v_window_start + make_interval(secs => p_window_seconds) - v_now)))::integer
    ) END;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_api_rate_limit(text, text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(text, text, integer, integer)
  TO service_role;

CREATE OR REPLACE FUNCTION public.create_event_registration(
  p_event_id uuid,
  p_student_full_name text,
  p_grade_level text,
  p_school_name text,
  p_contact_email text,
  p_contact_phone text,
  p_parent_guardian_contact text,
  p_custom_answers jsonb,
  p_dedupe_key text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_active_count bigint;
  v_submission_status public.registration_status := 'pending';
  v_registration_id uuid;
BEGIN
  -- Serializing by event row makes the capacity check and insert one transaction.
  SELECT * INTO v_event
  FROM public.events
  WHERE id = p_event_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'event_not_found');
  END IF;
  IF v_event.status <> 'published' OR NOT v_event.registration_enabled THEN
    RETURN jsonb_build_object('error', 'registration_closed');
  END IF;
  IF v_event.registration_opens_at IS NOT NULL AND v_event.registration_opens_at > clock_timestamp() THEN
    RETURN jsonb_build_object('error', 'registration_not_open');
  END IF;
  IF v_event.registration_closes_at IS NOT NULL AND v_event.registration_closes_at < clock_timestamp() THEN
    RETURN jsonb_build_object('error', 'registration_closed');
  END IF;

  IF v_event.capacity IS NOT NULL THEN
    SELECT count(*) INTO v_active_count
    FROM public.event_registrations
    WHERE event_id = v_event.id
      AND submission_status IN ('pending', 'approved');

    IF v_active_count >= v_event.capacity THEN
      v_submission_status := 'waitlisted';
    END IF;
  END IF;

  INSERT INTO public.event_registrations (
    event_id,
    student_full_name,
    grade_level,
    school_name,
    contact_email,
    contact_phone,
    parent_guardian_contact,
    consent_confirmed,
    custom_answers,
    dedupe_key,
    submission_status
  ) VALUES (
    p_event_id,
    p_student_full_name,
    p_grade_level,
    p_school_name,
    p_contact_email,
    p_contact_phone,
    p_parent_guardian_contact,
    true,
    coalesce(p_custom_answers, '{}'::jsonb),
    p_dedupe_key,
    v_submission_status
  )
  RETURNING id INTO v_registration_id;

  RETURN jsonb_build_object(
    'id', v_registration_id,
    'submission_status', v_submission_status
  );
EXCEPTION
  WHEN unique_violation THEN
    RETURN jsonb_build_object('error', 'duplicate_registration');
END;
$$;

REVOKE ALL ON FUNCTION public.create_event_registration(
  uuid, text, text, text, text, text, text, jsonb, text
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_event_registration(
  uuid, text, text, text, text, text, text, jsonb, text
) TO service_role;
