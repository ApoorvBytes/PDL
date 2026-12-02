import Link from "next/link";
import { signInCandidate } from "./actions";

const errors: Record<string, string> = {
  invalid: "Enter a valid email and a password with at least eight characters.",
  credentials: "Those sign-in details were not accepted. Check them and try again.",
  setup: "Candidate sign-in is not available yet. The Supabase project has not been configured.",
};

export default async function CandidateLogin({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return (
    <main className="portal-page">
      <Link href="/" className="portal-back">← Product Design Launchpad</Link>
      <section className="portal-card">
        <span className="section-label">CANDIDATE PORTAL</span>
        <h1>Pick up<br /><em>where you left off.</em></h1>
        <p>Sign in to view your application, exam status and enrollment updates.</p>
        {params.error && <div className="portal-alert" role="alert">{errors[params.error] ?? "Sign-in could not be completed."}</div>}
        {params.message === "check-email" && <div className="portal-success" role="status">Check your inbox to confirm your account, then sign in.</div>}
        <form action={signInCandidate} className="portal-form">
          <label>Email address<input required type="email" name="email" autoComplete="email" maxLength={254} /></label>
          <label>Password<input required type="password" name="password" autoComplete="current-password" minLength={8} maxLength={128} /></label>
          <button className="button button-primary" type="submit">Sign in <span className="arrow">→</span></button>
        </form>
        <div className="portal-switch">New to the portal? <Link href="/candidate/register">Create an account ↗</Link></div>
      </section>
    </main>
  );
}
