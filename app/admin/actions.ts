"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { getAuthUserEmail, sendTransactionalEmail } from "@/lib/email/transactional";
import { formatRupees } from "@/lib/course/config";

async function requireAdmin() {
  if (!hasSupabaseConfig()) redirect("/admin?notice=setup");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/candidate/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/candidate");
  return { supabase, user };
}

export async function createExamination(formData: FormData) {
  const parsed = z.object({ title: z.string().trim().min(3).max(160), minutes: z.coerce.number().int().min(1).max(480), threshold: z.coerce.number().min(0).max(100), attempts: z.coerce.number().int().min(1).max(10) }).safeParse({
    title: formData.get("title"), minutes: formData.get("minutes"), threshold: formData.get("threshold"), attempts: formData.get("attempts"),
  });
  if (!parsed.success) redirect("/admin?notice=invalid-exam");
  const { supabase, user } = await requireAdmin();
  const { data: course } = await supabase.from("courses").select("id").eq("slug", "frontend-tech-pack").single();
  if (!course) redirect("/admin?notice=setup");
  const { data: examination, error } = await supabase.from("examinations").insert({ course_id: course.id, title: parsed.data.title, duration_seconds: parsed.data.minutes * 60, passing_percentage: parsed.data.threshold, attempt_limit: parsed.data.attempts, created_by: user.id, is_active: false }).select("id").single();
  if (error) redirect("/admin?notice=exam-error");
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "examination_created", subject_type: "examination", subject_id: examination.id, reason: "created_inactive" });
  revalidatePath("/admin");
  redirect("/admin?notice=exam-created");
}

export async function addQuestion(formData: FormData) {
  const parsed = z.object({ examinationId: z.uuid(), prompt: z.string().trim().min(4).max(10000), optionA: z.string().trim().min(1).max(500), optionB: z.string().trim().min(1).max(500), optionC: z.string().trim().min(1).max(500), optionD: z.string().trim().min(1).max(500), correct: z.enum(["a", "b", "c", "d"]), marks: z.coerce.number().positive().max(100) }).safeParse({
    examinationId: formData.get("examinationId"), prompt: formData.get("prompt"), optionA: formData.get("optionA"), optionB: formData.get("optionB"), optionC: formData.get("optionC"), optionD: formData.get("optionD"), correct: formData.get("correct"), marks: formData.get("marks"),
  });
  if (!parsed.success) redirect("/admin?notice=invalid-question");
  const { supabase, user } = await requireAdmin();
  const { count } = await supabase.from("exam_questions").select("id", { count: "exact", head: true }).eq("examination_id", parsed.data.examinationId);
  const options = [parsed.data.optionA, parsed.data.optionB, parsed.data.optionC, parsed.data.optionD].map((text, index) => ({ id: String.fromCharCode(97 + index), text }));
  const { data: question, error } = await supabase.from("exam_questions").insert({ examination_id: parsed.data.examinationId, prompt: parsed.data.prompt, options, correct_option_id: parsed.data.correct, marks: parsed.data.marks, position: (count ?? 0) + 1, is_active: true }).select("id").single();
  if (error) redirect("/admin?notice=question-error");
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "exam_question_created", subject_type: "exam_question", subject_id: question.id, reason: "added_to_inactive_exam" });
  revalidatePath("/admin");
  redirect("/admin?notice=question-added");
}

export async function updateQuestion(formData: FormData) {
  const parsed = z.object({ questionId: z.uuid(), prompt: z.string().trim().min(4).max(10000), optionA: z.string().trim().min(1).max(500), optionB: z.string().trim().min(1).max(500), optionC: z.string().trim().min(1).max(500), optionD: z.string().trim().min(1).max(500), correct: z.enum(["a", "b", "c", "d"]), marks: z.coerce.number().positive().max(100) }).safeParse({
    questionId: formData.get("questionId"), prompt: formData.get("prompt"), optionA: formData.get("optionA"), optionB: formData.get("optionB"), optionC: formData.get("optionC"), optionD: formData.get("optionD"), correct: formData.get("correct"), marks: formData.get("marks"),
  });
  if (!parsed.success) redirect("/admin?notice=invalid-question");
  const { supabase, user } = await requireAdmin();
  const { data: question } = await supabase.from("exam_questions").select("id,examination_id,examinations!inner(is_active)").eq("id", parsed.data.questionId).maybeSingle();
  if (!question || question.examinations[0]?.is_active) redirect("/admin?notice=exam-must-be-inactive");
  const options = [parsed.data.optionA, parsed.data.optionB, parsed.data.optionC, parsed.data.optionD].map((text, index) => ({ id: String.fromCharCode(97 + index), text }));
  const { error } = await supabase.from("exam_questions").update({ prompt: parsed.data.prompt, options, correct_option_id: parsed.data.correct, marks: parsed.data.marks, updated_at: new Date().toISOString() }).eq("id", question.id);
  if (error) redirect("/admin?notice=question-error");
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "exam_question_updated", subject_type: "exam_question", subject_id: question.id, reason: "updated_while_exam_inactive" });
  revalidatePath("/admin");
  redirect("/admin?notice=question-updated");
}

