"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { hasSupabaseConfig, createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(8).max(128),
});

const registrationSchema = loginSchema.extend({ fullName: z.string().trim().min(1).max(120) });

export async function signInCandidate(formData: FormData) {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) redirect("/candidate/login?error=invalid");
  if (!hasSupabaseConfig()) redirect("/candidate/login?error=setup");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) redirect("/candidate/login?error=credentials");
  redirect("/candidate");
}

export async function registerCandidate(formData: FormData) {
  const parsed = registrationSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/candidate/register?error=invalid");
  if (!hasSupabaseConfig()) redirect("/candidate/register?error=setup");
  const supabase = await createSupabaseServerClient();
  const { error, data } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName } },
  });
  if (error) redirect("/candidate/register?error=registration");
  redirect(data.session ? "/candidate" : "/candidate/login?message=check-email");
}

export async function signOutCandidate() {
  if (hasSupabaseConfig()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
