-- Cartomante schema. Users are handled by Supabase Auth.

create table if not exists readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  personality text not null,            -- 'veggente' | 'analyst' | 'blunt'
  spread text not null,                 -- 'single' | 'three' | 'celtic'
  status text default 'active',         -- 'active' | 'complete'
  opening_context text,                 -- what user shared before first card
  messages jsonb default '[]'::jsonb,   -- full conversation array
  drawn_cards jsonb default '[]'::jsonb, -- [{card, reversed, position, interpretation}]
  synthesis text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

-- Credits (for future payment gating)
create table if not exists user_credits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  credits integer default 0,
  updated_at timestamptz default now()
);

-- RLS
alter table readings enable row level security;
drop policy if exists "Users see own readings" on readings;
create policy "Users see own readings" on readings
  for all using (auth.uid() = user_id);

alter table user_credits enable row level security;
drop policy if exists "Users see own credits" on user_credits;
create policy "Users see own credits" on user_credits
  for all using (auth.uid() = user_id);
