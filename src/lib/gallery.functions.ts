import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

export type PublicProject = {
  id: string;
  name: string;
  description: string | null;
  slug: string | null;
  tech_stack: string[] | null;
  allow_remix: boolean;
  remix_count: number;
  published_at: string | null;
  owner_name: string | null;
  owner_avatar: string | null;
};

/** Lists published public projects for the gallery. No sign-in required. */
export const listPublicProjects = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'] ?? process.env['SUPABASE_ANON_KEY']!;
  const supabasePublic = createClient(process.env['SUPABASE_URL']!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const { data, error } = await supabasePublic
    .from("public_projects")
    .select("id, name, description, slug, tech_stack, allow_remix, remix_count, published_at, owner_name, owner_avatar")
    .order("published_at", { ascending: false })
    .limit(60);

  if (error) return { projects: [] as PublicProject[], error: error.message };
  return { projects: (data ?? []) as PublicProject[], error: null as string | null };
});
