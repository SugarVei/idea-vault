-- Keep verifiers and rate counters outside the PostgREST schema.
create schema vault_access;
revoke all on schema vault_access from public;
grant usage on schema vault_access to anon, authenticated;

create table vault_access.work_passwords (
  work_id uuid primary key references public.vault_ideas(id) on delete cascade,
  verifier text not null
);
create table vault_access.work_attempts (
  work_id uuid not null references vault_access.work_passwords(work_id) on delete cascade,
  client_key bytea not null,
  attempts integer not null,
  expires_at timestamptz not null,
  primary key (work_id, client_key)
);
create index vault_work_attempts_expiry on vault_access.work_attempts(expires_at);
alter table vault_access.work_passwords enable row level security;
alter table vault_access.work_attempts enable row level security;
revoke all on all tables in schema vault_access from public, anon, authenticated;

create function vault_access.sha256_hex(p_value text) returns text
language sql immutable strict parallel safe set search_path = '' as $$
  select encode(sha256(convert_to(p_value, 'UTF8')), 'hex')
$$;
-- Existing Sugar' memory visitors can keep using their original password.
-- Old clients verified SHA-256. All new verifiers use salted bcrypt over SHA-256,
-- which also avoids bcrypt's 72-byte password limit for Unicode text.
insert into vault_access.work_passwords(work_id, verifier)
select id, '$2a$11$Akpsn6CZwlUStzV/UID13e8spHK90bWyfPhhnLDrKGYiCLdPLYPhO'
from public.vault_ideas where url = 'https://sugarvei.github.io/column-drift-gallery/';

create function vault_access.work_locked(p_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from vault_access.work_passwords where work_id = p_id)
$$;
alter policy "vault_ideas: read published" on public.vault_ideas
  using ((select public.vault_is_admin()) or (published and not vault_access.work_locked(id)));

create function vault_access.list_works() returns setof jsonb
language sql stable security definer set search_path = '' as $$
  select
    (case when pw.work_id is null or admin.ok then to_jsonb(i)
       else jsonb_build_object(
         'id', i.id, 'title_zh', i.title_zh, 'title_en', i.title_en,
         'category', i.category, 'hue', i.hue, 'sort', i.sort, 'published', i.published
       ) end)
    || jsonb_build_object('password_required', pw.work_id is not null,
         'seed_key', vault_access.sha256_hex(i.url))
  from public.vault_ideas i
  left join vault_access.work_passwords pw on pw.work_id = i.id
  cross join (select public.vault_is_admin() as ok) admin
  where i.published or admin.ok
  order by i.sort, i.created_at, i.id
$$;

create function vault_access.set_work_password(p_id uuid, p_password text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  target_id uuid;
begin
  if not public.vault_is_admin() then
    raise insufficient_privilege using message = 'Administrator access required';
  end if;
  if p_password is not null and char_length(p_password) not between 4 and 128 then
    raise invalid_parameter_value using message = 'Use 4 to 128 characters';
  end if;

  select id into strict target_id from public.vault_ideas where id = p_id for update;

  if p_password is null then
    delete from vault_access.work_passwords where work_id = target_id;
  else
    insert into vault_access.work_passwords(work_id, verifier)
      values (target_id, extensions.crypt(vault_access.sha256_hex(p_password), extensions.gen_salt('bf', 11)))
      on conflict(work_id) do update set verifier = excluded.verifier;
    delete from vault_access.work_attempts where work_id = target_id;
  end if;
  return target_id;
end
$$;

create function vault_access.unlock_work(p_id uuid, p_password text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  work public.vault_ideas;
  stored_hash text;
  client_key_hash bytea;
  accepted_attempt integer;
  accessed_at timestamptz := clock_timestamp();
begin
  if p_password is null or char_length(p_password) not between 1 and 128 then return null; end if;
  select i.* into work from public.vault_ideas i where i.id = p_id and i.published;
  if not found then return null; end if;
  select verifier into stored_hash from vault_access.work_passwords where work_id = p_id for share;
  if not found then return null; end if;

  -- Supabase's gateway sets cf-connecting-ip. Missing headers share one quota.
  client_key_hash := sha256(convert_to(coalesce(
    nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-connecting-ip', 'unknown'), 'UTF8'));
  delete from vault_access.work_attempts where expires_at <= accessed_at;
  insert into vault_access.work_attempts as a(work_id, client_key, attempts, expires_at)
    values (p_id, client_key_hash, 1, accessed_at + interval '10 minutes')
    on conflict(work_id, client_key) do update set attempts = a.attempts + 1
      where a.attempts < 8
    returning attempts into accepted_attempt;
  if accepted_attempt is null then
    raise sqlstate 'PT429' using message = 'Too many password attempts';
  end if;

  if extensions.crypt(vault_access.sha256_hex(p_password), stored_hash) <> stored_hash then return null; end if;
  delete from vault_access.work_attempts where work_id = p_id and client_key = client_key_hash;
  return to_jsonb(work) || jsonb_build_object('password_required', true,
    'seed_key', vault_access.sha256_hex(work.url));
end
$$;

create function public.vault_list_works() returns setof jsonb
language sql stable security invoker set search_path = '' as $$
  select * from vault_access.list_works()
$$;
create function public.vault_set_work_password(p_id uuid, p_password text) returns uuid
language sql security invoker set search_path = '' as $$
  select vault_access.set_work_password(p_id, p_password)
$$;
create function public.vault_unlock_work(p_id uuid, p_password text) returns jsonb
language sql security invoker set search_path = '' as $$
  select vault_access.unlock_work(p_id, p_password)
$$;

revoke all on all functions in schema vault_access from public, anon, authenticated;
grant execute on function vault_access.work_locked(uuid), vault_access.list_works(),
  vault_access.unlock_work(uuid, text) to anon, authenticated;
grant execute on function vault_access.set_work_password(uuid, text) to authenticated;
revoke all on function public.vault_list_works(), public.vault_unlock_work(uuid, text),
  public.vault_set_work_password(uuid, text) from public, anon, authenticated;
grant execute on function public.vault_list_works(), public.vault_unlock_work(uuid, text) to anon, authenticated;
grant execute on function public.vault_set_work_password(uuid, text) to authenticated;
