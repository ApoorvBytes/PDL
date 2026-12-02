import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";

const bodySchema = z.object({ questionId: z.uuid(), selectedOptionId: z.string().min(1).max(100).nullable() });

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function POST(request: Request, context: { params: Promise<{ attemptId: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  const { attemptId } = await context.params;
  if (!z.uuid().safeParse(attemptId).success) return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  if (!hasSupabaseConfig()) return NextResponse.json({ error: "Exam services are not configured." }, { status: 503 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid answer." }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to save an answer." }, { status: 401 });
  const { data, error } = await supabase.rpc("save_exam_answer", {
    p_attempt_id: attemptId,
    p_question_id: parsed.data.questionId,
    p_selected_option_id: parsed.data.selectedOptionId,
  });
  if (error) return NextResponse.json({ error: "Answer could not be saved. Check that the attempt is still open." }, { status: 409 });
  return NextResponse.json({ savedAt: data });
}
