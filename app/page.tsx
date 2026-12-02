import Image from "next/image";
import Link from "next/link";
import { formatRupees, getPublicCourseConfig } from "@/lib/course/config";
import StickyApplyBar from "@/app/components/sticky-apply-bar";
import BrandWordmark from "@/app/components/brand-wordmark";

const coursePerks = [
  ["Live learning", "Work through frontend ideas with an instructor and ask questions as they come up. Session schedule is shared before enrollment."],
  ["Recorded deep dives", "Revisit explanations and practical examples after live learning. PDL materials describe one-year access to recordings."],
  ["Weekly practice", "Short, structured assignments help turn concepts into code you can inspect, revise and discuss."],
  ["Mentor and peer community", "Get a place to share progress, talk through blockers and learn alongside other candidates."],
  ["Industry perspective", "Guest sessions can connect course concepts with how frontend work is approached in product teams."],
  ["Interview preparation", "Practice frontend concepts, code walkthroughs and explaining implementation trade-offs."],
];

function getFaqs(course: Awaited<ReturnType<typeof getPublicCourseConfig>>) {
  const threshold = `${course.qualificationThreshold.toLocaleString("en-IN", { maximumFractionDigits: 2 })}%`;
  const standardGst = course.standardGstTreatment === "inclusive" ? "GST is included in the listed fee" : course.standardGstTreatment === "exclusive" ? `GST is added to ${formatRupees(course.standardPricePaise)}` : "GST treatment pending confirmation";
  return [
    ["How long is the course, and when does it start?", `The proposed learning plan is ${course.durationDays} days (four weeks). A confirmed start date, class calendar and weekly timetable have not been published yet.`],
    ["How many live class hours are included?", "The course plan describes live learning, but the total live hours and session frequency for Frontend Tech Pack are not confirmed on this page. Ask the team for the cohort schedule before enrolling."],
    ["What will I learn and build?", "The proposed syllabus covers semantic HTML, responsive CSS, JavaScript, APIs, React, TypeScript fundamentals, testing, debugging and deployment. Weekly practice and an application build are planned; the project brief, number of deliverables and review criteria are still awaiting approval."],
    ["What mentor support is included?", "The learning experience describes mentor guidance and a peer community. The number and format of one-to-one sessions, mentor response times and support channels for this course have not been confirmed."],
    ["What interview preparation is included?", "The planned preparation covers frontend concepts, problem-solving answers, code walkthroughs and discussing a project. Mock interview availability, session count and individual feedback arrangements are not confirmed yet."],
    ["Will I receive a certificate?", "A Certificate of Completion is planned for candidates who complete the course requirements. The assessment and completion criteria will be published with the approved syllabus."],
    ["Who can apply, and how large is the cohort?", "The entry requirements and cohort size for Frontend Tech Pack have not been confirmed yet. The application is an initial readiness check, not an admission offer."],
    ["How does the exam-qualified price work?", `A score of at least ${threshold} on the online entrance exam makes a candidate provisionally eligible. The score is calculated on the server and must be verified by an administrator before the ${formatRupees(course.qualifiedPricePaise)} conditional price can be approved.`],
    [`What is the GST treatment for the ${formatRupees(course.standardPricePaise)} standard price?`, course.standardGstTreatment === "exclusive" ? `GST is added to the ${formatRupees(course.standardPricePaise)} course fee. The applicable GST amount will appear on the invoice.` : `The standard price is ${standardGst}.`],
    ["Does the online exam prevent cheating?", "No browser-based exam can guarantee that. Exam timing and scoring will be server-authoritative, and the rules will be shared before the attempt."],
  ];
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "→"}</span>;
}

