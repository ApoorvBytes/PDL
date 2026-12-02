// The installed Next.js runtime has `cache.js` but is missing its bundled declaration.
// Keep the boundary limited to the single server API used by this application.
declare module "next/cache" {
  export function revalidatePath(path: string): void;
}
