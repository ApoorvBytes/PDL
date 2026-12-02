import Link from "next/link";
import BrandWordmark from "@/app/components/brand-wordmark";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { signOutCandidate } from "./login/actions";
import { startExam } from "./exams/actions";
import { submitApplication } from "./actions";

const displayStatus = (status: string) => status.replaceAll("_", " ");

export default async function CandidateDashboard({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!hasSupabaseConfig()) {
    return <main className="portal-page"><Link href="/" className="portal-back">← Product Design Launchpad</Link><section className="portal-card"><span className="section-label">CANDIDATE PORTAL</span><h1>Nearly<br /><em>ready.</em></h1><p>Candidate services will appear here once the Supabase project is connected.</p></section></main>;
  }
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/candidate/login");
  const [{ data: profile }, { data: applications }, { data: attempts }, { data: results }, { data: enrollments }, { data: exams }] = await Promise.all([
    supabase.from("profiles").select("full_name,role").eq("id", user.id).maybeSingle(),
    supabase.from("applications").select("id,status,submitted_at").eq("candidate_id", user.id).order("created_at", { ascending: false }),
    supabase.from("exam_attempts").select("id,status,started_at,expires_at,submitted_at,examination_id").eq("candidate_id", user.id).order("created_at", { ascending: false }),
    supabase.from("exam_results").select("id,percentage,qualification,verified_at").eq("candidate_id", user.id).order("created_at", { ascending: false }),
    supabase.from("enrollments").select("id,status,approved_price_paise,approved_gst_inclusive").eq("candidate_id", user.id),
    supabase.from("examinations").select("id,title,duration_seconds,attempt_limit,opens_at,closes_at").eq("is_active", true),
  ]);
  if (profile?.role !== "candidate") redirect("/");
  const params = await searchParams;
  const latestApplication = applications?.[0];
  const latestResult = results?.[0];
  const activeAttempt = attempts?.find((attempt) => attempt.status === "in_progress");

  return <main className="portal-shell">
    <header className="portal-topbar"><BrandWordmark className="portal-wordmark" href="/"/><div className="portal-user">{profile.full_name || user.email}<form action={signOutCandidate}><button type="submit">Sign out</button></form></div></header>
    <section className="portal-dashboard"><div className="portal-welcome"><span className="section-label">YOUR CANDIDATE SPACE</span><h1>Welcome{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : " back"}.</h1><p>Your Frontend Tech Pack application and exam updates, all in one place.</p></div>
      {params.notice === "exam-unavailable" && <div className="portal-alert" role="status">That exam is unavailable right now. Check the schedule or contact the team.</div>}
      {params.notice === "invalid-application" && <div className="portal-alert" role="alert">Add a little more detail to each answer and try again.</div>}
      {params.notice === "application-setup" && <div className="portal-alert" role="status">Application storage is not configured yet.</div>}
      {params.notice === "application-closed" && <div className="portal-alert" role="status">Applications are not open yet. Check back when the course team opens the application window.</div>}
      {params.notice === "application-submitted" && <div className="portal-success" role="status">Your application has been submitted for review.</div>}
      <div className="status-grid">
        <article className="status-card"><span>APPLICATION</span><strong>{latestApplication ? displayStatus(latestApplication.status) : "Not submitted"}</strong><small>{latestApplication?.submitted_at ? `Submitted ${new Date(latestApplication.submitted_at).toLocaleDateString("en-IN")}` : "Your application status will appear here."}</small></article>
        <article className="status-card"><span>ENTRANCE EXAM</span><strong>{activeAttempt ? "In progress" : attempts?.[0] ? displayStatus(attempts[0].status) : "Not registered"}</strong><small>{activeAttempt ? "Your server-timed attempt is active." : "Available examinations are listed below."}</small></article>
        <article className="status-card"><span>RESULT</span><strong>{latestResult ? displayStatus(latestResult.qualification) : "Pending"}</strong><small>{latestResult ? `${latestResult.percentage.toFixed(2)}% · ${latestResult.verified_at ? "verified" : "awaiting review"}` : "Result will appear after an exam is submitted."}</small></article>
        <article className="status-card"><span>ENROLLMENT</span><strong>{enrollments?.[0] ? displayStatus(enrollments[0].status) : "Not started"}</strong><small>{enrollments?.[0]?.approved_price_paise ? `Approved price ₹${(enrollments[0].approved_price_paise / 100).toLocaleString("en-IN")}${enrollments[0].approved_gst_inclusive ? " · inclusive of GST" : ""}` : "Enrollment information will appear after approval."}</small></article>
      </div>
      <section className="portal-section"><div className="portal-section-head"><div><span className="section-label">EXAM ACCESS</span><h2>Available examinations</h2></div><span className="portal-count">{exams?.length ?? 0} AVAILABLE</span></div>
        {activeAttempt && <Link href={`/candidate/exam/${activeAttempt.id}`} className="active-attempt">Continue your active examination <span>→</span></Link>}
        {exams?.length ? <div className="portal-exam-list">{exams.map((exam) => <article className="portal-exam" key={exam.id}><div><h3>{exam.title}</h3><p>{Math.round(exam.duration_seconds / 60)} minutes · Up to {exam.attempt_limit} attempt{exam.attempt_limit === 1 ? "" : "s"}</p></div><form action={startExam}><input type="hidden" name="examinationId" value={exam.id} /><button type="submit" className="portal-start">Start exam <span>↗</span></button></form></article>)}</div> : <div className="portal-empty"><span>01</span><p>No exam is open yet. We’ll show the instructions and schedule here when one is available.</p></div>}
      </section>
      {!latestApplication && <section className="portal-section"><div className="portal-section-head"><div><span className="section-label">APPLICATION</span><h2>Tell us a little about you</h2></div></div><form action={submitApplication} className="portal-form portal-application-form"><label>Your background<textarea name="background" required minLength={10} maxLength={1500} placeholder="What have you studied or worked on so far?" /></label><label>Why does Frontend Tech Pack interest you?<textarea name="motivation" required minLength={20} maxLength={2000} placeholder="What would you like to learn or build?" /></label><label>Hours you can set aside each week<input type="number" name="weeklyHours" required min={1} max={80} defaultValue={8} /></label><label className="consent-label"><input type="checkbox" name="contactConsent" required />I agree that Product Design Launchpad may contact me about my application and exam updates.</label><p>Submit only information you are comfortable sharing. The course team will review this application.</p><button className="button button-primary" type="submit">Submit application <span className="arrow">→</span></button></form></section>}
    </section>
  </main>;
}
