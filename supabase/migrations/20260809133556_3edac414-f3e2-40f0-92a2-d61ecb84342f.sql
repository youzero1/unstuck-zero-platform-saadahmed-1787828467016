
drop policy if exists "Anyone can verify a receipt by its public id" on public.verification_receipts;
drop policy if exists "Certificates are publicly readable" on public.security_certificates;

create policy "Participants can view their certificate"
on public.security_certificates for select to authenticated
using (
  exists (
    select 1 from public.work_packs wp
    where wp.session_id = security_certificates.session_id
      and (auth.uid() = wp.client_id or auth.uid() = wp.developer_id)
  )
);

create or replace function public.get_public_certificate(p_public_id text)
returns setof public.security_certificates
language sql
stable
security definer
set search_path = public
as $$
  select * from public.security_certificates
  where public_id = upper(btrim(p_public_id))
    and revoked_at is null
  limit 1
$$;

revoke all on function public.get_public_certificate(text) from public;
grant execute on function public.get_public_certificate(text) to anon, authenticated;
