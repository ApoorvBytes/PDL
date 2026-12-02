# Product Design Launchpad — Frontend Tech Pack

Project workspace for the Frontend Tech Pack education platform.

## Status

The repository was empty at inspection. Analysis, planning and design tokens are documented. A custom Next.js application is implemented in `app/`: public course page with horizontally scrollable PDL feature and alumni sections, detailed pages for all four proposed Frontend Tech Pack weeks, candidate registration/login and portal, timed exam flow, admin dashboard, server-side scoring and approval actions, and transactional email hooks. PDL alumni stories are clearly separated from Frontend Tech Pack outcomes. The Supabase schema and server-side functions are drafted in `supabase/migrations/`, but have not been applied to a live project. The reference site was inspected at [productdesignlaunchpad.com](https://productdesignlaunchpad.com/); only its broad hierarchy informed this original design. See [PROJECT_PLAN.md](PROJECT_PLAN.md).

## Product

A one-month Frontend Tech Pack course with a public marketing experience, candidate application and portal, online entrance exam, server-side scoring, administrator-verified discount qualification, enrollment workflow, and transactional email.

## Proposed stack

Next.js + TypeScript, Tailwind CSS, Framer Motion, Supabase (PostgreSQL, Auth, RLS), Zod, Resend, Vitest, Playwright, and Vercel. See [ARCHITECTURE.md](ARCHITECTURE.md).

## Commercial rules

- Standard course fee: ₹1,10,000 plus applicable GST. The exact GST amount is additional and should be shown on the invoice; no rate is asserted here.
- Exam-qualified price: ₹28,000 inclusive of GST, conditional on exam result and admin approval.
- Qualification threshold: configurable, currently proposed at 85%.
- Supplied PDL product-design alumni stories are shown as brand testimonials, with a clear note that they are not Frontend Tech Pack outcomes. Do not imply otherwise.
- Do not assert unprovided course hours, project deliverables, job outcomes, seat limits, or scarcity.

## Setup

Node.js 24 and npm are used in the current workspace. Install dependencies with `npm install`, then run `npm run dev`. Verified checks: `npm run lint`, `npm run typecheck`, `npm test` (5 qualification-boundary tests), and `npm run build`. If npm reports locked package folders on Windows, stop duplicate installs before retrying. Never commit production credentials; use the deployment secret store and an ignored `.env.local` file.

The candidate, exam, and admin paths are implemented in code but need live Supabase configuration and integration/E2E verification. The migration has not been applied; Resend email and Vercel cron need credentials/configuration. Payment processing, admin search/filter/export, and schedule-management UI are not implemented. See the current stage and limitation notes in [PROJECT_PLAN.md](PROJECT_PLAN.md).
