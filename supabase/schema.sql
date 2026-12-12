create extension if not exists pgcrypto;
create table if not exists public.transactions (
 id uuid primary key default gen_random_uuid(),
 recipient text not null,
 amount numeric(14,2) not null check (amount > 0),
 currency text not null default 'ETB',
 note text default '',
 status text not null default 'demo-completed',
 mode text not null default 'demo',
 created_at timestamptz not null default now()
);
alter table public.transactions enable row level security;
-- Access is performed by the server using the service role key. Do not expose that key.
-- Add user_id and user-scoped policies before using this table for multi-user production data.