import Link from "next/link";
import BrandWordmark from "@/app/components/brand-wordmark";
import { notFound } from "next/navigation";
import { getPublicCourseConfig } from "@/lib/course/config";
import { CURRICULUM_DETAILS } from "@/lib/course/curriculum-details";

export default async function CurriculumWeekPage({ params }: { params: Promise<{ week: string }> }) {
  const { week: rawWeek } = await params;
  const weekNumber = Number(rawWeek);
  const detail = CURRICULUM_DETAILS.find((item) => item.week === weekNumber);
  if (!detail) notFound();

  const course = await getPublicCourseConfig();
  const week = course.syllabus.find((item) => item.week === weekNumber);
  if (!week) notFound();

  const previousWeek = CURRICULUM_DETAILS.find((item) => item.week === weekNumber - 1);
  const nextWeek = CURRICULUM_DETAILS.find((item) => item.week === weekNumber + 1);

  return <main className="week-detail-page">
    <header className="week-detail-nav"><BrandWordmark href="/#top"/><Link href="/#curriculum" className="week-back">← All weeks</Link></header>
    <section className="week-detail-hero"><span className="section-label section-label-light">FRONTEND TECH PACK · PROPOSED CURRICULUM</span><div className="week-detail-index">WEEK {String(week.week).padStart(2, "0")} <span>/ 04</span></div><h1>{week.title}<br /><em>{detail.focus}</em></h1><p>{detail.overview}</p><div className="week-detail-tags">{week.topics.map((topic) => <span key={topic}>{topic}</span>)}</div></section>
    <section className="week-detail-content"><div className="week-detail-heading"><span className="section-label">THE TOPICS</span><h2>What you’ll work through</h2></div><div className="topic-detail-list">{detail.topics.map((topic, index) => <article className="topic-detail" key={topic.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{topic.title}</h3><p>{topic.detail}</p></div></article>)}</div></section>
    <section className="week-practice-section"><div><span className="section-label">HANDS-ON PRACTICE</span><h2>Put the ideas<br /><em>to work.</em></h2><p>Practice activities below are a proposed guide. The final assignment brief may change when the teaching team approves the syllabus.</p></div><div className="practice-list">{detail.practice.map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></div>)}</div></section>
    <section className="week-checkpoint"><span className="section-label">WEEKLY CHECKPOINT</span><p>{detail.checkpoint}</p></section>
    <nav className="week-pagination" aria-label="Curriculum week navigation"><div>{previousWeek && <Link href={`/curriculum/week/${previousWeek.week}`}>← Week {previousWeek.week}<small>{course.syllabus.find((item) => item.week === previousWeek.week)?.title}</small></Link>}</div><Link href="/#curriculum" className="week-overview-link">Curriculum overview</Link><div>{nextWeek && <Link href={`/curriculum/week/${nextWeek.week}`}>Week {nextWeek.week} →<small>{course.syllabus.find((item) => item.week === nextWeek.week)?.title}</small></Link>}</div></nav>
  </main>;
}
