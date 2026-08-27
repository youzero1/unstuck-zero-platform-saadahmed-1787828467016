import { createFileRoute, notFound } from "@tanstack/react-router";
import PartnerProgramPage from "@/pages/PartnerProgram";
import { getPartnerProgram } from "@/lib/partners/programs";

export const Route = createFileRoute("/partners/$slug")({
  loader: ({ params }) => {
    const program = getPartnerProgram(params.slug);
    if (!program) throw notFound();
    return { program };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Partnership not found — SUMMON" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.program.title} partnerships — SUMMON`;
    const description = loaderData.program.intro.slice(0, 155);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: PartnerProgramRoute,
  notFoundComponent: PartnerNotFound,
});

function PartnerProgramRoute() {
  const { program } = Route.useLoaderData();
  return <PartnerProgramPage program={program} />;
}

function PartnerNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="font-pixel text-2xl font-bold">That partnership page does not exist</h1>
      <p className="mt-3 text-sm text-muted-foreground">Head back to the partnerships overview to pick a program.</p>
    </div>
  );
}
