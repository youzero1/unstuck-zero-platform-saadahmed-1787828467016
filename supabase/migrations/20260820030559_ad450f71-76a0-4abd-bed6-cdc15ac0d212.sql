REVOKE EXECUTE ON FUNCTION public.redeem_credit_code(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_create_credit_code(integer, integer, text, uuid, uuid, timestamptz, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_expire_credit_code(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_grant_ambassador_credits(uuid, integer, text, timestamptz) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_expire_ambassador_grant(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.ambassador_credits_remaining(uuid) FROM PUBLIC, anon;