export default async function Home() {
  const course = await getPublicCourseConfig();
  const threshold = `${course.qualificationThreshold.toLocaleString("en-IN", { maximumFractionDigits: 2 })}%`;
  const durationLabel = course.durationDays === 30 ? "one month" : `${course.durationDays} days`;
  const standardGst = course.standardGstTreatment === "inclusive" ? "GST included in listed fee" : course.standardGstTreatment === "exclusive" ? "GST added to listed fee" : "GST treatment pending confirmation";
  return (
    <main>
      <div className="announcement"><span className="announcement-dot" /> A new course in the making <span className="announcement-separator">/</span> Frontend Tech Pack</div>

      <header className="site-header">
        <BrandWordmark href="#top" />
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#course">The course</a>
          <a href="#benefits">What you’ll gain</a>
          <a href="#curriculum">Curriculum</a>
          <a href="#stories">Learner stories</a>
          <a href="#admissions">Admissions</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="nav-cta" href="#apply">Explore the course <Arrow diagonal /></a>
      </header>

      <nav className="mobile-section-nav" aria-label="Quick course navigation">
        <a href="#course">Overview</a>
        <a href="#benefits">Benefits</a>
        <a href="#curriculum">Curriculum</a>
        <a href="#course-details">Details</a>
        <a href="#pricing">Fees</a>
        <a href="#stories">Stories</a>
        <a href="#apply">Apply <span aria-hidden="true">↗</span></a>
      </nav>

      <section className="hero" id="top">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line" /> THE NEXT BUILD STARTS HERE</div>
          <h1>Make the web<br /><em>make sense.</em></h1>
          <p className="hero-copy">A proposed {durationLabel} journey through frontend fundamentals, from your first semantic page to a React application you can explain.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#curriculum">Explore the curriculum <Arrow /></a>
            <a className="button button-quiet" href="#admissions">See how admission works</a>
          </div>
          <div className="hero-note"><span className="note-check">↳</span> Frontend Tech Pack <span className="note-dot">·</span> {durationLabel} <span className="note-dot">·</span> PDL</div>
        </div>
        <div className="hero-art" aria-label="Abstract code editor illustration">
          <div className="code-window">
            <div className="window-bar"><div className="window-dots"><i /><i /><i /></div><span>hello-world.tsx</span><span className="window-signal">LIVE PREVIEW <b /></span></div>
            <div className="editor">
              <div className="line-numbers">01<br />02<br />03<br />04<br />05<br />06<br />07<br />08<br />09</div>
              <pre><span className="code-purple">const</span> <span className="code-blue">future</span> = <span className="code-orange">(&#123; you &#125;)</span> <span className="code-purple">=&gt;</span> &#123;{"\n"}<span className="indent"><span className="code-purple">return</span> <span className="code-blue">&lt;Something</span> <span className="code-green">worth building</span><span className="code-blue"> /&gt;</span></span>{"\n"}&#125;{"\n\n"}<span className="code-purple">export default</span> <span className="code-orange">future</span></pre>
            </div>
            <div className="preview-pane"><span className="preview-label">A SMALL IDEA,</span><span className="preview-headline">made<br /><i>real.</i></span><span className="preview-rule" /><span className="preview-footer">YOUR NEXT LINE STARTS HERE <span>↗</span></span></div>
            <div className="window-foot"><span>main&nbsp; / &nbsp;index.tsx</span><span>UTF-8&nbsp; · &nbsp;TypeScript</span><span>Ln 05, Col 12</span></div>
          </div>
          <div className="art-caption"><span className="caption-plus">✳</span> THE INTERFACE IS ONLY THE BEGINNING</div>
        </div>
        <div className="hero-bottom"><span>01 / A DIFFERENT WAY TO LEARN</span><span>SCROLL TO EXPLORE <span className="down-arrow">↓</span></span></div>
      </section>

      <div className="program-ribbon" aria-label="Frontend Tech Pack program elements"><div className="program-ribbon-track">{["FOUR-WEEK COURSE", "LIVE LEARNING", "MENTOR GUIDANCE", "WEEKLY PRACTICE", "PEER COMMUNITY", "CERTIFICATE OF COMPLETION", "INTERVIEW PREPARATION"].map((item) => <span key={item}>{item}<b>✦</b></span>)}</div></div>

      <section className="alumni-logo-section" aria-labelledby="alumni-logo-title">
        <div className="alumni-logo-heading"><h2 id="alumni-logo-title">PDL ALUMNI WORK AT</h2><p>Organizations named across PDL programs · not Frontend Tech Pack outcomes</p></div>
        <div className="alumni-logo-window" aria-label="Scrolling PDL alumni company wordmarks">
          <div className="alumni-logo-track">
            {[0, 1].map((copy) => <div className="alumni-logo-set" key={copy} aria-hidden={copy === 1}>
              {["PhonePe", "Accenture", "Razorpay", "upstox", "Classplus", "PayU", "Microsoft", "Tata CLiQ", "CRED", "Paytm", "Blinkit", "American Express"].map((brand, index) => <span className={`alumni-wordmark alumni-wordmark-${index % 6}`} key={brand}>{brand}</span>)}
            </div>)}
          </div>
        </div>
      </section>

      <section className="course-strip" id="course">
        <div className="strip-intro"><span className="section-label">01 — THE IDEA</span><h2>Learn the <span>why</span><br />behind the what.</h2></div>
        <p className="strip-copy">Learning frontend can feel like collecting disconnected snippets. Frontend Tech Pack is designed as a clear sequence: understand the browser, learn to reason in JavaScript, compose with React, and practice shipping thoughtful interfaces.</p>
        <div className="strip-stamp"><span>PDL</span><small>BUILD<br />WITH INTENT</small></div>
      </section>

      <section className="method-section">
        <div className="method-header"><div><span className="section-label">02 — THE APPROACH</span><h2>Good code starts<br />with <span>good questions.</span></h2></div><p>Learn the building blocks, then connect them to decisions you can explain. The course plan is still proposed; delivery format and project work will be confirmed by the team.</p></div>
        <div className="method-grid">
          <article className="method-card method-card-wide"><div className="card-index">A<span> / </span>01</div><div className="method-icon icon-brackets">&lt; / &gt;</div><h3>Foundations<br />that hold up</h3><p>Work from semantic structure and responsive CSS toward the JavaScript that makes interfaces respond.</p><span className="card-foot">HTML · CSS · JS</span></article>
          <article className="method-card method-card-offset"><div className="card-index">A<span> / </span>02</div><div className="method-icon icon-nodes"><i /><i /><i /><i /><i /></div><h3>Systems of<br />small pieces</h3><p>Explore components, state and reusable patterns that make larger interfaces easier to reason about.</p><span className="card-foot">REACT · TYPESCRIPT</span></article>
          <article className="method-card method-card-wide method-card-sand"><div className="card-index">A<span> / </span>03</div><div className="method-icon icon-spark">✳</div><h3>Practice with<br />purpose</h3><p>Proposed practice includes application work, testing, debugging and deployment. The final deliverables are awaiting approval.</p><span className="card-foot">MAKE · TEST · REFINE</span></article>
        </div>
      </section>

      <section className="course-benefits-section" id="benefits">
        <div className="benefits-heading"><div><span className="section-label">A PRACTICAL COURSE, NOT A TOPIC LIST</span><h2>Understand it.<br /><span>Use it. Explain it.</span></h2></div><p>The proposed course is designed to connect frontend concepts to real interface work, then help you communicate what you built and why. Exact class format and interview-preparation sessions are subject to course-team confirmation.</p></div>
        <div className="benefit-grid">
          <article className="benefit-card"><span className="benefit-number">01 / TECHNICAL DEPTH</span><h3>Know how the pieces<br />work together.</h3><p>Build understanding from browser fundamentals into JavaScript and React. Learn how markup, styles, state, events and APIs combine to create an interface—and how to trace a bug when one part misbehaves.</p><ul><li>Semantic HTML and accessible structure</li><li>Responsive CSS and layout decisions</li><li>JavaScript, DOM, async code and APIs</li><li>React components, hooks, state and TypeScript basics</li></ul></article>
          <article className="benefit-card benefit-card-lilac"><span className="benefit-number">02 / HANDS-ON PRACTICE</span><h3>Move from examples<br />to your own builds.</h3><p>Practice translating a small interface brief into working UI, refine it across screen sizes, connect data, and use browser tools to debug. The proposed final week brings testing and deployment into the workflow.</p><ul><li>Write and revise code, not only watch demos</li><li>Build components and connect UI to data</li><li>Debug, test and improve your implementation</li><li>Use AI tools thoughtfully and review their output</li></ul></article>
          <article className="benefit-card benefit-card-dark"><span className="benefit-number">03 / INTERVIEW PREPARATION</span><h3>Be ready to talk<br />through your thinking.</h3><p>The planned preparation strand focuses on explaining concepts and decisions clearly—not memorizing answers. Practice formats, mock-interview availability and feedback arrangements will be confirmed by PDL.</p><ul><li>Review common HTML, CSS, JavaScript and React concepts</li><li>Structure answers to frontend problem-solving questions</li><li>Walk through code and explain trade-offs</li><li>Present a project clearly and discuss what you would improve</li></ul></article>
        </div>
        <p className="benefits-caveat">A one-month course can build a stronger foundation through focused practice; it cannot promise mastery of every tool or a job outcome. Final syllabus, depth, project scope and interview format remain subject to approval.</p>
      </section>

      <section className="perks-section" id="perks"><div className="perks-heading"><span className="section-label section-label-light">THE LEARNING EXPERIENCE</span><h2>More than a playlist.<br /><em>A path with people.</em></h2><p>These are the learning features described for PDL. Exact delivery details for Frontend Tech Pack will be confirmed with the cohort.</p></div><div className="perks-scroller" aria-label="Course learning features" tabIndex={0}>{coursePerks.map(([title, description], index) => <article className="perk-card" key={title}><span>0{index + 1} / PDL PERK</span><h3>{title}</h3><p>{description}</p></article>)}</div><p className="horizontal-hint">SCROLL SIDEWAYS TO EXPLORE <span>→</span></p></section>

      <section className="certificate-section" id="certificate"><figure className="certificate-preview"><Image src="/certificate-preview.svg" alt="Preview design of a Frontend Tech Pack Certificate of Completion" width={1000} height={650} /></figure><div className="certificate-copy"><span className="section-label">A RECORD OF WHAT YOU COMPLETED</span><h2>Certificate of<br /><em>Completion.</em></h2><p>Candidates who complete the Frontend Tech Pack course requirements will receive a Certificate of Completion. The exact completion criteria will be shared with the approved syllabus.</p><span className="certificate-preview-note">SAMPLE ARTWORK · FINAL CERTIFICATE DESIGN TO BE CONFIRMED</span></div><a className="certificate-link" href="#curriculum">See the proposed curriculum <Arrow diagonal /></a></section>

      <section className="curriculum-section" id="curriculum">
        <div className="curriculum-heading"><div><span className="section-label section-label-light">03 — THE MAP</span><h2>Four weeks.<br /><span>Connected ideas.</span></h2></div><div className="curriculum-aside"><span className="proposal-tag">PROPOSED CURRICULUM</span><p>A starting syllabus for PDL to review. The level of depth will be set with the teaching team.</p></div></div>
        <div className="week-list">{course.syllabus.map((week) => <Link href={`/curriculum/week/${week.week}`} className="week-row" key={week.week}><span className="week-number">{String(week.week).padStart(2, "0")}<small> / {String(course.syllabus.length).padStart(2, "0")}</small></span><div className="week-main"><h3>{week.title}</h3><p>{week.note ?? "Proposed curriculum module · details subject to course-team approval."}</p></div><div className="week-topics">{week.topics.map((topic) => <span key={topic}>{topic}</span>)}</div><span className="week-link-hint">VIEW WEEK <Arrow diagonal /></span></Link>)}</div>
        <div className="curriculum-bottom"><span>BUILT TO BUILD ON ITSELF</span><span>FOUNDATION <b>→</b> INTERACTION <b>→</b> APPLICATION</span></div>
      </section>

      <section className="course-details-section" id="course-details" aria-labelledby="course-details-heading">
        <div className="course-details-heading"><span className="section-label">BEFORE YOU ENROL</span><h2 id="course-details-heading">What’s planned.<br /><em>What’s still to confirm.</em></h2><p>See what the current Frontend Tech Pack outline covers, and which delivery details are not published yet.</p></div>
        <div className="course-details-grid">
          <article><span>01 / CURRICULUM</span><h3>Four weeks of frontend foundations</h3><p>The proposed path moves from HTML and responsive CSS to JavaScript, React, APIs, testing and deployment. Open each week above for the topic outline.</p><b>Topics published · depth subject to approval</b></article>
          <article><span>02 / PRACTICE</span><h3>Weekly exercises and an application build</h3><p>Practice is planned around writing, revising and debugging code. The named project brief, number of deliverables and review criteria are not confirmed yet.</p><b>Practice described · project brief pending</b></article>
          <article><span>03 / MENTORSHIP</span><h3>Mentor guidance and peer learning</h3><p>The course experience describes mentor guidance and a learner community. One-to-one session count, cadence and support channels have not been published for this course.</p><b>Support format pending confirmation</b></article>
          <article><span>04 / INTERVIEWS</span><h3>Prepare to explain what you build</h3><p>The planned interview strand covers frontend concepts, problem-solving, code walkthroughs and project discussion. Mock interview and feedback details are still to be confirmed.</p><b>Preparation topics planned · format pending</b></article>
          <article><span>05 / SCHEDULE</span><h3>Get the cohort calendar before enrolling</h3><p>The course is planned for {course.durationDays} days. A start date, weekly timetable and total live class hours are not published yet.</p><b>Start date and hours pending</b></article>
          <article><span>06 / COMPLETION</span><h3>Certificate of Completion</h3><p>A certificate is planned for candidates who complete the course requirements. The assessment and completion criteria will be shared with the approved syllabus.</p><b>Certificate listed · criteria pending</b></article>
        </div>
        <p className="course-details-footnote">These are the current published details for Frontend Tech Pack. Confirm the cohort schedule, mentor format, project scope and completion rules with the team before paying.</p>
      </section>

      <section className="admissions-section" id="admissions">
        <div className="admissions-copy"><span className="section-label">04 — THE WAY IN</span><h2>A fair shot<br />starts with <span>clarity.</span></h2><p>Start with a short readiness check. If you continue, the candidate portal explains any next steps, including an entrance exam when one is available. Provisional exam eligibility begins at {threshold}; a team member verifies qualifying results.</p><Link className="text-link" href="/apply">Start your application <Arrow diagonal /></Link></div>
        <div className="admission-steps"><div className="admission-step"><span>01</span><div><h3>Register</h3><p>Share your details so the team can provide application and exam information.</p></div><b>↗</b></div><div className="admission-step"><span>02</span><div><h3>Take the online exam</h3><p>Follow the instructions, complete your attempt, and submit your answers.</p></div><b>↗</b></div><div className="admission-step"><span>03</span><div><h3>Wait for verification</h3><p>Results are calculated on the server. An administrator reviews every qualifying score.</p></div><b>↗</b></div><div className="admission-step"><span>04</span><div><h3>See your next step</h3><p>Your account will show the verified outcome and any enrollment information.</p></div><b>↗</b></div><div className="verification-note"><span>!</span><p>A browser-based exam cannot guarantee prevention of cheating. Exam duration, schedule and attempt rules are still to be confirmed.</p></div></div>
      </section>

      <section className="pricing-section" id="pricing">
        <div className="pricing-title"><span className="section-label">05 — THE INVESTMENT</span><h2>Clear terms.<br /><span>No surprises.</span></h2><p>Two prices, with the exam condition stated up front.</p></div>
        <div className="price-cards"><article className="price-card price-standard"><span className="price-kicker">STANDARD COURSE FEE</span><div className="price-amount">{formatRupees(course.standardPricePaise)}</div><p className="price-gst">{standardGst}</p><div className="price-divider"/><ul><li>Frontend Tech Pack</li><li>Proposed duration: {durationLabel}</li><li>Applicable GST is added to the listed fee</li></ul><Link href="/apply" className="price-link">Start your application <Arrow /></Link></article><article className="price-card price-conditional"><div className="conditional-top"><span className="price-kicker">EXAM-QUALIFIED PRICE</span><span className="conditional-mark">✳</span></div><div className="price-amount">{formatRupees(course.qualifiedPricePaise)}</div><p className="price-gst">{course.qualifiedGstInclusive ? "Inclusive of GST" : "GST treatment pending confirmation"} · conditional</p><div className="price-divider"/><ul><li>Score at least {threshold} on the online exam</li><li>Server-calculated score</li><li>Admin verification and approval required</li></ul><Link href="/apply" className="price-link">Check readiness <Arrow /></Link></article></div>
      </section>

      <section className="story-section" id="stories">
        <div className="story-intro"><span className="section-label section-label-light">LEARNER STORIES</span><h2>Why learners value<br /><em>Product Design Launchpad.</em></h2><p>These alumni describe the mentorship, practice and community they found in PDL’s product-design programs.</p><p className="story-scope-note">These stories are about PDL’s product-design programs. They are not Frontend Tech Pack learner outcomes.</p></div>
        <div className="story-list">
          <article className="story-card"><div className="story-path"><span>COMPLETE BEGINNER</span><b>B.Tech <i>→</i> Senior Product Designer</b></div><blockquote>“Graduating feels amazing. Before this, <strong>I was designing in isolation.</strong> PDL gave me a community and hands-on experience that you just can’t get from reading online. <strong>The one-on-one mentor sessions and cohort discussions were invaluable.</strong> If you want to stop reading and start practising, this is it.”</blockquote><div className="story-person"><Image src="https://cdn.prod.website-files.com/65c9bb45908bada967384343/65d71dd38621a9439998b111_srishti_avatar.jpeg" alt="Srishti Mittal" width={44} height={44} /><div><strong>Srishti Mittal</strong><span>Senior Product Designer · Attentive</span></div></div></article>
          <article className="story-card"><div className="story-path"><span>CAREER SWITCHER</span><b>Pastry Chef <i>→</i> Product Designer</b></div><blockquote>“<strong>Rohan has been a wonderful mentor</strong> and has helped me build a strong foundation in the field of UX. He has an in-depth understanding of the discipline and is always available to answer questions and provide helpful advice. I’m truly grateful for his guidance throughout.”</blockquote><div className="story-person"><Image src="https://cdn.prod.website-files.com/65c9bb45908bada967384343/65d7298adc7c238d3408e7b8_surya_avatar.jpeg" alt="Surya Mohan" width={44} height={44} /><div><strong>Surya Mohan</strong><span>Product Designer · GreenStitch</span></div></div></article>
          <article className="story-card"><div className="story-path"><span>DESIGNER LEVELLING UP</span><b>UI Developer <i>→</i> Senior Product Designer</b></div><blockquote>“PDL as a concept definitely helps you know how to connect the dots. I was transitioning from a developer to a designer, so I joined. And I eventually landed a job as a UX engineer, which is a combination of development and design.”</blockquote><div className="story-person"><Image src="https://cdn.prod.website-files.com/65c9bb45908bada967384343/65d71c3ab5edb00dd56b8da3_sumit_avatar.jpeg" alt="Sumit Sharma" width={44} height={44} /><div><strong>Sumit Sharma</strong><span>Senior Product Designer · Cars24</span></div></div></article>
        </div>
        <div className="story-employers"><span>ORGANIZATIONS NAMED IN THESE ALUMNI STORIES</span><div className="story-employers-scroll"><b>Attentive</b><b>GreenStitch</b><b>Cars24</b></div></div>
      </section>

      <section className="faq-section" id="faq"><div className="faq-heading"><span className="section-label">06 — GOOD TO KNOW</span><h2>Before you<br /><span>get started.</span></h2><p>Questions about the course, admissions and payment? Find the published details here.</p></div><div className="faq-list">{getFaqs(course).map(([question, answer], index) => <details className="faq-item" key={question}><summary><span className="faq-number">{String(index + 1).padStart(2, "0")}</span><span>{question}</span><b>+</b></summary><p>{answer}</p></details>)}</div></section>

      <section className="apply-section" id="apply"><div className="apply-orbit" aria-hidden="true"/><span className="section-label section-label-light">07 — YOUR NEXT STEP</span><h2>Curious where<br /><em>you could go?</em></h2><p>Share your goals and see whether Frontend Tech Pack fits your current plans.</p><Link className="button button-primary button-apply" href="/apply">Apply now & check eligibility <Arrow diagonal /></Link><small>This is an initial readiness check, not an offer of admission.</small></section>

      <footer className="site-footer"><BrandWordmark href="#top" className="footer-wordmark"/><div className="footer-note"><span>FRONTEND TECH PACK</span><p>Proposed course overview<br />Curriculum subject to approval</p></div><div className="footer-links"><a href="#perks">Learning experience</a><a href="#certificate">Certificate</a><a href="#curriculum">Curriculum</a><a href="#stories">Learner stories</a><a href="#admissions">Admissions</a><a href="#pricing">Pricing</a><a href="#faq">FAQs</a></div><div className="footer-bottom"><span>© Product Design Launchpad</span><span>MADE TO BE LEARNED, BUILT & UNDERSTOOD <b>✳</b></span><a href="#top">BACK TO TOP ↑</a></div></footer>
      <StickyApplyBar durationDays={course.durationDays} price={formatRupees(course.standardPricePaise)} gstTreatment={standardGst} />
    </main>
  );
}