export async function setExamActive(formData: FormData) {
  const parsed = z.object({ examinationId: z.uuid(), active: z.enum(["true", "false"]) }).safeParse({ examinationId: formData.get("examinationId"), active: formData.get("active") });
  if (!parsed.success) redirect("/admin?notice=invalid-exam");
  const { supabase, user } = await requireAdmin();
  const isActive = parsed.data.active === "true";
  if (isActive) {
    const { count } = await supabase.from("exam_questions").select("id", { count: "exact", head: true }).eq("examination_id", parsed.data.examinationId).eq("is_active", true);
    if (!count) redirect("/admin?notice=exam-no-questions");
  }
  const { error } = await supabase.from("examinations").update({ is_active: isActive, updated_at: new Date().toISOString() }).eq("id", parsed.data.examinationId);
  if (error) redirect("/admin?notice=exam-error");
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: isActive ? "examination_activated" : "examination_deactivated", subject_type: "examination", subject_id: parsed.data.examinationId });
  revalidatePath("/admin");
  revalidatePath("/candidate");
  redirect("/admin?notice=exam-status-updated");
}

export async function verifyResult(formData: FormData) {
  const parsed = z.object({ resultId: z.uuid(), qualified: z.enum(["true", "false"]), reason: z.string().trim().min(3).max(1000) }).safeParse({ resultId: formData.get("resultId"), qualified: formData.get("qualified"), reason: formData.get("reason") });
  if (!parsed.success) redirect("/admin?notice=invalid-review");
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("verify_exam_result", { p_result_id: parsed.data.resultId, p_qualified: parsed.data.qualified === "true", p_reason: parsed.data.reason });
  if (error) redirect("/admin?notice=review-error");
  const { data: result } = await supabase.from("exam_results").select("candidate_id,percentage").eq("id", parsed.data.resultId).maybeSingle();
  if (result) {
    const email = await getAuthUserEmail(result.candidate_id);
    if (email) await sendTransactionalEmail({ event: parsed.data.qualified === "true" ? "qualification" : "result_verification", to: email, candidateId: result.candidate_id, context: { score: Number(result.percentage).toFixed(2) } });
  }
  revalidatePath("/admin");
  redirect("/admin?notice=result-reviewed");
}

export async function approveDiscount(formData: FormData) {
  const parsed = z.object({ resultId: z.uuid(), reason: z.string().trim().min(3).max(1000) }).safeParse({ resultId: formData.get("resultId"), reason: formData.get("reason") });
  if (!parsed.success) redirect("/admin?notice=invalid-review");
  const { supabase } = await requireAdmin();
  const { data: result } = await supabase.from("exam_results").select("candidate_id").eq("id", parsed.data.resultId).maybeSingle();
  const { data: enrollment, error } = await supabase.rpc("approve_exam_discount", { p_result_id: parsed.data.resultId, p_reason: parsed.data.reason });
  if (error) redirect("/admin?notice=discount-error");
  if (result) {
    const email = await getAuthUserEmail(result.candidate_id);
    if (email) await sendTransactionalEmail({ event: "enrollment_confirmation", to: email, candidateId: result.candidate_id, context: { price: enrollment ? formatRupees(Number(enrollment.approved_price_paise)) : undefined } });
  }
  revalidatePath("/admin");
  redirect("/admin?notice=discount-approved");
}

export async function updateLeadStatus(formData: FormData) {
  const parsed = z.object({ leadId: z.uuid(), status: z.enum(["new", "contacted", "converted", "closed"]) }).safeParse({ leadId: formData.get("leadId"), status: formData.get("status") });
  if (!parsed.success) redirect("/admin?notice=invalid-lead");
  const { supabase, user } = await requireAdmin();
  const { error } = await supabase.from("leads").update({ status: parsed.data.status, updated_at: new Date().toISOString() }).eq("id", parsed.data.leadId);
  if (error) redirect("/admin?notice=lead-error");
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "lead_status_updated", subject_type: "lead", subject_id: parsed.data.leadId, reason: `status:${parsed.data.status}` });
  revalidatePath("/admin");
  redirect("/admin?notice=lead-updated");
}

export async function updateCourseSettings(formData: FormData) {
  const parsed = z.object({ durationDays: z.coerce.number().int().min(1).max(365), standardRupees: z.coerce.number().int().min(0).max(10000000), qualifiedRupees: z.coerce.number().int().min(0).max(10000000), threshold: z.coerce.number().min(0).max(100), standardGst: z.enum(["inclusive", "exclusive"]), isActive: z.enum(["true", "false"]) }).safeParse({
    durationDays: formData.get("durationDays"), standardRupees: formData.get("standardRupees"), qualifiedRupees: formData.get("qualifiedRupees"), threshold: formData.get("threshold"), standardGst: formData.get("standardGst"), isActive: formData.get("isActive"),
  });
  if (!parsed.success) redirect("/admin?notice=invalid-settings");
  const { supabase, user } = await requireAdmin();
  const { data: course } = await supabase.from("courses").select("id").eq("slug", "frontend-tech-pack").single();
  if (!course) redirect("/admin?notice=setup");
  const { error } = await supabase.from("courses").update({ duration_days: parsed.data.durationDays, standard_price_paise: parsed.data.standardRupees * 100, qualified_price_paise: parsed.data.qualifiedRupees * 100, qualification_threshold: parsed.data.threshold, standard_gst_treatment: parsed.data.standardGst, is_active: parsed.data.isActive === "true", updated_at: new Date().toISOString() }).eq("id", course.id);
  if (error) redirect("/admin?notice=settings-error");
  await supabase.from("admin_audit_logs").insert({ actor_id: user.id, action: "course_settings_updated", subject_type: "course", subject_id: course.id, reason: "pricing_and_course_duration" });
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin?notice=settings-updated");
}
