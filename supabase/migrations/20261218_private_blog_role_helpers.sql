-- Move SECURITY DEFINER role-check helpers into a non-exposed schema.
-- Public wrappers remain SECURITY INVOKER and only return booleans.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_blog_admin()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select auth.uid() = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid;
$function$;

create or replace function private.is_blog_editor()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select auth.uid() is not null and exists (
    select 1 from public.blog_user_roles r
    where r.user_id = auth.uid() and r.role = 'editor'
  );
$function$;

create or replace function private.has_blog_access()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select private.is_blog_admin() or private.is_blog_editor();
$function$;

revoke all on function private.is_blog_admin() from public;
revoke all on function private.is_blog_editor() from public;
revoke all on function private.has_blog_access() from public;
grant execute on function private.is_blog_admin() to anon, authenticated;
grant execute on function private.is_blog_editor() to anon, authenticated;
grant execute on function private.has_blog_access() to authenticated;

create or replace function public.is_blog_admin()
returns boolean language sql stable security invoker set search_path = ''
as $function$ select private.is_blog_admin(); $function$;

create or replace function public.is_blog_editor()
returns boolean language sql stable security invoker set search_path = ''
as $function$ select private.is_blog_editor(); $function$;

create or replace function public.has_blog_access()
returns boolean language sql stable security invoker set search_path = ''
as $function$ select private.has_blog_access(); $function$;

revoke all on function public.is_blog_admin() from public;
revoke all on function public.is_blog_editor() from public;
revoke all on function public.has_blog_access() from public;
grant execute on function public.is_blog_admin() to anon, authenticated;
grant execute on function public.is_blog_editor() to anon, authenticated;
grant execute on function public.has_blog_access() to authenticated;
