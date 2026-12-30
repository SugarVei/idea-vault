-- 轻练（Qinglian）多账号训练数据表
-- 请在简历网站对应的 Supabase 项目（https://evnnkfclhxmjprttcmal.supabase.co）
-- 的 SQL Editor 中执行一次本脚本。

create table if not exists public.qinglian_user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.qinglian_user_data enable row level security;

drop policy if exists "qinglian_select_own" on public.qinglian_user_data;
create policy "qinglian_select_own"
  on public.qinglian_user_data
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "qinglian_insert_own" on public.qinglian_user_data;
create policy "qinglian_insert_own"
  on public.qinglian_user_data
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "qinglian_update_own" on public.qinglian_user_data;
create policy "qinglian_update_own"
  on public.qinglian_user_data
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "qinglian_delete_own" on public.qinglian_user_data;
create policy "qinglian_delete_own"
  on public.qinglian_user_data
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.qinglian_touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_qinglian_user_data_updated_at on public.qinglian_user_data;
create trigger trg_qinglian_user_data_updated_at
  before update on public.qinglian_user_data
  for each row
  execute function public.qinglian_touch_updated_at();
