"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { hasSupabaseConfig, createSupabaseServerClient } from "@/lib/supabase/server";
import { sendTransactionalEmail } from "@/lib/email/transactional";

export async function startExam(formData: FormData) {
  const parsed = z.uuid().safeParse(formData.get("examinationId"));
  if (!parsed.success || !hasSupabaseConfig()) redirect("/candidate?notice=exam-unavailable");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/candidate/login");
  const { data: existingAttempt } = await supabase.from("exam_attempts").select("id").eq("candidate_id", user.id).eq("examination_id", parsed.data).eq("status", "in_progress").maybeSingle();
  const { data: examination } = await supabase.from("examinations").select("title").eq("id", parsed.data).maybeSingle();
  const { data, error } = await supabase.rpc("start_exam_attempt", { p_examination_id: parsed.data });
  if (error || !data) redirect("/candidate?notice=exam-unavailable");
  if (!existingAttempt && user.email) await sendTransactionalEmail({ event: "exam_instructions", to: user.email, candidateId: user.id, context: { examTitle: examination?.title } });
  redirect(`/candidate/exam/${data.id}`);
}
