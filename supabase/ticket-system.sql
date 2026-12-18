-- KaaniPek ticket system
-- Run this script once in Supabase Dashboard > SQL Editor.
-- Public users can create tickets and read only status metadata by an unguessable reference.
-- Contact details and message content remain private behind RLS.

create table if not exists public.tickets (
    id uuid primary key default gen_random_uuid(),
    ticket_number text not null unique,
    name text not null,
    email text not null,
    category text not null check (category in ('internship', 'collaboration', 'technical', 'general')),
    priority text not null check (priority in ('normal', 'high', 'low')),
    message text not null,
    status text not null default 'received' check (status in ('received', 'in_progress', 'resolved', 'closed')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists tickets_created_at_idx on public.tickets (created_at desc);
create index if not exists tickets_status_idx on public.tickets (status);

alter table public.tickets enable row level security;

drop policy if exists "Ticket admin can manage records" on public.tickets;
create policy "Ticket admin can manage records"
on public.tickets
for all
to authenticated
using (auth.uid() = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check (auth.uid() = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);

revoke all on public.tickets from anon, authenticated;
grant select, insert, update, delete on public.tickets to authenticated;
grant select, insert on public.tickets to service_role;

create or replace function public.set_ticket_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists tickets_set_updated_at on public.tickets;
create trigger tickets_set_updated_at
before update on public.tickets
for each row execute function public.set_ticket_updated_at();

-- Public ticket creation and status lookup are handled by
-- supabase/functions/submit-ticket/index.ts. Do not expose direct ticket RPCs.
-- Apply supabase/migrations/20261218_security_hardening.sql after this schema
-- to install the private rate-limit store and service-role-only RPC.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists private.ticket_rate_limits (
    ip_hash text primary key check (ip_hash ~ '^[a-f0-9]{64}$'),
    window_started_at timestamptz not null default now(),
    request_count integer not null default 0 check (request_count >= 0)
);
alter table private.ticket_rate_limits enable row level security;
revoke all on private.ticket_rate_limits from public, anon, authenticated;
grant all on private.ticket_rate_limits to service_role;

create or replace function public.consume_ticket_rate_limit(
    p_ip_hash text,
    p_max_requests integer default 5,
    p_window_seconds integer default 900
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
    v_count integer;
begin
    if p_ip_hash !~ '^[a-f0-9]{64}$'
       or p_max_requests < 1 or p_max_requests > 20
       or p_window_seconds < 60 or p_window_seconds > 3600 then
        raise exception 'Invalid rate limit parameters';
    end if;

    insert into private.ticket_rate_limits as existing (ip_hash, window_started_at, request_count)
    values (p_ip_hash, now(), 1)
    on conflict (ip_hash) do update
        set window_started_at = case
            when existing.window_started_at + make_interval(secs => p_window_seconds) <= now()
            then now() else existing.window_started_at end,
        request_count = case
            when existing.window_started_at + make_interval(secs => p_window_seconds) <= now()
            then 1 else existing.request_count + 1 end
    returning request_count into v_count;

    delete from private.ticket_rate_limits
    where window_started_at < now() - interval '7 days';

    return v_count <= p_max_requests;
end;
$function$;

revoke all on function public.consume_ticket_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_ticket_rate_limit(text, integer, integer) to service_role;

-- The ticket table remains inaccessible to anon/authenticated except through
-- the admin-only RLS policy. The Edge Function uses service_role server-side.
