create extension if not exists pgcrypto with schema extensions;

create type public.app_role as enum ('candidate', 'reviewer', 'admin');
create type public.application_status as enum ('draft', 'submitted', 'under_review', 'accepted', 'declined', 'withdrawn');
create type public.exam_attempt_status as enum ('registered', 'scheduled', 'in_progress', 'submitted', 'timed_out', 'invalidated');
create type public.qualification_status as enum ('pending_calculation', 'pending_verification', 'qualified', 'not_qualified', 'discount_approved');
create type public.enrollment_status as enum ('not_started', 'offered', 'in_progress', 'completed', 'withdrawn');
create type public.lead_status as enum ('new', 'contacted', 'converted', 'closed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.app_role not null default 'candidate',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  duration_days integer not null default 30 check (duration_days > 0),
  instructional_hours integer check (instructional_hours is null or instructional_hours > 0),
  syllabus jsonb not null default '[]'::jsonb check (jsonb_typeof(syllabus) = 'array'),
  project_deliverables jsonb not null default '[]'::jsonb check (jsonb_typeof(project_deliverables) = 'array'),
  standard_price_paise bigint not null default 11000000 check (standard_price_paise >= 0),
  standard_gst_treatment text not null default 'exclusive' check (standard_gst_treatment in ('inclusive', 'exclusive')),
  qualified_price_paise bigint not null default 2800000 check (qualified_price_paise >= 0),
  qualified_price_gst_inclusive boolean not null default true,
  qualification_threshold numeric(5,2) not null default 85.00 check (qualification_threshold between 0 and 100),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null check (length(full_name) between 1 and 120),
  email text not null,
  experience text check (experience is null or length(experience) <= 1000),
  consented_at timestamptz,
  source text not null default 'website',
  status public.lead_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_status_created_idx on public.leads(status, created_at desc);
create index leads_email_idx on public.leads(lower(email));

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  status public.application_status not null default 'draft',
  assigned_reviewer_id uuid references public.profiles(id) on delete set null,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(candidate_id, course_id)
);
create index applications_status_created_idx on public.applications(status, created_at desc);
create index applications_reviewer_idx on public.applications(assigned_reviewer_id, status);

create table public.examinations (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  title text not null,
  duration_seconds integer not null check (duration_seconds between 60 and 28800),
  passing_percentage numeric(5,2) not null default 85.00 check (passing_percentage between 0 and 100),
  attempt_limit smallint not null default 1 check (attempt_limit between 1 and 10),
  opens_at timestamptz,
  closes_at timestamptz,
  is_active boolean not null default false,
  version integer not null default 1 check (version > 0),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (closes_at is null or opens_at is null or closes_at > opens_at)
);
create index examinations_course_active_idx on public.examinations(course_id, is_active);

create table public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  examination_id uuid not null references public.examinations(id) on delete cascade,
  prompt text not null check (length(prompt) between 1 and 10000),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 8),
  correct_option_id text not null,
  marks numeric(7,2) not null default 1 check (marks > 0),
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(examination_id, position)
);
create index exam_questions_exam_active_idx on public.exam_questions(examination_id, is_active, position);

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  examination_id uuid not null references public.examinations(id) on delete restrict,
  attempt_number smallint not null check (attempt_number > 0),
  status public.exam_attempt_status not null default 'registered',
  started_at timestamptz,
  expires_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(candidate_id, examination_id, attempt_number),
  check (expires_at is null or started_at is null or expires_at > started_at)
);
create index exam_attempts_candidate_idx on public.exam_attempts(candidate_id, status, created_at desc);

create table public.exam_answers (
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  question_id uuid not null references public.exam_questions(id) on delete restrict,
  selected_option_id text,
  saved_at timestamptz not null default now(),
  primary key(attempt_id, question_id)
);

