import Link from "next/link";
import BrandWordmark from "@/app/components/brand-wordmark";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { ExamRunner } from "../exam-runner";

export default async function CandidateExam({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  if (!hasSupabaseConfig()) return <main className="portal-page"><section className="portal-card"><h1>Exam setup<br /><em>is pending.</em></h1><p>Connect the Supabase project to open examination attempts.</p><Link href="/candidate">Return to portal →</Link></section></main>;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/candidate/login");
  const { data: attempt } = await supabase.from("exam_attempts").select("id,status,expires_at,examination_id").eq("id", attemptId).eq("candidate_id", user.id).maybeSingle();
  if (!attempt) notFound();
  if (attempt.status !== "in_progress") redirect("/candidate");
  if (!attempt.expires_at || Date.parse(attempt.expires_at) <= Date.now()) {
    await supabase.rpc("finalize_exam_attempt", { p_attempt_id: attempt.id });
    const { data: result } = await supabase.from("exam_results").select("percentage,qualification").eq("attempt_id", attempt.id).maybeSingle();
    return <main className="portal-page"><section className="portal-card"><span className="section-label">EXAM SUBMITTED</span><h1>Time’s<br /><em>up.</em></h1><p>{result ? `Your server-calculated result is ${Number(result.percentage).toFixed(2)}%. Status: ${result.qualification.replaceAll("_", " ")}.` : "Your answers have been submitted for server-side scoring."}</p><Link href="/candidate">Return to candidate portal →</Link></section></main>;
  }
  const [{ data: questions }, { data: answers }] = await Promise.all([
    supabase.rpc("get_attempt_questions", { p_attempt_id: attempt.id }),
    supabase.from("exam_answers").select("question_id,selected_option_id").eq("attempt_id", attempt.id),
  ]);
  const savedAnswers = Object.fromEntries((answers ?? []).filter((answer) => answer.selected_option_id).map((answer) => [answer.question_id, answer.selected_option_id as string]));
  return <main className="exam-page"><header className="portal-topbar"><BrandWordmark className="portal-wordmark" href="/"/><Link href="/candidate" className="exam-exit">Exit examination</Link></header><div className="exam-container">{questions ? <ExamRunner attemptId={attempt.id} expiresAt={attempt.expires_at} questions={questions} savedAnswers={savedAnswers} /> : <div className="portal-alert">Questions could not be loaded. Return to your portal and contact the team.</div>}</div></main>;
}
