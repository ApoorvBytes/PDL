import Link from "next/link";
import BrandWordmark from "@/app/components/brand-wordmark";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { signOutCandidate } from "@/app/candidate/login/actions";
import { addQuestion, approveDiscount, createExamination, setExamActive, updateCourseSettings, updateLeadStatus, updateQuestion, verifyResult } from "./actions";

const noticeText: Record<string, string> = {
  setup: "Connect Supabase and apply the migration before using admin tools.",
  "invalid-exam": "Check the examination fields and try again.", "exam-error": "The examination could not be created.", "exam-created": "Examination created in inactive state.",
  "invalid-question": "Complete all question and answer fields.", "question-error": "The question could not be saved.", "question-added": "Question added to the bank.", "question-updated": "Question updated.",
  "exam-must-be-inactive": "Deactivate an examination before changing its question bank.", "exam-no-questions": "Add at least one active question before activating an examination.", "exam-status-updated": "Examination status updated.",
  "invalid-review": "Add a valid review decision and reason.", "review-error": "Result verification could not be saved.", "result-reviewed": "Result verification recorded.",
  "discount-error": "Discount approval requires a verified qualified result.", "discount-approved": "Discount approval and enrollment offer recorded.",
  "invalid-lead": "Choose a valid lead status.", "lead-error": "Lead status could not be updated.", "lead-updated": "Lead status updated.",
  "invalid-settings": "Check the course settings and try again.", "settings-error": "Course settings could not be saved.", "settings-updated": "Course settings saved.",
};

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!hasSupabaseConfig()) return <main className="portal-page"><Link href="/" className="portal-back">← Product Design Launchpad</Link><section className="portal-card"><span className="section-label">ADMIN WORKSPACE</span><h1>Admin access<br /><em>is not configured.</em></h1><p>Connect Supabase and create the first admin role through a trusted database migration before opening this workspace.</p></section></main>;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/candidate/login");
  const { data: profile } = await supabase.from("profiles").select("full_name,role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/candidate");
  const [leadsCount, applicationsCount, intakeCount, registrationsCount, completedCount, qualifiedCount, enrollmentsCount] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "submitted"),
    supabase.from("application_intakes").select("id", { count: "exact", head: true }),
    supabase.from("exam_attempts").select("id", { count: "exact", head: true }).in("status", ["registered", "scheduled", "in_progress"]),
    supabase.from("exam_attempts").select("id", { count: "exact", head: true }).in("status", ["submitted", "timed_out"]),
    supabase.from("exam_results").select("id", { count: "exact", head: true }).eq("qualification", "pending_verification"),
    supabase.from("enrollments").select("id", { count: "exact", head: true }).in("status", ["offered", "in_progress"]),
  ]);
  const [{ data: leads }, { data: intakes }, { data: pending }, { data: verifiedQualified }, { data: exams }, { data: course }, { data: questions }, { data: emailLogs }] = await Promise.all([
    supabase.from("leads").select("id,full_name,email,status,created_at").order("created_at", { ascending: false }).limit(12),
    supabase.from("application_intakes").select("id,full_name,email,phone,answers,readiness_status,submitted_at").order("submitted_at", { ascending: false }).limit(20),
    supabase.from("exam_results").select("id,candidate_id,examination_id,percentage,qualification,created_at").eq("qualification", "pending_verification").order("created_at", { ascending: true }).limit(20),
    supabase.from("exam_results").select("id,candidate_id,percentage,qualification,created_at").eq("qualification", "qualified").not("verified_at", "is", null).order("verified_at", { ascending: true }).limit(20),
    supabase.from("examinations").select("id,title,duration_seconds,passing_percentage,attempt_limit,is_active,created_at").order("created_at", { ascending: false }),
    supabase.from("courses").select("duration_days,standard_price_paise,standard_gst_treatment,qualified_price_paise,qualification_threshold,is_active").eq("slug", "frontend-tech-pack").maybeSingle(),
    supabase.from("exam_questions").select("id,examination_id,prompt,options,correct_option_id,marks,is_active,position").order("position"),
    supabase.from("email_logs").select("id,event_type,recipient,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const params = await searchParams;
  return <main className="admin-shell">
    <header className="admin-topbar"><BrandWordmark className="portal-wordmark" href="/"/><div><span>ADMIN · {profile.full_name || user.email}</span><form action={signOutCandidate}><button type="submit">Sign out</button></form></div></header>
    <div className="admin-layout"><aside className="admin-nav"><span className="section-label">WORKSPACE</span><a href="#overview">Overview</a><a href="#leads">Leads</a><a href="#exams">Examinations</a><a href="#verification">Result review</a><a href="#settings">Course settings</a></aside>
      <div className="admin-content"><div className="admin-heading"><div><span className="section-label">CONTROL ROOM</span><h1>Good work<br /><em>starts with clarity.</em></h1></div><span className="admin-date">FRONTEND TECH PACK<br />OPERATIONS</span></div>
        {params.notice && <div className="admin-notice" role="status">{noticeText[params.notice] ?? "Your change has been recorded."}</div>}
        <section id="overview" className="admin-section"><div className="admin-metrics">{[["New leads", leadsCount.count], ["Guided applications", intakeCount.count], ["Applications", applicationsCount.count], ["Exam registrations", registrationsCount.count], ["Completed exams", completedCount.count], ["Awaiting verification", qualifiedCount.count], ["Active enrollments", enrollmentsCount.count]].map(([label, count]) => <article className="admin-metric" key={label}><span>{label}</span><strong>{count ?? "—"}</strong></article>)}</div></section>
        <section id="leads" className="admin-section"><div className="admin-section-title"><div><span className="section-label">01 — INQUIRIES</span><h2>Recent leads</h2></div><span>{leads?.length ?? 0} SHOWN</span></div>{leads?.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Received</th><th>Status</th><th>Update</th></tr></thead><tbody>{leads.map((lead) => <tr key={lead.id}><td>{lead.full_name}</td><td>{lead.email}</td><td>{new Date(lead.created_at).toLocaleDateString("en-IN")}</td><td>{lead.status}</td><td><form action={updateLeadStatus} className="inline-admin-form"><input type="hidden" name="leadId" value={lead.id} /><select name="status" defaultValue={lead.status} aria-label={`Status for ${lead.full_name}`}><option value="new">New</option><option value="contacted">Contacted</option><option value="converted">Converted</option><option value="closed">Closed</option></select><button>Save</button></form></td></tr>)}</tbody></table></div> : <p className="admin-empty">No lead records yet.</p>}</section>
        <section className="admin-section"><div className="admin-section-title"><div><span className="section-label">01A — GUIDED APPLICATIONS</span><h2>Readiness submissions</h2></div><span>{intakes?.length ?? 0} SHOWN</span></div>{intakes?.length ? <div className="admin-intake-list">{intakes.map((intake) => <details className="admin-intake" key={intake.id}><summary><span><strong>{intake.full_name}</strong><small>{intake.email} · {intake.phone}</small></span><span className="admin-intake-status">{intake.readiness_status.replaceAll("_", " ")}</span><small>{new Date(intake.submitted_at).toLocaleDateString("en-IN")}</small></summary><dl>{Object.entries(intake.answers as Record<string, unknown>).map(([key, value]) => <div key={key}><dt>{key.replaceAll(/([A-Z])/g, " $1")}</dt><dd>{Array.isArray(value) ? value.join(", ") : String(value)}</dd></div>)}</dl></details>)}</div> : <p className="admin-empty">No guided applications have been submitted yet.</p>}</section>
        <section id="verification" className="admin-section"><div className="admin-section-title"><div><span className="section-label">02 — HUMAN REVIEW</span><h2>Results awaiting verification</h2></div><span>{pending?.length ?? 0} PENDING</span></div>{pending?.length ? pending.map((result) => <article className="review-card" key={result.id}><div><span className="review-id">CANDIDATE · {result.candidate_id.slice(0, 8).toUpperCase()}</span><strong>{Number(result.percentage).toFixed(2)}%</strong><small>Calculated on the server · {new Date(result.created_at).toLocaleDateString("en-IN")}</small></div><div className="review-actions"><form action={verifyResult}><input type="hidden" name="resultId" value={result.id} /><input type="hidden" name="qualified" value="true" /><input name="reason" required minLength={3} maxLength={1000} placeholder="Verification note" aria-label="Verification note for approval" /><button className="review-approve">Verify qualified</button></form><form action={verifyResult}><input type="hidden" name="resultId" value={result.id} /><input type="hidden" name="qualified" value="false" /><input name="reason" required minLength={3} maxLength={1000} placeholder="Review note" aria-label="Verification note for rejection" /><button className="review-reject">Mark not qualified</button></form></div></article>) : <p className="admin-empty">No results need review.</p>}
          <div className="admin-section-title admin-subsection-title"><div><span className="section-label">03 — DISCOUNT CONTROL</span><h2>Verified candidates</h2></div><span>{verifiedQualified?.length ?? 0} READY</span></div>{verifiedQualified?.length ? verifiedQualified.map((result) => <article className="review-card" key={result.id}><div><span className="review-id">CANDIDATE · {result.candidate_id.slice(0, 8).toUpperCase()}</span><strong>{Number(result.percentage).toFixed(2)}%</strong><small>Human verified · awaiting discount approval</small></div><form action={approveDiscount} className="review-actions"><input type="hidden" name="resultId" value={result.id} /><input name="reason" required minLength={3} maxLength={1000} placeholder="Approval note" aria-label="Reason for discount approval" /><button className="review-approve">Approve ₹{((course?.qualified_price_paise ?? 2800000) / 100).toLocaleString("en-IN")} offer</button></form></article>) : <p className="admin-empty">No verified candidates are awaiting discount approval.</p>}</section>
        <section id="exams" className="admin-section">
          <div className="admin-section-title"><div><span className="section-label">03 — ASSESSMENTS</span><h2>Examinations</h2></div><span>{exams?.length ?? 0} TOTAL</span></div>
          <form action={createExamination} className="admin-form admin-exam-create">
            <label>Exam name<input name="title" required minLength={3} maxLength={160} placeholder="Frontend readiness exam" /></label>
            <label>Duration (minutes)<input type="number" name="minutes" required min={1} max={480} defaultValue={45} /></label>
            <label>Passing threshold (%)<input type="number" name="threshold" required min={0} max={100} step="0.01" defaultValue={course?.qualification_threshold ?? 85} /></label>
            <label>Attempt limit<input type="number" name="attempts" required min={1} max={10} defaultValue={1} /></label>
            <button className="admin-button">Create inactive exam</button>
          </form>
          {exams?.map((exam) => {
            const examQuestions = questions?.filter((question) => question.examination_id === exam.id) ?? [];
            return <article className="exam-admin-card" key={exam.id}>
              <div className="exam-admin-heading"><div><strong>{exam.title}</strong><p>{Math.round(exam.duration_seconds / 60)} min · threshold {exam.passing_percentage}% · {exam.attempt_limit} attempt{exam.attempt_limit === 1 ? "" : "s"}</p><small>{examQuestions.length} questions · {exam.is_active ? "Active" : "Inactive · activate only after review"}</small></div>
                <form action={setExamActive}><input type="hidden" name="examinationId" value={exam.id} /><input type="hidden" name="active" value={exam.is_active ? "false" : "true"} /><button className="admin-button">{exam.is_active ? "Deactivate exam" : "Activate exam"}</button></form>
              </div>
              {!exam.is_active && examQuestions.map((question) => {
                const options = question.options as { id: string; text: string }[];
                return <form action={updateQuestion} className="admin-form admin-question-form" key={question.id}>
                  <input type="hidden" name="questionId" value={question.id} />
                  <label className="full-field">Question<input name="prompt" required minLength={4} maxLength={10000} defaultValue={question.prompt} /></label>
                  <label>Option A<input name="optionA" required maxLength={500} defaultValue={options.find((option) => option.id === "a")?.text} /></label>
                  <label>Option B<input name="optionB" required maxLength={500} defaultValue={options.find((option) => option.id === "b")?.text} /></label>
                  <label>Option C<input name="optionC" required maxLength={500} defaultValue={options.find((option) => option.id === "c")?.text} /></label>
                  <label>Option D<input name="optionD" required maxLength={500} defaultValue={options.find((option) => option.id === "d")?.text} /></label>
                  <label>Correct answer<select name="correct" defaultValue={question.correct_option_id}><option value="a">A</option><option value="b">B</option><option value="c">C</option><option value="d">D</option></select></label>
                  <label>Marks<input type="number" name="marks" min="0.01" max="100" step="0.01" defaultValue={question.marks} /></label>
                  <button className="admin-button">Save question {question.position}</button>
                </form>;
              })}
              {!exam.is_active && <form action={addQuestion} className="admin-form admin-question-form"><input type="hidden" name="examinationId" value={exam.id} /><label className="full-field">Add question<input name="prompt" required minLength={4} maxLength={10000} /></label><label>Option A<input name="optionA" required maxLength={500} /></label><label>Option B<input name="optionB" required maxLength={500} /></label><label>Option C<input name="optionC" required maxLength={500} /></label><label>Option D<input name="optionD" required maxLength={500} /></label><label>Correct answer<select name="correct" defaultValue="a"><option value="a">A</option><option value="b">B</option><option value="c">C</option><option value="d">D</option></select></label><label>Marks<input type="number" name="marks" min="0.01" max="100" step="0.01" defaultValue={1} /></label><button className="admin-button">Add question</button></form>}
            </article>;
          })}
        </section>
        <section id="settings" className="admin-section"><div className="admin-section-title"><div><span className="section-label">04 — CONFIGURATION</span><h2>Course settings</h2></div></div><form action={updateCourseSettings} className="admin-form admin-settings-form"><label>Duration (days)<input type="number" name="durationDays" min={1} max={365} defaultValue={course?.duration_days ?? 30} /></label><label>Standard price (₹)<input type="number" name="standardRupees" min={0} defaultValue={course ? course.standard_price_paise / 100 : 110000} /></label><label>Standard GST treatment<select name="standardGst" defaultValue={course?.standard_gst_treatment ?? "exclusive"}><option value="inclusive">Inclusive</option><option value="exclusive">GST added to fee</option></select></label><label>Exam-qualified price (₹)<input type="number" name="qualifiedRupees" min={0} defaultValue={course ? course.qualified_price_paise / 100 : 28000} /></label><label>Qualification threshold (%)<input type="number" name="threshold" min={0} max={100} step="0.01" defaultValue={course?.qualification_threshold ?? 85} /></label><label>Course visibility<select name="isActive" defaultValue={course?.is_active ? "true" : "false"}><option value="false">Hidden</option><option value="true">Public / applications open</option></select></label><button className="admin-button">Save settings</button></form></section>
        <section className="admin-section"><div className="admin-section-title"><div><span className="section-label">05 — DELIVERY</span><h2>Recent email logs</h2></div></div>{emailLogs?.length ? <div className="admin-email-list">{emailLogs.map((email) => <div key={email.id}><span>{email.event_type}</span><span>{email.recipient}</span><b className={`email-status email-${email.status}`}>{email.status}</b></div>)}</div> : <p className="admin-empty">Email events will appear when Resend is connected.</p>}</section>
      </div>
    </div>
  </main>;
}
