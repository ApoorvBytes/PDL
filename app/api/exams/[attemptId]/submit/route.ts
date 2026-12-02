import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { sendTransactionalEmail } from "@/lib/email/transactional";

export async function POST(request: Request, context: { params: Promise<{ attemptId: string }> }) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  try {
    if (!origin || !host || new URL(origin).host !== host) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  } catch { return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 }); }
  const { attemptId } = await context.params;
  if (!z.uuid().safeParse(attemptId).success) return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  if (!hasSupabaseConfig()) return NextResponse.json({ error: "Exam services are not configured." }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to submit this examination." }, { status: 401 });
  const { data: attempt } = await supabase.from("exam_attempts").select("status").eq("id", attemptId).eq("candidate_id", user.id).maybeSingle();
  const { data, error } = await supabase.rpc("finalize_exam_attempt", { p_attempt_id: attemptId });
  if (error || !data) return NextResponse.json({ error: "Submission could not be completed." }, { status: 409 });
  if (attempt?.status === "in_progress" && user.email) await sendTransactionalEmail({ event: "exam_completion", to: user.email, candidateId: user.id });
  return NextResponse.json({ resultId: data.id, qualification: data.qualification, percentage: data.percentage });
}
