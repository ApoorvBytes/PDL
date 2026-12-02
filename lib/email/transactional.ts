import "server-only";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export type EmailEvent =
  | "application_confirmation"
  | "exam_registration"
  | "exam_instructions"
  | "exam_completion"
  | "result_verification"
  | "qualification"
  | "enrollment_confirmation"
  | "internal_lead_notification";

type EmailContext = { name?: string; email?: string; score?: string; price?: string; examTitle?: string };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

function renderEmail(event: EmailEvent, context: EmailContext) {
  const name = escapeHtml(context.name || "there");
  const copy: Record<EmailEvent, { subject: string; body: string }> = {
    application_confirmation: { subject: "We received your Frontend Tech Pack application", body: `Hi ${name},<br><br>Your application was received. Sign in to your candidate portal to follow its status and exam updates.` },
    exam_registration: { subject: "Your Frontend Tech Pack exam is registered", body: `Hi ${name},<br><br>Your exam attempt is registered. Sign in to review the instructions and timing.` },
    exam_instructions: { subject: "Frontend Tech Pack exam instructions", body: `Hi ${name},<br><br>Your online exam is ready in the candidate portal. The server controls the exam timer; your saved answers are submitted for server-side scoring.` },
    exam_completion: { subject: "Your Frontend Tech Pack exam was submitted", body: `Hi ${name},<br><br>Your examination was submitted. The score will be calculated on the server. Any score meeting the threshold remains subject to administrator verification.` },
    result_verification: { subject: "Your Frontend Tech Pack exam result was reviewed", body: `Hi ${name},<br><br>Your result has been reviewed by the course team. Sign in to view your updated qualification status.` },
    qualification: { subject: "Your Frontend Tech Pack result is verified", body: `Hi ${name},<br><br>Your verified result is ${escapeHtml(context.score || "")}%. The conditional exam-qualified price is not available until an administrator approves the discount.` },
    enrollment_confirmation: { subject: "Your Frontend Tech Pack enrollment offer", body: `Hi ${name},<br><br>Your enrollment offer is ready. ${context.price ? `The approved course fee is ${escapeHtml(context.price)} inclusive of GST.` : "Sign in to view your approved course details."}` },
    internal_lead_notification: { subject: "New Frontend Tech Pack application", body: `A candidate submitted a Frontend Tech Pack application.<br><br>Name: ${name}<br>Email: ${escapeHtml(context.email || "")}` },
  };
  return copy[event];
}

async function writeEmailLog(input: { candidateId?: string; leadId?: string; event: EmailEvent; recipient: string; templateKey: EmailEvent; status: "sent" | "failed"; providerMessageId?: string; error?: string }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return;
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  await admin.from("email_logs").insert({
    candidate_id: input.candidateId ?? null,
    lead_id: input.leadId ?? null,
    event_type: input.event,
    template_key: input.templateKey,
    recipient: input.recipient,
    status: input.status,
    provider_message_id: input.providerMessageId ?? null,
    error_summary: input.error?.slice(0, 400) ?? null,
  });
}

export async function sendTransactionalEmail(input: { event: EmailEvent; to: string; context?: EmailContext; candidateId?: string; leadId?: string }) {
  const from = process.env.RESEND_FROM_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  if (!from || !apiKey) {
    await writeEmailLog({ candidateId: input.candidateId, leadId: input.leadId, event: input.event, recipient: input.to, templateKey: input.event, status: "failed", error: "Resend sender or API key is not configured." });
    return { sent: false };
  }
  const template = renderEmail(input.event, input.context ?? {});
  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({ from, to: input.to, subject: template.subject, html: `<main style="font-family:Arial,sans-serif;max-width:560px;margin:40px auto;color:#17151c;line-height:1.7"><p>${template.body}</p><p style="font-size:12px;color:#777">Product Design Launchpad · Frontend Tech Pack</p></main>` });
    if (error || !data?.id) throw new Error(error?.message || "Email provider returned no message ID.");
    await writeEmailLog({ candidateId: input.candidateId, leadId: input.leadId, event: input.event, recipient: input.to, templateKey: input.event, status: "sent", providerMessageId: data.id });
    return { sent: true, id: data.id };
  } catch (error) {
    await writeEmailLog({ candidateId: input.candidateId, leadId: input.leadId, event: input.event, recipient: input.to, templateKey: input.event, status: "failed", error: error instanceof Error ? error.message : "Unknown delivery error" });
    return { sent: false };
  }
}

export async function getAuthUserEmail(userId: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data } = await admin.auth.admin.getUserById(userId);
  return data.user?.email ?? null;
}
