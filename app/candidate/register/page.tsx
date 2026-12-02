import Link from "next/link";
import { registerCandidate } from "../login/actions";

const errors: Record<string, string> = {
  invalid: "Check your name, email and password, then try again.",
  registration: "Account registration could not be completed. Try again later.",
  setup: "Registration is not available yet because Supabase has not been configured.",
};

export default async function CandidateRegister({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <main className="portal-page">
      <Link href="/" className="portal-back">← Product Design Launchpad</Link>
      <section className="portal-card">
        <span className="section-label">CANDIDATE PORTAL</span>
        <h1>Start with<br /><em>an account.</em></h1>
        <p>Your account will hold your application, exam and enrollment updates.</p>
        {params.error && <div className="portal-alert" role="alert">{errors[params.error] ?? "Registration could not be completed."}</div>}
        <form action={registerCandidate} className="portal-form">
          <label>Full name<input required name="fullName" autoComplete="name" maxLength={120} /></label>
          <label>Email address<input required type="email" name="email" autoComplete="email" maxLength={254} /></label>
          <label>Password<input required type="password" name="password" autoComplete="new-password" minLength={8} maxLength={128} /></label>
          <button className="button button-primary" type="submit">Create account <span className="arrow">→</span></button>
        </form>
        <div className="portal-switch">Already registered? <Link href="/candidate/login">Sign in ↗</Link></div>
      </section>
    </main>
  );
}
