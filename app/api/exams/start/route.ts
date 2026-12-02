import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";

const bodySchema = z.object({ examinationId: z.uuid() });

export async function POST(request: Request) {
  if (!hasSupabaseConfig()) return NextResponse.json({ error: "Exam services are not configured." }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to start an examination." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid examination request." }, { status: 400 });
  const { data, error } = await supabase.rpc("start_exam_attempt", { p_examination_id: parsed.data.examinationId });
  if (error || !data) return NextResponse.json({ error: "This examination is unavailable or its attempt limit has been reached." }, { status: 409 });
  return NextResponse.json({ attemptId: data.id, expiresAt: data.expires_at, startedAt: data.started_at });
}
