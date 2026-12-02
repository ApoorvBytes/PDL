# Design System — Product Design Launchpad / Frontend Tech Pack

## Reference observations

The inspected PDL marketing page has a dark plum-to-black visual field, fine grid lines in the hero, bold centered headline, pale text, a quiet top bar with wordmark and compact menu, and a rounded dark metric panel. The page uses a long editorial narrative: proof, learning, curriculum, mentor/community support, pricing, admissions, FAQs, and repeated primary application CTAs. The reference's assets and brand marks are not to be copied. Its headings, typography values, exact palette, spacing scale, breakpoints, and interactions are not fully measurable from the available inspection and should not be represented as measured facts.

## Proposed original visual direction

A polished technical learning identity that nods to the reference's dark editorial hero while making the course's code/build focus distinct. Use a deep ink/plum base with restrained violet accent, warm off-white surfaces for long reading sections, and one clear electric-lime or coral action color only after brand approval. Favor typography with strong display/sans contrast, readable body widths, monospace labels for technical metadata, generous vertical rhythm, and real course UI/code imagery commissioned or generated for this project. Do not copy the reference logo, photographs, mentor profiles, learners, or testimonials.

## Tokens (initial proposal; tune after approved brand assets)

- `color.canvas`: `#100D18`
- `color.surface`: `#1A1525`
- `color.surface-raised`: `#241D32`
- `color.text-primary`: `#F7F4FA`
- `color.text-muted`: `#B8B1C3`
- `color.border`: `rgba(255,255,255,0.12)`
- `color.brand`: `#A88BFF`
- `color.action`: `#D9FF68` (provisional; replace if inconsistent with approved identity)
- `color.light-canvas`: `#F7F5F2`
- `radius.card`: `20px`; `radius.control`: `12px`; `radius.pill`: `999px`
- `space`: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px
- `content.max`: 1200px; `reading.max`: 720px
- Motion: short opacity/position transitions only; honor `prefers-reduced-motion` and keep essential content visible without animation.

## Typography

Use a licensed, accessible contemporary sans family for headings/body and a system monospace for code/labels until brand fonts are provided. Suggested scale: display 64/1.02 desktop, 44/1.06 tablet, 38/1.08 mobile; H2 44/1.1, H3 28/1.2; body 18/1.6; labels 13/1.4. Avoid tiny supporting text. These are starting values, not a claim about the reference site's actual font.

## Components

- Header: compact brand mark, primary nav, account link, single high-contrast Apply CTA; collapse to accessible menu.
- Announcement: neutral course update only; no scarcity language.
- Buttons: primary, secondary, text; visible focus ring and disabled/loading states.
- Metric/proof panel: only verified metrics; default to course facts rather than invented outcomes.
- Curriculum week cards/accordion: editable course data; label proposed syllabus.
- Pricing comparison: preserve standard GST uncertainty; make exam price condition and admin approval prominent beside it.
- Status badges: clear candidate lifecycle states with text plus color.
- Testimonial/mentor placeholder: visibly label “Example placeholder — replace with approved content.”
- FAQ accordion: keyboard-accessible disclosure with single clear question and answer.
- Forms: persistent labels, help text, validation, privacy/consent notice when needed, success/error state.
- Candidate dashboard cards; question navigation/timer/submit confirmation; admin data table and review drawer.

## Layout and accessibility

Use responsive grid/flex layouts, a consistent content grid, at least WCAG AA color contrast, semantic headings/landmarks, keyboard-accessible menus and accordions, form error association, reduced motion, and mobile-safe target sizes. Test at mobile, tablet, and desktop widths during implementation.

## Imagery

Use original technical/editorial visuals: authentic browser/code surfaces, learning artifacts created for the project, and abstract but purposeful texture. Any external stock imagery must be licensed. Do not reuse the reference site's images or alumni. Avoid using AI-generated faces to imply real mentors or students.
