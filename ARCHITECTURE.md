# Architecture — Frontend Tech Pack

## Application shape

Start with one Next.js App Router application in TypeScript. Keep marketing pages, candidate portal, server routes/actions, and admin workspace in one deployable Vercel app. Use Supabase PostgreSQL and Supabase Auth. Use Zod at all server input boundaries, Resend for transactional email, Tailwind for styling, and Framer Motion only for restrained progressive enhancement.

## Core areas

- Public: landing page, curriculum, admissions/exam explanation, conditional pricing, FAQ, application entry.
- Candidate: authenticated profile, application, exam registration/schedule, instructions, timed MCQ attempt, result/qualification state, enrollment.
- Admin: authorized dashboard, candidate/lead review, configurable course and pricing, exam/question management, attempts and score verification, discounts/enrollment, email logs, settings, audit trail.
- Server: authentication/authorization helpers, application writes, exam lifecycle, scoring, qualification state transitions, notification dispatch.

## Trust boundaries

1. The browser receives only the current candidate's permitted profile, application, exam instructions and question/option presentation. Correct answers, private question bank fields, other candidates, admin flags, service role credentials and unverified score authority remain server-only.
2. Exam start creates an attempt on the server with `started_at`, `expires_at`, and allowed duration. The server checks the deadline on every save/submit. Browser timer is informational only.
3. Answers are persisted through authorized server endpoints. Final score is recomputed from server-held answer keys in one transaction; submission is idempotent. Client-submitted score/qualification is ignored.
4. A score >= the configurable threshold transitions to `pending_verification`, not to an approved discount. Only an authorized admin action after review sets verified/approved qualification. All decisions are audited.
5. Candidate reads and writes are scoped by authenticated `auth.uid()` through RLS and server checks. Admin roles are checked server-side and represented in trusted profile/role records; hidden UI controls do not grant rights.
6. Rate limits and spam controls protect registration/application and exam mutations. Validate all input with Zod. Keep service credentials exclusively in server runtime.
7. A web exam does not prevent cheating. Product copy must describe this accurately.

## Proposed relational schema

Use UUID primary keys and UTC timestamps. Migrations are authoritative. Add appropriate foreign keys, checks, uniqueness constraints, indexes on foreign keys and high-use status/date filters.

- `profiles`: `id` references `auth.users`, display name, role (`candidate`, `reviewer`, `admin`), contact fields, timestamps.
- `courses`: title, editable four-week syllabus JSON or normalized modules, duration, instructional-hours setting, deliverables, active status, timestamps.
- `leads`: source, contact/consent fields, lead status, created/updated timestamps; minimize retained fields.
- `applications`: candidate/course foreign keys, editable answers, status, submitted/reviewed timestamps, assigned reviewer.
- `examinations`: course FK, title, duration, configurable threshold, attempt limit, availability window, active state, version/timestamps.
- `exam_questions`: exam FK, prompt, options JSON, correct answer data, marks, order, active flag. Restrict key material from candidate-facing roles/policies.
- `exam_attempts`: candidate/exam FKs, attempt number, state, server start/expiry/submission timestamps, unique idempotency token, score/result references.
- `exam_answers`: attempt/question FKs, selected option, saved timestamp; unique `(attempt_id, question_id)`.
- `exam_results`: attempt FK, server-calculated earned/possible marks, percentage using sufficient precision, provisional status, verified status/reviewer/time, audit references.
- `enrollments`: candidate/course/application FKs, qualification FK, status, approved price snapshot, GST display snapshot, dates.
- `email_logs`: candidate/application FK where applicable, event/template/recipient metadata, provider message ID, delivery status, safe error detail, timestamps. Never store API secrets.
- `admin_audit_logs`: actor, action, subject type/id, limited before/after data, reason, timestamp, request metadata with privacy minimization.

## Status transitions

Application: `draft → submitted → under_review → accepted | declined | withdrawn`.

Exam attempt: `registered → scheduled → in_progress → submitted | timed_out | invalidated`.

Result/qualification: `pending_calculation → pending_verification → qualified | not_qualified`; qualified may advance to `discount_approved`. Require reviewer identity and timestamp for verification/approval.

Enrollment: `not_started → offered → in_progress → completed | withdrawn`.

Qualification uses exact server-side percentage comparison against a configurable threshold. At the proposed 85% threshold, 84.99% does not qualify; 85.00% qualifies provisionally; anything higher also qualifies provisionally. Rounding is display-only unless business rules explicitly approve another method.

## RLS and server policy outline

- Candidate can read/update only their own safe profile fields, application, attempts, answers, results and enrollment; forbid edits to trusted role, score, threshold, price approval, or status fields.
- Candidate can read active exam question presentation and their attempt-scoped questions, never answer keys or inactive/private bank data.
- Reviewers/admins use explicit role policies and server-side checks. Reviewers get only assigned or permitted candidate data; admins have separately audited management rights.
- Writes that affect exam state, scores, qualification, prices, roles or enrollment pass through server logic with transaction + audit record.
- Service role bypass remains server-only; RLS is still required as defense in depth for user-scoped access.

## Emails

Use server-rendered reusable templates; validate recipient and event state before sending. Events include application confirmation, exam registration/instructions, completion, result verification, qualification, enrollment, and internal lead notice. Log provider message ID and delivery/error states; retry transient failures safely and make event dispatch idempotent.

## Deployment

Vercel hosts the Next.js app. Supabase hosts database/auth. Resend handles email. Keep environment-specific secrets in deployment secret storage and `.env.local` (ignored). Configure migrations and least-privileged service access before production. Production deployment, payment, identity verification and legal copy depend on business decisions listed in `PROJECT_PLAN.md`.
