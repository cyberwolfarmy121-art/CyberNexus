create extension if not exists pgcrypto;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  college text not null check (char_length(college) between 2 and 160),
  department text not null check (char_length(department) between 2 and 120),
  year_of_study text not null check (char_length(year_of_study) <= 40),
  interests text[] not null default '{}',
  skill_level text not null check (char_length(skill_level) <= 80),
  motivation text not null check (char_length(motivation) between 10 and 1200),
  photo_url text check (photo_url is null or char_length(photo_url) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.applications(id),
  email text not null,
  full_name text not null,
  role text not null default 'Member',
  college text not null,
  membership_id text not null unique,
  issued_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'suspended', 'revoked')),
  photo_url text
);

create unique index if not exists members_normalized_email_key
  on public.members (lower(email));

create table if not exists public.membership_counters (
  year integer primary key,
  last_number integer not null check (last_number > 0)
);

alter table public.applications enable row level security;
alter table public.members enable row level security;
alter table public.membership_counters enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on public.applications to anon, authenticated;
grant select on public.applications to authenticated;
grant select on public.members to authenticated;

drop policy if exists "Anyone may submit a pending application" on public.applications;
create policy "Anyone may submit a pending application"
  on public.applications for insert to anon, authenticated
  with check (
    status = 'pending'
    and char_length(trim(full_name)) between 2 and 100
    and char_length(trim(email)) between 3 and 254
    and char_length(trim(college)) between 2 and 160
    and char_length(trim(department)) between 2 and 120
    and char_length(trim(motivation)) between 10 and 1200
  );

drop policy if exists "Administrators may read applications" on public.applications;
create policy "Administrators may read applications"
  on public.applications for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Members may read their own record" on public.members;
create policy "Members may read their own record"
  on public.members for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

drop policy if exists "Administrators may read all members" on public.members;
create policy "Administrators may read all members"
  on public.members for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create or replace function public.admin_review_application(
  p_application_id uuid,
  p_decision text,
  p_role text default 'Member'
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  application_row public.applications%rowtype;
  issue_year integer := extract(year from now())::integer;
  membership_identifier text;
begin
  if (auth.jwt() -> 'app_metadata' ->> 'role') is distinct from 'admin' then
    raise exception 'Administrator access required';
  end if;
  if p_decision not in ('approve', 'reject') then
    raise exception 'Decision must be approve or reject';
  end if;
  if p_decision = 'approve' and (p_role is null or char_length(trim(p_role)) not between 2 and 100) then
    raise exception 'A valid member role is required';
  end if;

  select * into application_row
  from public.applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'Application not found';
  end if;
  if application_row.status <> 'pending' then
    raise exception 'Application has already been reviewed';
  end if;

  update public.applications
  set status = case when p_decision = 'approve' then 'approved' else 'rejected' end
  where id = p_application_id;

  if p_decision = 'approve' then
    loop
      membership_identifier := 'CNX-' || issue_year::text || '-' ||
        replace(pg_catalog.gen_random_uuid()::text, '-', '');
      exit when not exists (
        select 1 from public.members where membership_id = membership_identifier
      );
    end loop;

    insert into public.members (
      application_id, email, full_name, role, college, membership_id, photo_url
    ) values (
      application_row.id,
      lower(trim(application_row.email)),
      application_row.full_name,
      trim(p_role),
      application_row.college,
      membership_identifier,
      application_row.photo_url
    );
  end if;
end;
$$;

create or replace function public.admin_set_member_status(
  p_member_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (auth.jwt() -> 'app_metadata' ->> 'role') is distinct from 'admin' then
    raise exception 'Administrator access required';
  end if;
  if p_status not in ('active', 'suspended', 'revoked') then
    raise exception 'Invalid membership status';
  end if;
  update public.members set status = p_status where id = p_member_id;
  if not found then raise exception 'Member not found'; end if;
end;
$$;

create or replace function public.admin_update_member_role(
  p_member_id uuid,
  p_role text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (auth.jwt() -> 'app_metadata' ->> 'role') is distinct from 'admin' then
    raise exception 'Administrator access required';
  end if;
  if p_role is null or char_length(trim(p_role)) not between 2 and 100 then
    raise exception 'A valid role is required';
  end if;
  update public.members set role = trim(p_role) where id = p_member_id;
  if not found then raise exception 'Member not found'; end if;
end;
$$;

create or replace function public.verify_membership(p_membership_id text)
returns table (
  full_name text,
  role text,
  college text,
  membership_id text,
  issued_at timestamptz,
  status text
)
language sql
security definer
set search_path = ''
stable
as $$
  select m.full_name, m.role, m.college, m.membership_id, m.issued_at, m.status
  from public.members as m
  where m.membership_id = p_membership_id;
$$;

revoke all on function public.admin_review_application(uuid, text, text) from public;
revoke all on function public.admin_set_member_status(uuid, text) from public;
revoke all on function public.admin_update_member_role(uuid, text) from public;
revoke all on function public.verify_membership(text) from public;
grant execute on function public.admin_review_application(uuid, text, text) to authenticated;
grant execute on function public.admin_set_member_status(uuid, text) to authenticated;
grant execute on function public.admin_update_member_role(uuid, text) to authenticated;
grant execute on function public.verify_membership(text) to anon, authenticated;

-- Run once in the Supabase SQL editor for each trusted administrator after creating
-- their Auth account. app_metadata is not user-editable by the account holder.
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'trusted-admin@example.com';
