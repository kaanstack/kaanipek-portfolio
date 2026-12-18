-- Cache auth.uid() and private role helper checks per statement in RLS policies.
-- This preserves the original authorization predicates while avoiding per-row
-- re-evaluation on larger tables.

alter policy "Admin can add account inventory" on public.account_inventory
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
alter policy "Admin can delete account inventory" on public.account_inventory
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
alter policy "Admin can read account inventory" on public.account_inventory
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
alter policy "Admin can update account inventory" on public.account_inventory
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);

alter policy "Blog admin can grant editor roles" on public.blog_user_roles
with check ((select private.is_blog_admin()));
alter policy "Blog admin can revoke editor roles" on public.blog_user_roles
using ((select private.is_blog_admin()));
alter policy "Blog roles readable by owner" on public.blog_user_roles
using (((select auth.uid()) = user_id) or (select private.is_blog_admin()));

alter policy "Published development entries are public" on public.development_entries
using (is_published or (select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
alter policy "Site owner manages development entries" on public.development_entries
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);

alter policy "Published portfolio projects are public" on public.portfolio_projects
using (is_published or (select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
alter policy "Site owner manages portfolio projects" on public.portfolio_projects
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);

alter policy "Blog admins manage all posts" on public.posts
using ((select private.is_blog_admin()))
with check ((select private.is_blog_admin()));
alter policy "Editors submit their own posts for review" on public.posts
with check ((select private.is_blog_editor()) and author_id = (select auth.uid()) and status = 'pending');
alter policy "Editors update their own unapproved posts" on public.posts
using ((select private.is_blog_editor()) and author_id = (select auth.uid()) and status in ('draft','pending','changes_requested'))
with check ((select private.is_blog_editor()) and author_id = (select auth.uid()) and status in ('draft','pending','changes_requested'));
alter policy "Published blog posts are public" on public.posts
using (status = 'published' or (select private.is_blog_admin()) or ((select private.is_blog_editor()) and author_id = (select auth.uid())));

alter policy "Site versions admin access" on public.site_versions
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
alter policy "Ticket admin can manage records" on public.tickets
using ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid)
with check ((select auth.uid()) = '03347b3f-833f-4ff0-97d0-2dd1e4348b3f'::uuid);
