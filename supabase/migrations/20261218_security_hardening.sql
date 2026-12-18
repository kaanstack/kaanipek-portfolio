-- Ticket API hardening
-- Public ticket RPCs are removed from the browser-facing API.
-- Ticket create/status operations are handled by submit-ticket Edge Function.
-- Rate-limit identifiers are keyed hashes; raw IP/email values are not stored here.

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
  p_ip_hash text, p_max_requests integer default 5, p_window_seconds integer default 900
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare v_count integer;
begin
  if p_ip_hash !~ '^[a-f0-9]{64}$' or p_max_requests < 1 or p_max_requests > 20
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
  delete from private.ticket_rate_limits where window_started_at < now() - interval '7 days';
  return v_count <= p_max_requests;
end;
$function$;

revoke all on function public.consume_ticket_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_ticket_rate_limit(text, integer, integer) to service_role;

grant select, insert on public.tickets to service_role;

create index if not exists tickets_email_created_at_idx
  on public.tickets (lower(email), created_at desc);

-- Keep the role helpers SECURITY DEFINER because RLS on blog_user_roles intentionally
-- restricts direct reads. Their empty search_path and boolean-only return values limit exposure.
create or replace function public.is_blog_admin()
returns boolean language sql stable security definer set search_path = ''
as $function$ select auth.uid() = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid; $function$;

create or replace function public.is_blog_editor()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select auth.uid() is not null and exists (
    select 1 from public.blog_user_roles r where r.user_id = auth.uid() and r.role = 'editor'
  );
$function$;

create or replace function public.has_blog_access()
returns boolean language sql stable security definer set search_path = ''
as $function$ select public.is_blog_admin() or public.is_blog_editor(); $function$;

revoke all on function public.is_blog_admin() from public;
revoke all on function public.is_blog_editor() from public;
revoke all on function public.has_blog_access() from public;
grant execute on function public.is_blog_admin() to anon, authenticated;
grant execute on function public.is_blog_editor() to anon, authenticated;
grant execute on function public.has_blog_access() to authenticated;

create or replace function public.grant_blog_editor(target_user_id uuid)
returns void language plpgsql security invoker set search_path = ''
as $function$
begin
  if not public.is_blog_admin() then raise exception 'Only the site administrator can grant editor access'; end if;
  insert into public.blog_user_roles (user_id, role, granted_by)
  values (target_user_id, 'editor', auth.uid()) on conflict (user_id) do nothing;
end;
$function$;

create or replace function public.revoke_blog_editor(target_user_id uuid)
returns void language plpgsql security invoker set search_path = ''
as $function$
begin
  if not public.is_blog_admin() then raise exception 'Only the site administrator can revoke editor access'; end if;
  delete from public.blog_user_roles where user_id = target_user_id;
end;
$function$;

revoke all on function public.grant_blog_editor(uuid) from public;
revoke all on function public.revoke_blog_editor(uuid) from public;
grant execute on function public.grant_blog_editor(uuid) to authenticated;
grant execute on function public.revoke_blog_editor(uuid) to authenticated;

-- Remove the legacy direct browser RPCs. Edge Function uses service_role and
-- reads/writes only the ticket fields it needs.
do $block$
begin
  if to_regprocedure('public.create_ticket(text,text,text,text,text)') is not null then
    execute 'revoke all on function public.create_ticket(text,text,text,text,text) from public, anon, authenticated';
  end if;
  if to_regprocedure('public.get_ticket_status(text)') is not null then
    execute 'revoke all on function public.get_ticket_status(text) from public, anon, authenticated';
  end if;
end
$block$;
