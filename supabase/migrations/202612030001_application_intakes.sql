create table public.application_intakes (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(btrim(full_name)) between 2 and 120),
  email text not null check (length(email) <= 254),
  phone text not null check (length(phone) between 8 and 18),
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 20000),
  readiness_status text not null check (readiness_status in ('ready_for_review', 'needs_more_time')),
  submitted_at timestamptz not null default now()
);

create index application_intakes_submitted_idx on public.application_intakes(submitted_at desc);
create index application_intakes_email_idx on public.application_intakes(lower(email));
alter table public.application_intakes enable row level security;
revoke all on public.application_intakes from anon, authenticated;
grant select on public.application_intakes to authenticated;

create policy "staff can review guided applications"
  on public.application_intakes for select to authenticated
  using (public.has_staff_role());

create function public.submit_public_application(
  p_full_name text,
  p_email text,
  p_phone text,
  p_answers jsonb,
  p_readiness text
) returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare v_id uuid;
begin
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or octet_length(p_answers::text) > 20000 then
    raise exception 'Application answers are invalid' using errcode = '23514';
  end if;
  if length(btrim(coalesce(p_full_name, ''))) not between 2 and 120 then
    raise exception 'Name is invalid' using errcode = '23514';
  end if;
  if length(btrim(coalesce(p_email, ''))) > 254 or btrim(p_email) !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Email is invalid' using errcode = '23514';
  end if;
  if btrim(coalesce(p_phone, '')) !~ '^\+?[0-9 ()-]{8,18}$' then
    raise exception 'Phone number is invalid' using errcode = '23514';
  end if;
  if coalesce((p_answers ->> 'feeAcknowledged')::boolean, false) is not true
    or coalesce((p_answers ->> 'contactConsent')::boolean, false) is not true
    or coalesce((p_answers ->> 'truthfulAnswers')::boolean, false) is not true then
    raise exception 'Required confirmations are missing' using errcode = '23514';
  end if;
  if p_readiness not in ('ready_for_review', 'needs_more_time') then
    raise exception 'Readiness result is invalid' using errcode = '23514';
  end if;

  insert into public.application_intakes(full_name, email, phone, answers, readiness_status)
  values (btrim(p_full_name), lower(btrim(p_email)), btrim(p_phone), p_answers, p_readiness)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.submit_public_application(text, text, text, jsonb, text) from public;
grant execute on function public.submit_public_application(text, text, text, jsonb, text) to anon, authenticated;
