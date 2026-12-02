"use server";

import { z } from "zod";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";

const answerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{8,18}$/),
  referralSource: z.string().min(1).max(100),
  currentStatus: z.string().min(1).max(100),
  currentRole: z.string().trim().min(2).max(160),
  experience: z.string().min(1).max(100),
  journey: z.string().trim().min(20).max(1500),
  goals: z.array(z.string()).min(1).max(3),
  blockers: z.array(z.string()).min(1).max(7),
  whyPdl: z.string().trim().min(30).max(1500),
  weeklyCommitment: z.string().min(1).max(100),
  startTiming: z.string().min(1).max(100),
  paymentPreference: z.string().min(1).max(160),
  contribution: z.string().trim().min(20).max(1200),
  outcome: z.string().trim().min(20).max(1000),
  feeAcknowledged: z.boolean(),
  contactConsent: z.boolean(),
  truthfulAnswers: z.boolean(),
});

export type ApplicationAnswers = z.infer<typeof answerSchema>;

export async function submitPublicApplication(answers: ApplicationAnswers, honeypot: string) {
  if (honeypot.trim()) return { ok: true };
  const parsed = answerSchema.safeParse(answers);
  if (!parsed.success) return { ok: false, reason: "invalid" as const };
  if (!parsed.data.feeAcknowledged || !parsed.data.contactConsent || !parsed.data.truthfulAnswers) return { ok: false, reason: "invalid" as const };
  if (!hasSupabaseConfig()) return { ok: false, reason: "setup" as const };

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("submit_public_application", {
      p_full_name: parsed.data.fullName,
      p_email: parsed.data.email,
      p_phone: parsed.data.phone,
      p_answers: parsed.data,
      p_readiness: answers.paymentPreference.startsWith("No, I’m not") || answers.weeklyCommitment !== "Yes — I can set aside 15–20 hours each week" ? "needs_more_time" : "ready_for_review",
    });
    if (error) return { ok: false, reason: "save" as const };
    return { ok: true };
  } catch {
    return { ok: false, reason: "save" as const };
  }
}
