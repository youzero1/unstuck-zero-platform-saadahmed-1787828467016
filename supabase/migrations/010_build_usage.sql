-- Build usage tracking for rate limiting
create table if not exists build_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  function_name text not null
);

create index if not exists idx_build_usage_user_time on build_usage(user_id, created_at);

-- RLS
alter table build_usage enable row level security;

create policy "Users can view own usage" on build_usage
  for select using (auth.uid() = user_id);

-- Service role inserts (edge functions use service role key)
