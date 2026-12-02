"use client";

import { useState } from "react";
import Link from "next/link";
import { submitPublicApplication, type ApplicationAnswers } from "./actions";

type Choice = { label: string; value: string };
type Field = { key: keyof ApplicationAnswers; kind: "text" | "email" | "tel" | "textarea" | "radio" | "multi" | "checks"; title: string; hint?: string; placeholder?: string; options?: Choice[]; required: boolean; minLength?: number };

const fields: Field[] = [
  { key: "fullName", kind: "text", title: "What should we call you?", hint: "Use the name you’d like the team to use when they contact you.", placeholder: "Full name", required: true, minLength: 2 },
  { key: "email", kind: "email", title: "What’s your email address?", hint: "We’ll use this for application updates.", placeholder: "you@example.com", required: true },
  { key: "phone", kind: "tel", title: "What number can we reach you on?", hint: "Include your country code if you’re outside India.", placeholder: "+91 98765 43210", required: true },
  { key: "referralSource", kind: "radio", title: "How did you hear about Product Design Launchpad?", options: ["Instagram", "LinkedIn", "YouTube", "A friend or colleague", "Google search", "An alumni recommendation", "Other"].map((value) => ({ label: value, value })), required: true },
  { key: "currentStatus", kind: "radio", title: "What best describes your current status?", options: ["Student", "Working professional", "Freelancer / agency owner", "Business owner", "Currently job hunting"].map((value) => ({ label: value, value })), required: true },
  { key: "currentRole", kind: "text", title: "What is your current job title or field of study?", hint: "If you’re a student, mention your course or field.", placeholder: "e.g. B.Com student, support engineer", required: true, minLength: 2 },
  { key: "experience", kind: "radio", title: "How many years of experience do you have?", options: ["Less than a year", "1–3 years", "3–5 years", "5–7 years", "7+ years", "I am a student"].map((value) => ({ label: value, value })), required: true },
  { key: "journey", kind: "textarea", title: "Tell us about your journey so far.", hint: "What have you studied or tried? What’s working, what isn’t, and what are you moving toward?", placeholder: "Your story matters. Be specific and answer in your own words.", required: true, minLength: 20 },
  { key: "goals", kind: "multi", title: "What are your main goals for this program?", hint: "Choose up to three.", options: ["Get a job or internship", "Understand frontend development", "Get hands-on experience", "Build a portfolio project", "Upskill in my current role", "Find a learning community"].map((value) => ({ label: value, value })), required: true },
  { key: "blockers", kind: "multi", title: "What is holding you back right now?", hint: "Select all that apply.", options: ["I know tools but lack a learning path", "I need more practice", "I struggle to stay consistent", "I have no project to show", "I need mentorship or feedback", "I find interviews difficult", "I’m still exploring"].map((value) => ({ label: value, value })), required: true },
  { key: "whyPdl", kind: "textarea", title: "Why do you want to join Product Design Launchpad?", hint: "What about PDL made you apply? Be specific.", placeholder: "Tell us what you’re hoping to learn and why now is the right time.", required: true, minLength: 30 },
  { key: "weeklyCommitment", kind: "radio", title: "How much time can you set aside each week?", hint: "The proposed learning plan needs consistent time for live sessions and practice.", options: ["Yes — I can set aside 15–20 hours each week", "I can commit 10–14 hours", "Under 10 hours right now"].map((value) => ({ label: value, value })), required: true },
  { key: "startTiming", kind: "radio", title: "When would you like to start?", options: ["The next available cohort", "Within the next 3 months", "In 3–6 months", "Later / still exploring"].map((value) => ({ label: value, value })), required: true },
  { key: "paymentPreference", kind: "radio", title: "If selected, how do you wish to pay the fees?", hint: "Standard course fee: ₹1,10,000 + applicable GST. EMI or split-payment availability must be confirmed by PDL.", options: ["Yes, I have funds ready and can pay in full", "I’d prefer to discuss an EMI or split-payment plan", "No, I’m not in a position to invest right now"].map((value) => ({ label: value, value })), required: true },
  { key: "contribution", kind: "textarea", title: "How can you contribute to the PDL community?", hint: "Every learner brings a perspective, skill or experience that helps others.", placeholder: "What might another learner learn from you?", required: true, minLength: 20 },
  { key: "outcome", kind: "textarea", title: "What would progress look like for you?", hint: "Picture the end of the course. What would you like to be able to build or explain?", placeholder: "Describe a meaningful outcome in your own words.", required: true, minLength: 20 },
  { key: "feeAcknowledged", kind: "checks", title: "Please confirm the course fee before continuing.", hint: "Frontend Tech Pack is listed at ₹1,10,000, with GST added. The final invoice will show the applicable tax and total before payment.", options: [{ label: "I understand the listed fee is ₹1,10,000 + applicable GST.", value: "yes" }], required: true },
  { key: "contactConsent", kind: "checks", title: "May the PDL team contact you about this application?", hint: "Your details will be used to follow up about this application.", options: [{ label: "Yes, PDL may contact me about my application.", value: "yes" }], required: true },
];

