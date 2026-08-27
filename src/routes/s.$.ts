import { createFileRoute } from "@tanstack/react-router";
import { contentTypeFor, SITES_BUCKET, safeStoragePath } from "@/lib/publishSite.server";

/**
 * Serves published static sites at /s/<slug>/<path>.
 * Files live in a private storage bucket and are streamed through this route,
 * so one bucket serves every published project.
 */
export const Route = createFileRoute("/s/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const splat = (params as Record<string, string>)['_splat'] ?? "";
        const segments = splat.split("/").filter(Boolean);
        const slug = segments.shift();
        if (!slug) return new Response("Not found", { status: 404 });

        const requestedPath = segments.join("/") || "index.html";
        const rel = safeStoragePath(requestedPath);
        if (!rel) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const { data: project } = await supabaseAdmin
          .from("projects")
          .select("id, visibility, published_at")
          .eq("slug", slug)
          .maybeSingle();

        const proj = project as any;
        if (!proj || proj.visibility !== "public" || !proj.published_at) {
          return new Response("Site not found", { status: 404 });
        }

        const { data: file, error } = await supabaseAdmin.storage
          .from(SITES_BUCKET)
          .download(`${proj.id}/${rel}`);

        if (error || !file) {
          // SPA fallback: serve index.html for unknown sub-paths.
          const { data: fallback } = await supabaseAdmin.storage
            .from(SITES_BUCKET)
            .download(`${proj.id}/index.html`);
          if (!fallback) return new Response("Not found", { status: 404 });
          return new Response(await fallback.arrayBuffer(), {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=60",
            },
          });
        }

        return new Response(await file.arrayBuffer(), {
          headers: {
            "Content-Type": contentTypeFor(rel),
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});
