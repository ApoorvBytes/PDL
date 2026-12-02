# Project Plan — Product Design Launchpad / Frontend Tech Pack

## Repository inspection

- Inspected on 2 December 2026 in `C:\Users\Hp\Desktop\PDL\v2`.
- Workspace contains no application source, package manifest, lockfile, or existing design docs.
- No project work was overwritten.
- The requested reference, `https://productdesignlaunchpad.com/`, was reachable and inspected as page content and at the current browser viewport. A visual capture showed a deep plum-to-black hero, fine grid texture, oversized centered white headline, restrained header, and a dark four-metric card. A mobile-width screenshot was not separately taken; responsive behavior beyond the observed narrow viewport remains to be verified during implementation.
- Reference content is used only to understand information hierarchy and conversion flow. Do not reuse source code, logo, images, learner names, testimonials, or claims unless explicitly supplied by the user. The user supplied three PDL product-design alumni stories; the site labels them as PDL brand stories and states they are not Frontend Tech Pack outcomes. Reference commercial and cohort details are not applicable to this course.

## Reference analysis

### Navigation and conversion

- Header: wordmark on the left; avatar/profile image and compact hamburger/menu control on the right in the inspected viewport. Page content includes links for Alumni, Mentors, Project Showcase, Hire from Us, Masterclass, and an advisor CTA. In-page anchors map to Highlights, Success stories, Learner projects, Curriculum, and Admissions.
- Primary CTA appears in the hero as “Apply Now and Check Eligibility”; a secondary CTA offers the curriculum. The eligibility/application CTA recurs after major proof, learning, pricing, admissions, and at the page end.
- Conversion path is presented as eligibility/application → interview/review → enrollment. For Frontend Tech Pack, replace that flow with application → online exam → server-calculated result → admin verification → conditional discount decision → enrollment.

### Section-by-section implementation checklist

- [ ] Announcement bar: only show a date/cohort announcement once confirmed; otherwise use a neutral program label.
- [ ] Responsive navigation: course, curriculum, learning format, admissions, pricing, FAQ; candidate sign-in and primary Apply CTA.
- [ ] Hero: Frontend Tech Pack positioning, one-month duration, concise summary, Apply CTA, curriculum anchor. Do not promise outcomes.
- [ ] Credibility: company introduction and real credentials supplied by PDL; placeholders until verified.
- [ ] Problem statement: explain scattered frontend learning without asserting unsupported learner statistics.
- [ ] Course overview and learning outcomes: foundations-to-practice framing.
- [ ] Technical skills: HTML/CSS, JavaScript, React, TypeScript basics, testing, deployment, AI-assisted workflow.
- [ ] Four-week proposed curriculum with explicit “proposed / subject to approval” label and editable data.
- [ ] Practical project section: project deliverables need confirmation; avoid promising portfolio projects before approval.
- [ ] Learning method, mentorship, and AI-assisted development: describe only confirmed delivery details; otherwise mark as proposed.
- [x] Testimonials: three user-supplied PDL alumni testimonials with portraits and transition labels; clearly scoped to product-design programs, not Frontend Tech Pack.
- [ ] Mentor profiles: placeholders until names, biographies, and consented images are supplied.
- [ ] Eligibility: confirm prerequisites and expected commitment.
- [ ] Online exam flow: explain steps, timing, scoring review, and that browser exams cannot guarantee cheating prevention.
- [x] Pricing: standard ₹1,10,000 plus applicable GST; conditional exam-qualified ₹28,000 inclusive of GST, subject to exam qualification and admin approval.
- [ ] Application workflow: link to a real application form/portal once backend exists.
- [ ] FAQs: clarify duration, proposed syllabus, exam, threshold, admin verification, and pricing terms.
- [ ] Final CTA and footer: functional links, contact details only after they are provided.
- [ ] Candidate portal: registration/login, application and exam status, exam instructions, exam engine, result and enrollment information.
- [ ] Exam engine: server-authoritative timing/scoring, persistent answers, attempt limits, auto-submit, duplicate-submit protection, score history, audit trail.
- [ ] Admin dashboard: protected, role-based overview; leads, applications, question bank/exams, verification, discounts, enrollments, email logs, settings, and audit history.
- [ ] Email: reusable Resend templates and delivery logging for the specified transactional events.
- [ ] Database: migrations, constraints, indexes, status types, RLS, development-only seed data.
- [ ] Accessibility/responsive behavior: keyboard paths, form labels, focus states, contrast, reduced motion, desktop/tablet/mobile layouts.
- [ ] QA: tests only after implementation is requested/authorized in scope; project brief calls for unit, integration, E2E, responsive and security verification.