create table public.exam_results (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null unique references public.exam_attempts(id) on delete restrict,
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  examination_id uuid not null references public.examinations(id) on delete restrict,
  earned_marks numeric(10,2) not null check (earned_marks >= 0),
  possible_marks numeric(10,2) not null check (possible_marks > 0),
  percentage numeric not null check (percentage between 0 and 100),
  qualification public.qualification_status not null default 'pending_calculation',
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  verification_note text,
  calculated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check ((verified_by is null) = (verified_at is null))
);
create index exam_results_candidate_idx on public.exam_results(candidate_id, created_at desc);
create index exam_results_status_idx on public.exam_results(qualification, created_at desc);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  application_id uuid references public.applications(id) on delete set null,
  exam_result_id uuid references public.exam_results(id) on delete set null,
  status public.enrollment_status not null default 'not_started',
  approved_price_paise bigint check (approved_price_paise is null or approved_price_paise >= 0),
  approved_gst_inclusive boolean,
  discount_approved_by uuid references public.profiles(id) on delete set null,
  discount_approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(candidate_id, course_id),
  check ((discount_approved_by is null) = (discount_approved_at is null))
);
create index enrollments_status_idx on public.enrollments(status, created_at desc);

create table public.email_logs (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid references public.profiles(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  event_type text not null,
  template_key text not null,
  recipient text not null,
  provider_message_id text,
  status text not null default 'queued' check (status in ('queued', 'sent', 'delivered', 'failed', 'bounced')),
  error_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index email_logs_status_idx on public.email_logs(status, created_at desc);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  subject_type text not null,
  subject_id uuid,
  reason text,
  safe_metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(safe_metadata) = 'object'),
  created_at timestamptz not null default now()
);
create index admin_audit_subject_idx on public.admin_audit_logs(subject_type, subject_id, created_at desc);

create function public.has_admin_role() returns boolean language sql stable security definer set search_path = public, auth
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;
create function public.has_staff_role() returns boolean language sql stable security definer set search_path = public, auth
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'reviewer')) $$;

