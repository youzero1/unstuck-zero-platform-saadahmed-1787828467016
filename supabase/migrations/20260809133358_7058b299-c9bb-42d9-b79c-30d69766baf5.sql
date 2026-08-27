
create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

drop policy if exists "Authenticated users can view profiles" on public.profiles;

create policy "Users can view their own profile"
on public.profiles for select to authenticated
using (id = auth.uid() or public.current_profile_role() = 'admin');

create or replace view public.public_profiles
with (security_invoker = off) as
select
  id, full_name, avatar_url, role, is_online, is_founding_dev,
  availability, tier, avg_rating, total_completed_jobs, bio, skills,
  specialties, hourly_rate, rating, total_sessions, years_experience,
  portfolio_url, github_url, timezone, dev_specialties,
  dev_github_username, created_at
from public.profiles;

grant select on public.public_profiles to authenticated, anon;