const initialAnswers: Partial<ApplicationAnswers> = {};

function optionValue(value: ApplicationAnswers[keyof ApplicationAnswers] | undefined) {
  return Array.isArray(value) ? value : value === true ? ["yes"] : typeof value === "string" ? value : "";
}

export default function ApplicationWizard({ durationDays, price }: { durationDays: number; price: string }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<ApplicationAnswers>>(initialAnswers);
  const [result, setResult] = useState<"ready_for_review" | "needs_more_time" | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [error, setError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const current = fields[step];
  const progress = ((step + 1) / 18) * 100;
  const value = answers[current.key] as string | string[] | boolean | undefined;

  function choose(choice: string) {
    if (current.kind === "multi") {
      const existing = Array.isArray(value) ? value : [];
      const selectionLimit = current.key === "goals" ? 3 : 7;
      const next = existing.includes(choice) ? existing.filter((item) => item !== choice) : existing.length < selectionLimit ? [...existing, choice] : existing;
      setAnswers((previous) => ({ ...previous, [current.key]: next }));
      return;
    }
    if (current.kind === "checks") {
      setAnswers((previous) => ({ ...previous, [current.key]: choice === "yes" }));
      return;
    }
    setAnswers((previous) => ({ ...previous, [current.key]: choice }));
  }

  function hasAnswer() {
    const currentValue = answers[current.key];
    if (current.kind === "checks") return currentValue === true;
    if (Array.isArray(currentValue)) return currentValue.length > 0;
    if (typeof currentValue !== "string" || !currentValue.trim()) return false;
    if (current.key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentValue)) return false;
    if (current.key === "phone" && !/^\+?[0-9 ()-]{8,18}$/.test(currentValue)) return false;
    return current.kind !== "textarea" || currentValue.trim().length >= (current.minLength ?? 1);
  }

  function next() {
    if (!hasAnswer()) {
      setError(current.kind === "textarea" ? `Please add at least ${current.minLength ?? 1} characters.` : "Please complete this answer before continuing.");
      return;
    }
    setError("");
    if (step < fields.length - 1) setStep((previous) => previous + 1);
  }

  async function checkEligibility() {
    if (!hasAnswer()) {
      setError("Please confirm both checkboxes to continue.");
      return;
    }
    if (answers.truthfulAnswers !== true) {
      setError("Please confirm that your answers are your own and are accurate.");
      return;
    }
    setError("");
    setChecking(true);
    await new Promise((resolve) => window.setTimeout(resolve, 1200));
    const financialReady = answers.paymentPreference !== "No, I’m not in a position to invest right now";
    const timeReady = answers.weeklyCommitment === "Yes — I can set aside 15–20 hours each week";
    const readiness = financialReady && timeReady ? "ready_for_review" : "needs_more_time";
    setResult(readiness);
    const completeAnswers = { ...answers, truthfulAnswers: true } as ApplicationAnswers;
    const response = await submitPublicApplication(completeAnswers, honeypot);
    setChecking(false);
    if (response.ok) setSubmitted(true);
    else setSubmitError(response.reason === "setup" ? "The application service isn’t connected yet, so your answers have not reached the team." : "We couldn’t send your application just now. Your readiness result is still shown below; please try the submission again.");
  }

  if (checking) return <section className="application-form-card application-checking" aria-live="polite"><div className="eligibility-orbit"><i /><i /><b>PDL</b></div><span className="section-label">READINESS CHECK</span><h2>Putting your answers<br /><em>into context.</em></h2><p>We’re checking your stated availability and payment readiness against the course commitment.</p><div className="check-pulse"><i /><i /><i /></div></section>;

  if (result) {
    const ready = result === "ready_for_review";
    return <section className="application-form-card application-result" aria-live="polite">
      <span className="application-result-mark">{ready ? "✓" : "↗"}</span>
      <span className="section-label">YOUR INITIAL READINESS RESULT</span>
      <h2>{ready ? <>Ready for a<br /><em>team review.</em></> : <>A little more<br /><em>time may help.</em></>}</h2>
      <p>{ready ? "Your answers indicate that you can make the time commitment and are prepared to discuss the course investment. The next step is a human review; this result is not an admission offer." : "Your answers suggest that the weekly commitment or course investment may not fit right now. This isn’t a rejection—consider your timing, then come back when the course works for you."}</p>
      <div className="result-summary"><span>PROGRAM <b>Frontend Tech Pack · {durationDays} days</b></span><span>STANDARD FEE <b>{price} + applicable GST</b></span><span>APPLICATION STATUS <b>{submitted ? "Sent for PDL review" : "Not sent to the team"}</b></span></div>
      {submitError && <p className="application-submit-error" role="alert">{submitError}</p>}
      <p className="application-disclosure">This is a preliminary, self-reported readiness check. PDL must review your answers and confirm any next steps. Your answers are sent to PDL only when the application service is connected and the submission succeeds.</p>
      <div className="application-result-actions"><Link href="/" className="application-secondary-button">Back to course</Link><button type="button" className="application-primary-button" onClick={() => { setResult(null); setSubmitted(false); setSubmitError(""); setStep(0); }}>Review answers again</button></div>
    </section>;
  }

  return <section className="application-form-card" aria-labelledby="application-question">
    <div className="application-progress-meta"><span>STEP {String(step + 1).padStart(2, "0")} <i>OF 18</i></span><span>{Math.round(progress)}% COMPLETE</span></div>
    <div className="application-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{ width: `${progress}%` }} /></div>
    <p className="application-step-kicker">{step < 3 ? "CONTACT DETAILS" : step < 11 ? "YOUR BACKGROUND" : step < 16 ? "YOUR PLANS" : "FINAL CONFIRMATIONS"}</p>
    <h2 id="application-question">{current.title}<span className="required-star"> *</span></h2>
    {current.hint && <p className="application-field-hint">{current.key === "paymentPreference" ? `Standard course fee: ${price} + applicable GST. EMI or split-payment availability must be confirmed by PDL.` : current.key === "feeAcknowledged" ? `Frontend Tech Pack is listed at ${price}, with GST added. The final invoice will show the applicable tax and total before payment.` : current.hint}</p>}
    <div className="application-field">
      {(current.kind === "text" || current.kind === "email" || current.kind === "tel") && <input autoFocus key={current.key} type={current.kind} value={typeof value === "string" ? value : ""} minLength={current.minLength} maxLength={current.key === "email" ? 254 : 500} placeholder={current.placeholder} onChange={(event) => setAnswers((previous) => ({ ...previous, [current.key]: event.target.value }))} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); next(); } }} />}
      {current.kind === "textarea" && <textarea autoFocus key={current.key} value={typeof value === "string" ? value : ""} minLength={current.minLength} maxLength={current.key === "whyPdl" ? 1500 : 1200} placeholder={current.placeholder} onChange={(event) => setAnswers((previous) => ({ ...previous, [current.key]: event.target.value }))} />}
      {(current.kind === "radio" || current.kind === "multi" || current.kind === "checks") && <div className="application-choice-list">{current.options?.map((option) => {
        const selectedValues = optionValue(value);
        const selected = selectedValues.includes(option.value);
        return <button type="button" key={option.value} className={`application-choice${selected ? " is-selected" : ""}`} aria-pressed={selected} onClick={() => choose(option.value)}><span className="application-choice-indicator">{current.kind === "multi" ? (selected ? "✓" : "") : (selected ? "●" : "")}</span><span>{option.label}</span><span className="application-choice-arrow">↗</span></button>;
      })}</div>}
    </div>
    <label className="application-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} /></label>
    {step === 17 && <label className="application-truth-check"><input type="checkbox" checked={answers.truthfulAnswers === true} onChange={(event) => setAnswers((previous) => ({ ...previous, truthfulAnswers: event.target.checked }))} /> I’ve answered in my own words and understand the team reviews applications individually.</label>}
    {error && <p className="application-inline-error" role="alert">{error}</p>}
    <div className="application-controls"><button type="button" className="application-back-button" onClick={() => { if (step > 0) { setError(""); setStep((previous) => previous - 1); } else window.location.assign("/"); }} aria-label={step === 0 ? "Return to course" : "Previous question"}>{step === 0 ? "×" : "←"}<span>{step === 0 ? "Close" : "Back"}</span></button><span className="application-controls-note">Your progress stays in this tab.</span>{step < fields.length - 1 ? <button type="button" className="application-primary-button" onClick={next}>Next <span>→</span></button> : <button type="button" className="application-primary-button" onClick={checkEligibility}>Check eligibility <span>↗</span></button>}</div>
    <p className="application-privacy-note">Your application details are handled by Product Design Launchpad for application review and follow-up.</p>
  </section>;
}