create function public.create_profile_for_new_user() returns trigger language plpgsql security definer set search_path = public, auth
as $$
begin
  insert into public.profiles(id, full_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', '')) on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute procedure public.create_profile_for_new_user();

create function public.submit_application(p_course_slug text, p_answers jsonb) returns public.applications
language plpgsql security definer set search_path = public, auth
as $$
declare v_course public.courses; v_application public.applications;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if jsonb_typeof(p_answers) <> 'object' then raise exception 'Application answers must be an object' using errcode = '23514'; end if;
  if coalesce((p_answers ->> 'contactConsent')::boolean, false) is not true then raise exception 'Contact consent is required' using errcode = '23514'; end if;
  select * into v_course from public.courses where slug = p_course_slug and is_active for share;
  if not found then raise exception 'Applications are closed' using errcode = '55000'; end if;
  insert into public.applications(candidate_id, course_id, answers, status, submitted_at)
  values (auth.uid(), v_course.id, p_answers, 'submitted', now())
  on conflict(candidate_id, course_id) do update set answers = excluded.answers, status = 'submitted', submitted_at = now(), updated_at = now()
    where public.applications.status = 'draft'
  returning * into v_application;
  if not found then raise exception 'Application cannot be changed from its current state' using errcode = '55000'; end if;
  insert into public.leads(candidate_id, full_name, email, consented_at, source, status)
  select p.id, p.full_name, u.email, now(), 'candidate_application', 'new'
    from public.profiles p join auth.users u on u.id = p.id where p.id = auth.uid()
  on conflict(candidate_id) do update set full_name = excluded.full_name, email = excluded.email, consented_at = excluded.consented_at, updated_at = now();
  return v_application;
end;
$$;

create function public.finalize_exam_attempt(p_attempt_id uuid) returns public.exam_results
language plpgsql security definer set search_path = public, auth
as $$
declare
  v_attempt public.exam_attempts;
  v_exam public.examinations;
  v_result public.exam_results;
  v_earned numeric;
  v_possible numeric;
  v_percentage numeric;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id for update;
  if not found or v_attempt.candidate_id <> auth.uid() then raise exception 'Attempt not found' using errcode = 'P0002'; end if;
  select * into v_result from public.exam_results where attempt_id = p_attempt_id;
  if found then return v_result; end if;
  if v_attempt.status <> 'in_progress' or v_attempt.started_at is null or v_attempt.expires_at is null then
    raise exception 'Attempt cannot be submitted from its current state' using errcode = '55000';
  end if;
  if now() > v_attempt.expires_at then
    update public.exam_attempts set status = 'timed_out', submitted_at = coalesce(submitted_at, now()), updated_at = now() where id = p_attempt_id;
    v_attempt.status := 'timed_out';
  end if;
  select * into v_exam from public.examinations where id = v_attempt.examination_id;
  select coalesce(sum(q.marks), 0), coalesce(sum(case when a.selected_option_id = q.correct_option_id then q.marks else 0 end), 0)
    into v_possible, v_earned
    from public.exam_questions q left join public.exam_answers a on a.attempt_id = p_attempt_id and a.question_id = q.id
    where q.examination_id = v_attempt.examination_id and q.is_active = true;
  if v_possible <= 0 then raise exception 'Examination has no scored questions' using errcode = '55000'; end if;
  v_percentage := (v_earned / v_possible) * 100;
  insert into public.exam_results(attempt_id, candidate_id, examination_id, earned_marks, possible_marks, percentage, qualification)
  values (p_attempt_id, v_attempt.candidate_id, v_attempt.examination_id, v_earned, v_possible, v_percentage,
    case when v_percentage >= v_exam.passing_percentage then 'pending_verification'::public.qualification_status else 'not_qualified'::public.qualification_status end)
  returning * into v_result;
  update public.exam_attempts set status = case when v_attempt.status = 'timed_out' then 'timed_out'::public.exam_attempt_status else 'submitted'::public.exam_attempt_status end,
    submitted_at = coalesce(submitted_at, now()), updated_at = now() where id = p_attempt_id;
  return v_result;
end;
$$;

create function public.start_exam_attempt(p_examination_id uuid) returns public.exam_attempts
language plpgsql security definer set search_path = public, auth
as $$
declare v_exam public.examinations; v_attempt public.exam_attempts; v_count integer;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  perform 1 from public.profiles where id = auth.uid() and role = 'candidate' for update;
  if not found then raise exception 'Candidate account required' using errcode = '42501'; end if;
  select * into v_exam from public.examinations where id = p_examination_id for share;
  if not found or not v_exam.is_active or (v_exam.opens_at is not null and now() < v_exam.opens_at) or (v_exam.closes_at is not null and now() >= v_exam.closes_at) then
    raise exception 'Examination is not available' using errcode = '55000';
  end if;
  select * into v_attempt from public.exam_attempts where candidate_id = auth.uid() and examination_id = p_examination_id and status = 'in_progress' for update;
  if found then
    if now() < v_attempt.expires_at then return v_attempt; end if;
    perform public.finalize_exam_attempt(v_attempt.id);
  end if;
  select count(*) into v_count from public.exam_attempts where candidate_id = auth.uid() and examination_id = p_examination_id;
  if v_count >= v_exam.attempt_limit then raise exception 'Attempt limit reached' using errcode = '55000'; end if;
  insert into public.exam_attempts(candidate_id, examination_id, attempt_number, status, started_at, expires_at)
  values (auth.uid(), p_examination_id, v_count + 1, 'in_progress', now(), now() + make_interval(secs => v_exam.duration_seconds))
  returning * into v_attempt;
  return v_attempt;
end;
$$;

create function public.save_exam_answer(p_attempt_id uuid, p_question_id uuid, p_selected_option_id text)
returns timestamptz language plpgsql security definer set search_path = public, auth
as $$
declare v_attempt public.exam_attempts; v_question public.exam_questions; v_saved timestamptz;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id and candidate_id = auth.uid() for update;
  if not found or v_attempt.status <> 'in_progress' then raise exception 'Active attempt not found' using errcode = 'P0002'; end if;
  if now() >= v_attempt.expires_at then raise exception 'Attempt time has expired' using errcode = '55000'; end if;
  select * into v_question from public.exam_questions where id = p_question_id and examination_id = v_attempt.examination_id and is_active;
  if not found then raise exception 'Question not found' using errcode = 'P0002'; end if;
  if p_selected_option_id is null then
    delete from public.exam_answers where attempt_id = p_attempt_id and question_id = p_question_id;
    return now();
  end if;
  if not exists(select 1 from jsonb_array_elements(v_question.options) option where option ->> 'id' = p_selected_option_id) then
    raise exception 'Answer option is not valid' using errcode = '23514';
  end if;
  insert into public.exam_answers(attempt_id, question_id, selected_option_id, saved_at)
  values (p_attempt_id, p_question_id, p_selected_option_id, now())
  on conflict(attempt_id, question_id) do update set selected_option_id = excluded.selected_option_id, saved_at = excluded.saved_at
  returning saved_at into v_saved;
  return v_saved;
end;
$$;

create function public.get_attempt_questions(p_attempt_id uuid)
returns table(question_id uuid, prompt text, options jsonb, marks numeric, "position" integer)
language plpgsql stable security definer set search_path = public, auth
as $$
begin
  if not exists(select 1 from public.exam_attempts a where a.id = p_attempt_id and a.candidate_id = auth.uid() and a.status = 'in_progress' and now() < a.expires_at) then
    raise exception 'Active attempt not found' using errcode = 'P0002';
  end if;
  return query select q.id, q.prompt, q.options, q.marks, q.position
    from public.exam_questions q join public.exam_attempts a on a.examination_id = q.examination_id
    where a.id = p_attempt_id and q.is_active order by q.position;
end;
$$;

create function public.finalize_expired_exam_attempts()
returns table(attempt_id uuid, candidate_id uuid, percentage numeric)
language plpgsql security definer set search_path = public, auth
as $$
declare
  v_attempt public.exam_attempts;
  v_exam public.examinations;
  v_possible numeric;
  v_earned numeric;
  v_percentage numeric;
begin
  for v_attempt in
    select a.* from public.exam_attempts a
    where a.status = 'in_progress' and a.expires_at <= now()
    order by a.expires_at
    for update skip locked
  loop
    if exists(select 1 from public.exam_results r where r.attempt_id = v_attempt.id) then
      update public.exam_attempts set status = 'timed_out', submitted_at = coalesce(submitted_at, now()), updated_at = now() where id = v_attempt.id;
      continue;
    end if;
    select * into v_exam from public.examinations where id = v_attempt.examination_id;
    select coalesce(sum(q.marks), 0), coalesce(sum(case when a.selected_option_id = q.correct_option_id then q.marks else 0 end), 0)
      into v_possible, v_earned
      from public.exam_questions q left join public.exam_answers a on a.attempt_id = v_attempt.id and a.question_id = q.id
      where q.examination_id = v_attempt.examination_id and q.is_active;
    if v_possible <= 0 then
      update public.exam_attempts set status = 'invalidated', submitted_at = coalesce(submitted_at, now()), updated_at = now() where id = v_attempt.id;
      insert into public.admin_audit_logs(action, subject_type, subject_id, reason)
      values ('exam_attempt_invalidated', 'exam_attempt', v_attempt.id, 'No active scored questions at timeout.');
      continue;
    end if;
    v_percentage := (v_earned / v_possible) * 100;
    insert into public.exam_results(attempt_id, candidate_id, examination_id, earned_marks, possible_marks, percentage, qualification)
    values (v_attempt.id, v_attempt.candidate_id, v_attempt.examination_id, v_earned, v_possible, v_percentage,
      case when v_percentage >= v_exam.passing_percentage then 'pending_verification'::public.qualification_status else 'not_qualified'::public.qualification_status end)
    on conflict(attempt_id) do nothing;
    update public.exam_attempts set status = 'timed_out', submitted_at = coalesce(submitted_at, now()), updated_at = now() where id = v_attempt.id;
    insert into public.admin_audit_logs(action, subject_type, subject_id, reason, safe_metadata)
    values ('exam_auto_submitted', 'exam_attempt', v_attempt.id, 'Server timer expired.', jsonb_build_object('candidate_id', v_attempt.candidate_id));
    attempt_id := v_attempt.id;
    candidate_id := v_attempt.candidate_id;
    percentage := v_percentage;
    return next;
  end loop;
end;
$$;

create function public.verify_exam_result(p_result_id uuid, p_qualified boolean, p_reason text) returns public.exam_results
language plpgsql security definer set search_path = public, auth
as $$
declare v_result public.exam_results;
begin
  if not public.has_staff_role() then raise exception 'Not authorized' using errcode = '42501'; end if;
  select * into v_result from public.exam_results where id = p_result_id for update;
  if not found or v_result.qualification <> 'pending_verification' then raise exception 'Result is not awaiting verification' using errcode = '55000'; end if;
  if p_qualified and v_result.percentage < (select passing_percentage from public.examinations where id = v_result.examination_id) then
    raise exception 'Score is below the current threshold' using errcode = '23514';
  end if;
  update public.exam_results set qualification = case when p_qualified then 'qualified'::public.qualification_status else 'not_qualified'::public.qualification_status end,
    verified_by = auth.uid(), verified_at = now(), verification_note = left(coalesce(p_reason, ''), 1000)
    where id = p_result_id returning * into v_result;
  insert into public.admin_audit_logs(actor_id, action, subject_type, subject_id, reason)
  values (auth.uid(), case when p_qualified then 'exam_result_qualified' else 'exam_result_not_qualified' end, 'exam_result', p_result_id, left(coalesce(p_reason, ''), 1000));
  return v_result;
end;
$$;

create function public.approve_exam_discount(p_result_id uuid, p_reason text) returns public.enrollments
language plpgsql security definer set search_path = public, auth
as $$
declare v_result public.exam_results; v_course public.courses; v_enrollment public.enrollments;
begin
  if not public.has_admin_role() then raise exception 'Admin authorization required' using errcode = '42501'; end if;
  select * into v_result from public.exam_results where id = p_result_id for update;
  if not found or v_result.qualification <> 'qualified' or v_result.verified_at is null then raise exception 'Verified qualification is required' using errcode = '55000'; end if;
  select c.* into v_course from public.courses c join public.examinations e on e.course_id = c.id where e.id = v_result.examination_id;
  insert into public.enrollments(candidate_id, course_id, exam_result_id, status, approved_price_paise, approved_gst_inclusive, discount_approved_by, discount_approved_at)
  values (v_result.candidate_id, v_course.id, v_result.id, 'offered', v_course.qualified_price_paise, v_course.qualified_price_gst_inclusive, auth.uid(), now())
  on conflict(candidate_id, course_id) do update set exam_result_id = excluded.exam_result_id, status = 'offered',
    approved_price_paise = excluded.approved_price_paise, approved_gst_inclusive = excluded.approved_gst_inclusive,
    discount_approved_by = excluded.discount_approved_by, discount_approved_at = excluded.discount_approved_at, updated_at = now()
  returning * into v_enrollment;
  update public.exam_results set qualification = 'discount_approved' where id = p_result_id;
  insert into public.admin_audit_logs(actor_id, action, subject_type, subject_id, reason)
  values (auth.uid(), 'exam_discount_approved', 'exam_result', p_result_id, left(coalesce(p_reason, ''), 1000));
  return v_enrollment;
end;
$$;

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.leads enable row level security;
alter table public.applications enable row level security;
alter table public.examinations enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.exam_answers enable row level security;
alter table public.exam_results enable row level security;
alter table public.enrollments enable row level security;
alter table public.email_logs enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy "candidate reads own profile" on public.profiles for select to authenticated using (id = auth.uid() or public.has_staff_role());
create policy "candidate updates own safe profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = 'candidate');
create policy "admin manages profiles" on public.profiles for update to authenticated using (public.has_admin_role()) with check (public.has_admin_role());
create policy "active courses are public" on public.courses for select to anon, authenticated using (is_active or public.has_staff_role());
create policy "admin manages courses" on public.courses for all to authenticated using (public.has_admin_role()) with check (public.has_admin_role());
create policy "staff manages leads" on public.leads for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "candidate reads own application" on public.applications for select to authenticated using (candidate_id = auth.uid() or public.has_staff_role());
create policy "candidate creates own draft application" on public.applications for insert to authenticated
  with check (candidate_id = auth.uid() and status = 'draft' and assigned_reviewer_id is null and submitted_at is null and reviewed_at is null);
create policy "staff manages applications" on public.applications for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "candidate reads available exams" on public.examinations for select to authenticated using ((is_active and (opens_at is null or opens_at <= now()) and (closes_at is null or closes_at > now())) or public.has_staff_role());
create policy "staff manages exams" on public.examinations for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "question keys are staff only" on public.exam_questions for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "candidate reads own attempts" on public.exam_attempts for select to authenticated using (candidate_id = auth.uid() or public.has_staff_role());
create policy "staff manages attempts" on public.exam_attempts for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "candidate reads own answers" on public.exam_answers for select to authenticated using (exists(select 1 from public.exam_attempts a where a.id = attempt_id and a.candidate_id = auth.uid()) or public.has_staff_role());
create policy "staff manages answers" on public.exam_answers for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "candidate reads own results" on public.exam_results for select to authenticated using (candidate_id = auth.uid() or public.has_staff_role());
create policy "staff manages results" on public.exam_results for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "candidate reads own enrollments" on public.enrollments for select to authenticated using (candidate_id = auth.uid() or public.has_staff_role());
create policy "staff manages enrollments" on public.enrollments for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "staff reads email logs" on public.email_logs for select to authenticated using (public.has_staff_role());
create policy "admins read audit logs" on public.admin_audit_logs for select to authenticated using (public.has_admin_role());
create policy "admins append audit logs" on public.admin_audit_logs for insert to authenticated with check (public.has_admin_role() and actor_id = auth.uid());

revoke all on public.exam_questions from anon, authenticated;
grant execute on function public.finalize_exam_attempt(uuid) to authenticated;
grant execute on function public.submit_application(text, jsonb) to authenticated;
grant execute on function public.start_exam_attempt(uuid) to authenticated;
grant execute on function public.save_exam_answer(uuid, uuid, text) to authenticated;
grant execute on function public.get_attempt_questions(uuid) to authenticated;
grant execute on function public.verify_exam_result(uuid, boolean, text) to authenticated;
grant execute on function public.approve_exam_discount(uuid, text) to authenticated;
revoke execute on function public.approve_exam_discount(uuid, text) from anon;
revoke all on function public.finalize_expired_exam_attempts() from public, anon, authenticated;
grant execute on function public.finalize_expired_exam_attempts() to service_role;

insert into public.courses(slug, title, syllabus, standard_gst_treatment, is_active)
values ('frontend-tech-pack', 'Frontend Tech Pack',
  '[{"week":1,"title":"Web foundations","topics":["HTML","semantic markup","CSS","responsive design","Git"]},{"week":2,"title":"JavaScript","topics":["ES6+","DOM","async JavaScript","APIs","debugging"]},{"week":3,"title":"React","topics":["components","hooks","state management","TypeScript fundamentals"]},{"week":4,"title":"Practical development","topics":["applications","testing","debugging","deployment","AI-assisted development"]}]'::jsonb,
  'exclusive', false)
on conflict (slug) do nothing;
