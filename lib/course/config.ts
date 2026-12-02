import { createSupabaseServerClient, hasSupabaseConfig } from "@/lib/supabase/server";

export type CourseWeek = { week: number; title: string; topics: string[]; note?: string };

export const COURSE_DEFAULTS = {
  durationDays: 30,
  standardPricePaise: 11_000_000,
  qualifiedPricePaise: 2_800_000,
  standardGstTreatment: "exclusive",
  qualificationThreshold: 85,
  qualifiedGstInclusive: true,
  syllabus: [
    { week: 1, title: "The language of the web", topics: ["Semantic HTML", "CSS systems", "Responsive layouts", "Git & DevTools"], note: "Build and refine page structure, styles, responsive behavior and a version-controlled workflow." },
    { week: 2, title: "JavaScript in motion", topics: ["ES6+", "DOM & events", "Async JavaScript", "APIs & debugging"], note: "Practice interactive behavior, data fetching, error tracing and explaining how browser code runs." },
    { week: 3, title: "React, piece by piece", topics: ["Components", "Hooks", "State", "TypeScript basics"], note: "Compose reusable interfaces, manage state and practice describing component and data-flow choices." },
    { week: 4, title: "From prototype to live", topics: ["Practical apps", "Testing", "Deployment", "Interview practice"], note: "Bring the proposed build together, test and debug it, deploy it, and rehearse explaining your code and decisions." },
  ] as CourseWeek[],
};

export function formatRupees(paise: number) {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(paise / 100))}`;
}

export async function getPublicCourseConfig() {
  if (!hasSupabaseConfig()) return COURSE_DEFAULTS;
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.from("courses").select("duration_days,standard_price_paise,qualified_price_paise,standard_gst_treatment,qualification_threshold,qualified_price_gst_inclusive,syllabus").eq("slug", "frontend-tech-pack").maybeSingle();
    if (!data) return COURSE_DEFAULTS;
    const rawSyllabus = data.syllabus as CourseWeek[];
    return {
      durationDays: data.duration_days,
      standardPricePaise: Number(data.standard_price_paise),
      qualifiedPricePaise: Number(data.qualified_price_paise),
      standardGstTreatment: data.standard_gst_treatment,
      qualificationThreshold: Number(data.qualification_threshold),
      qualifiedGstInclusive: data.qualified_price_gst_inclusive,
      syllabus: Array.isArray(rawSyllabus) && rawSyllabus.length ? rawSyllabus : COURSE_DEFAULTS.syllabus,
    };
  } catch {
    return COURSE_DEFAULTS;
  }
}
