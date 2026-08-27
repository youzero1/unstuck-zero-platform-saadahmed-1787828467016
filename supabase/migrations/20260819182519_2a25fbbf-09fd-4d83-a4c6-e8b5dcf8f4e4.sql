REVOKE EXECUTE ON FUNCTION public.award_ambassador_points(uuid, text, integer, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_ambassador_points(uuid, text, integer, text, uuid) TO service_role;
REVOKE EXECUTE ON FUNCTION public.current_ambassador_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_ambassador_id() TO authenticated, service_role;