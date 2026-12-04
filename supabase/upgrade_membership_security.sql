create unique index if not exists members_normalized_email_key
  on public.members (lower(email));

update public.members
set membership_id = 'CNX-' || extract(year from issued_at)::integer::text || '-' ||
  replace(pg_catalog.gen_random_uuid()::text, '-', '')
where membership_id ~ '^CNX-[0-9]{4}-[0-9]+$';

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
