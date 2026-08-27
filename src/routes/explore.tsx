import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { listPublicProjects, type PublicProject } from "@/lib/gallery.functions";
import { remixProject } from "@/lib/publishSite.functions";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore Apps Built on SUMMON" },
      {
        name: "description",
        content:
          "Browse live apps published by SUMMON builders. Open any project, and remix the ones their makers opened up.",
      },
      { property: "og:title", content: "Explore Apps Built on SUMMON" },
      {
        property: "og:description",
        content: "Browse live apps published by SUMMON builders and remix the open ones.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: () => listPublicProjects(),
  errorComponent: () => (
    <div className="p-10 text-center text-muted-foreground">Could not load the gallery.</div>
  ),
  notFoundComponent: () => <div className="p-10 text-center">Nothing here.</div>,
  component: ExplorePage,
});

function ExplorePage() {
  const { projects } = Route.useLoaderData();
  const remix = useServerFn(remixProject);
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const handleRemix = async (id: string) => {
    setBusy(id);
    try {
      const res = await remix({ data: { projectId: id } });
      toast.success("Remixed into your workspace");
      router.navigate({ to: "/workspace", search: { project: res.projectId } as never });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not remix this project");
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="font-pixel text-3xl md:text-5xl mb-2">Explore</h1>
      <p className="text-muted-foreground mb-10">
        Live apps published by SUMMON builders.
      </p>

      {projects.length === 0 ? (
        <p className="text-muted-foreground">No public projects yet. Publish one to be first.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(projects as PublicProject[]).map((p) => (
            <article
              key={p.id}
              className="border border-border rounded-lg p-5 flex flex-col gap-3 bg-card"
            >
              <div>
                <h2 className="font-pixel text-lg">{p.name}</h2>
                {p.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {p.owner_name ? `by ${p.owner_name}` : "by a SUMMON builder"}
                {p.remix_count > 0 && ` · ${p.remix_count} remixes`}
              </div>
              <div className="mt-auto flex gap-2">
                {p.slug && (
                  <Button asChild size="sm" variant="outline" className="gap-1">
                    <Link to="/s/$" params={{ _splat: p.slug } as never}>
                      <ExternalLink className="w-3 h-3" /> Open
                    </Link>
                  </Button>
                )}
                {p.allow_remix && (
                  <Button
                    size="sm"
                    className="gap-1"
                    disabled={busy === p.id}
                    onClick={() => handleRemix(p.id)}
                  >
                    <Copy className="w-3 h-3" /> {busy === p.id ? "Remixing..." : "Remix"}
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
