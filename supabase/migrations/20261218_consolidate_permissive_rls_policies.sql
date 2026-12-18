-- Split owner ALL policies and consolidate posts policies to remove
-- overlapping permissive policies without broadening authorization.

drop policy if exists "Site owner manages development entries" on public.development_entries;
create policy "Site owner inserts development entries" on public.development_entries
for insert to authenticated
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
create policy "Site owner updates development entries" on public.development_entries
for update to authenticated
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
create policy "Site owner deletes development entries" on public.development_entries
for delete to authenticated
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);

drop policy if exists "Site owner manages portfolio projects" on public.portfolio_projects;
create policy "Site owner inserts portfolio projects" on public.portfolio_projects
for insert to authenticated
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
create policy "Site owner updates portfolio projects" on public.portfolio_projects
for update to authenticated
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
create policy "Site owner deletes portfolio projects" on public.portfolio_projects
for delete to authenticated
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);

drop policy if exists "Blog admins manage all posts" on public.posts;
drop policy if exists "Editors submit their own posts for review" on public.posts;
drop policy if exists "Editors update their own unapproved posts" on public.posts;

create policy "Authorized users insert posts" on public.posts
for insert to authenticated
with check (
  (select private.is_blog_admin())
  or ((select private.is_blog_editor()) and author_id = (select auth.uid()) and status = 'pending')
);
create policy "Authorized users update posts" on public.posts
for update to authenticated
using (
  (select private.is_blog_admin())
  or ((select private.is_blog_editor()) and author_id = (select auth.uid()) and status in ('draft','pending','changes_requested'))
)
with check (
  (select private.is_blog_admin())
  or ((select private.is_blog_editor()) and author_id = (select auth.uid()) and status in ('draft','pending','changes_requested'))
);
create policy "Blog admins delete posts" on public.posts
for delete to authenticated
using ((select private.is_blog_admin()));
