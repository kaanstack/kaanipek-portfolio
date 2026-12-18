-- Index the referencing side of the granted_by foreign key for efficient user deletes/updates.
create index if not exists blog_user_roles_granted_by_idx on public.blog_user_roles (granted_by);
