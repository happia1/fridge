-- Each member has one private entry per day in a workspace.
create unique index if not exists diary_workspace_author_date_key
  on public.diary (workspace_id, author_id, date);

drop policy if exists "workspace_access" on public.diary;
drop policy if exists "own_diary" on public.diary;
create policy "own_diary" on public.diary
  for all to authenticated
  using ((select auth.uid()) = author_id and is_workspace_member(workspace_id))
  with check ((select auth.uid()) = author_id and is_workspace_member(workspace_id));
