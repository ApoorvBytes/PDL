"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { sendTransactionalEmail } from "@/lib/email/transactional";

const applicationSchema = z.object({
  background: z.string().trim().min(10).max(1500),
  motivation: z.string().trim().min(20).max(2000),
  weeklyHours: z.coerce.number().int().min(1).max(80),
  contactConsent: z.literal(true),
});

export async function submitApplication(formData: FormData) {
  const parsed = applicationSchema.safeParse({ background: formData.get("background"), motivation: formData.get("motivation"), weeklyHours: formData.get("weeklyHours"), contactConsent: formData.get("contactConsent") === "on" });
  if (!parsed.success) redirect("/candidate?notice=invalid-application");
  if (!hasSupabaseConfig()) redirect("/candidate?notice=application-setup");
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/candidate/login");
  const { error } = await supabase.rpc("submit_application", {
    p_course_slug: "frontend-tech-pack",
    p_answers: parsed.data,
  });
  if (error) redirect("/candidate?notice=application-closed");
  if (user.email) {
    await sendTransactionalEmail({ event: "application_confirmation", to: user.email, candidateId: user.id });
    const internalRecipient = process.env.INTERNAL_LEADS_EMAIL;
    if (internalRecipient) await sendTransactionalEmail({ event: "internal_lead_notification", to: internalRecipient, candidateId: user.id, context: { email: user.email } });
  }
  revalidatePath("/candidate");
  redirect("/candidate?notice=application-submitted");
}
