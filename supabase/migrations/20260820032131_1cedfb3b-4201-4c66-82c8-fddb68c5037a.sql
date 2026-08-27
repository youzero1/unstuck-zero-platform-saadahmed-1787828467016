DROP FUNCTION IF EXISTS public.event_rsvp_insights(uuid);

CREATE OR REPLACE FUNCTION public.event_rsvp_insights(p_event_id uuid)
 RETURNS TABLE(rsvp_id uuid, name text, email text, note text, rsvp_at timestamp with time zone, has_account boolean, account_created_at timestamp with time zone, account_age_days integer, credits_balance integer, credits_used integer, events_registered integer, events_attended integer, codes_redeemed jsonb, projects jsonb)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_ambassador uuid;
BEGIN
  SELECT e.ambassador_id INTO v_ambassador FROM public.ambassador_events e WHERE e.id = p_event_id;
  IF v_ambassador IS NULL THEN
    RAISE EXCEPTION 'Event not found';
  END IF;

  IF NOT (
    public.current_profile_role() = 'admin'
    OR EXISTS (SELECT 1 FROM public.ambassadors a WHERE a.id = v_ambassador AND a.user_id = auth.uid())
  ) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  RETURN QUERY
  SELECT
    r.id,
    r.name,
    r.email,
    r.note,
    r.created_at,
    (u.id IS NOT NULL) AS has_account,
    u.created_at,
    CASE WHEN u.id IS NULL THEN NULL
         ELSE GREATEST(0, EXTRACT(DAY FROM (now() - u.created_at))::int) END,
    p.credits,
    COALESCE((
      SELECT SUM(CASE WHEN t.amount < 0 THEN -t.amount ELSE 0 END)::int
      FROM public.transactions t WHERE t.user_id = u.id
    ), 0),
    COALESCE((
      SELECT COUNT(DISTINCT r2.event_id)::int
      FROM public.event_rsvps r2
      WHERE lower(r2.email) = lower(r.email)
        AND r2.status <> 'cancelled'
    ), 0),
    COALESCE((
      SELECT COUNT(DISTINCT r3.event_id)::int
      FROM public.event_rsvps r3
      JOIN public.ambassador_events e3 ON e3.id = r3.event_id
      WHERE lower(r3.email) = lower(r.email)
        AND r3.status <> 'cancelled'
        AND COALESCE(e3.ends_at, e3.starts_at) < now()
    ), 0),
    COALESCE((
      SELECT jsonb_agg(jsonb_build_object('code', c.code, 'credits', cr.credits, 'redeemed_at', cr.created_at)
                       ORDER BY cr.created_at DESC)
      FROM public.credit_code_redemptions cr
      JOIN public.credit_codes c ON c.id = cr.code_id
      WHERE cr.user_id = u.id
    ), '[]'::jsonb),
    COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
               'id', pr.id, 'name', pr.name, 'slug', pr.slug,
               'visibility', pr.visibility, 'published_at', pr.published_at,
               'preview_url', pr.preview_url, 'deployed_url', pr.deployed_url,
               'updated_at', pr.updated_at)
             ORDER BY pr.updated_at DESC)
      FROM public.projects pr WHERE pr.owner_id = u.id
    ), '[]'::jsonb)
  FROM public.event_rsvps r
  LEFT JOIN auth.users u ON lower(u.email) = lower(r.email)
  LEFT JOIN public.profiles p ON p.id = u.id
  WHERE r.event_id = p_event_id
  ORDER BY r.created_at DESC;
END;
$function$;