## Proposed controlled stages

1. Reference and repository analysis (completed for this planning pass).
2. Architecture, trust boundaries, schema and unresolved business inputs (documented in `ARCHITECTURE.md`; pending business confirmation).
3. Design tokens and component plan (documented in `DESIGN_SYSTEM.md`).
4. Public website (custom implementation includes horizontal PDL perks and alumni-story scrollers, a Certificate of Completion section, and clickable detail pages for each of the four proposed Frontend Tech Pack weeks. Alumni stories are labeled as product-design program stories, not Frontend Tech Pack outcomes. TypeScript check passes; landing page, candidate routes and four week routes returned HTTP 200 in local smoke checks. Visual browser review was blocked by the computer-use service timeout.)
5. Applications and lead handling (application form/server action, consent capture, active-course validation and lead storage RPC implemented; requires Supabase migration/configuration for live persistence).
6. Candidate authentication and portal (registration, login, protected candidate area, application/exam status and enrollment information implemented; live auth not integration-tested).
7. Exam engine and secure scoring (candidate exam runner, answer persistence endpoints, server-authoritative timer/scoring, submission idempotency and scheduled expired-attempt finalizer implemented. SQL migration is drafted but unapplied; no live database integration test).
8. Admin dashboard, verification and enrollment (role-gated admin dashboard and server actions for lead status, question banks, exams, verification, discount approval and course settings implemented. Lead search/filter/export, full schedule UI and broad enrollment operations remain incomplete; live authorization not integration-tested).
9. Email integration (Resend templates, delivery logging and event hooks implemented; delivery is unavailable until credentials and verified sender configuration are supplied and has not been integration-tested).
10. Automated checks, security review, and deployment preparation (lint, typecheck, 5 qualification boundary unit tests, and production build pass. Integration/E2E/responsive/browser/security verification and deployment setup remain outstanding).

Each application stage must be built and reviewed in small runnable increments. A feature is not complete until it is implemented and verified. The custom Next.js page is the source of truth for the product; further work will stay in this repository.

## Missing business decisions and assets

- Confirm the applicable GST rate and final invoice presentation, refund/cancellation terms, and payment provider. Standard-price treatment is confirmed as ₹1,10,000 plus GST.
- Confirm course schedule, instructor hours, teaching format, cohort dates, class timings, expected weekly commitment, project deliverables, assessment policy, and certificate terms.
- Confirm eligibility prerequisites, supported regions/languages, exam duration, question count, attempt limits, scheduling rules, identity checks, accommodations, retakes, score rounding, review/appeal policy, and result SLA.
- Confirm discount validity window, how the ₹28,000 offer can be redeemed, enrollment deadlines, and whether any other conditions apply.
- Supply approved logo/brand assets, fonts/colors if fixed, authorized mentor identities/bios/photos, authentic testimonials with consent, contact details, legal entity/business address, privacy notice, terms, and support email.
- Supply Supabase project, Resend account/domain, Vercel project/team, sender identity, DNS configuration and approved environment configuration. Do not place secrets in source control or request them in chat.
- Confirm admin roles and who is authorized to verify scores and approve discounts.

## External services / credentials required later

Supabase URL and public anon key, server-only Supabase service role key (never client exposed), Resend API key and verified sender domain, Vercel project access, and optionally a payment provider account. Provision through approved secret management; do not invent values or commit them.

## Current limitations

This project is being built directly in this repository as a custom Next.js application. No website-generation extension is part of the implementation. The current code has not been connected to production services; live credentials must be provisioned through secret management, and the database migration must be reviewed and applied before candidate or admin workflows can be called production-ready.
