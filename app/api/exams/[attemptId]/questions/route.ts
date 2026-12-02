import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";

export async function GET(_request: Request, context: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await context.params;
  if (!z.uuid().safeParse(attemptId).success) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (!hasSupabaseConfig()) return NextResponse.json({ error: "Exam services are not configured." }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to access this examination." }, { status: 401 });
  const { data, error } = await supabase.rpc("get_attempt_questions", { p_attempt_id: attemptId });
  if (error) return NextResponse.json({ error: "Questions are unavailable." }, { status: 404 });
  return NextResponse.json({ questions: data });
}
