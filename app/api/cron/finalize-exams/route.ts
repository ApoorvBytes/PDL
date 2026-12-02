import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getAuthUserEmail, sendTransactionalEmail } from "@/lib/email/transactional";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Exam services are not configured." }, { status: 503 });
  const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await supabase.rpc("finalize_expired_exam_attempts");
  if (error) return NextResponse.json({ error: "Expired attempts could not be finalized." }, { status: 500 });
  await Promise.all((data ?? []).map(async (attempt: { candidate_id: string; percentage: number }) => {
    const recipient = await getAuthUserEmail(attempt.candidate_id);
    if (recipient) await sendTransactionalEmail({ event: "exam_completion", to: recipient, candidateId: attempt.candidate_id, context: { score: Number(attempt.percentage).toFixed(2) } });
  }));
  return NextResponse.json({ finalized: data?.length ?? 0 });
}
