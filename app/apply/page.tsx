import Link from "next/link";
import ApplicationWizard from "./wizard";
import { formatRupees, getPublicCourseConfig } from "@/lib/course/config";
import BrandWordmark from "@/app/components/brand-wordmark";

export const metadata = {
  title: "Apply | Frontend Tech Pack — Product Design Launchpad",
  description: "Complete a guided application and readiness check for Frontend Tech Pack.",
};

export default async function ApplyPage() {
  const course = await getPublicCourseConfig();
  return (
    <main className="application-page">
      <header className="application-topbar">
        <BrandWordmark className="application-wordmark" href="/" />
        <Link className="application-close" href="/" aria-label="Close application">×</Link>
      </header>
      <div className="application-layout">
        <aside className="application-intro">
          <span className="application-enrolling"><i /> READINESS CHECK OPEN</span>
          <h1>Make your next<br /><em>move with intent.</em></h1>
          <p>Take a few minutes to tell us where you are, what you want to build, and whether Frontend Tech Pack fits your plans.</p>
          <div className="application-steps">
            <div><span>01</span><section><strong>Your details</strong><small>So the team can follow up</small></section></div>
            <div><span>02</span><section><strong>Your direction</strong><small>Goals, experience and timing</small></section></div>
            <div><span>03</span><section><strong>Readiness check</strong><small>A first step, not an admission decision</small></section></div>
          </div>
          <div className="application-course-note"><span>THE COURSE YOU’RE APPLYING FOR</span><strong>Frontend Tech Pack</strong><small>{course.durationDays} days · {formatRupees(course.standardPricePaise)} + applicable GST</small></div>
          <div className="application-video"><iframe src="https://embed.wave.video/novd2mOTodjNJvMp" title="Product Design Launchpad program overview" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /></div>
          <p className="application-video-caption">Program overview · optional</p>
        </aside>
        <ApplicationWizard durationDays={course.durationDays} price={formatRupees(course.standardPricePaise)} />
      </div>
    </main>
  );
}
