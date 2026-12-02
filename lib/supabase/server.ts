import { createServerClient, type CookieOptions } from "@supabase/ssr";
import * as nextHeaders from "next/headers";

type ServerCookieStore = {
  getAll(): { name: string; value: string }[];
  set(name: string, value: string, options?: CookieOptions): void;
};

export function hasSupabaseConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Supabase is not configured.");

  // Use the runtime Next.js cookie API while keeping this adapter resilient to
  // patch-level type export differences in the installed Next.js package.
  const getCookieStore = (nextHeaders as unknown as { cookies: () => Promise<ServerCookieStore> }).cookies;
  const cookieStore = await getCookieStore();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server components can read refreshed cookies; middleware performs writes.
        }
      },
    },
  });
}
