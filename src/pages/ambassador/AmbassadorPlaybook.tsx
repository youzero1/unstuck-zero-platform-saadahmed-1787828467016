import { useMemo } from "react";
import { useParams } from "@tanstack/react-router";
import { Link, useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { useMyAmbassador, usePlaybooks } from "@/hooks/useAmbassador";
import {
  PLAYBOOK_GUIDES,
  fillLink,
  playbookToMarkdown,
} from "@/lib/ambassador/kit";

function copyText(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    navigator.clipboard.writeText(text);
    toast.success("Copied");
  }
}

function downloadMd(name: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type: "text/markdown" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

function CopyBlock({ text }: { text: string }) {
  return (
    <div className="mt-2 border-2 border-border bg-muted/30 p-4">
      <pre className="whitespace-pre-wrap font-sans text-sm text-foreground">{text}</pre>
      <Button
        size="sm"
        variant="outline"
        className="mt-3 rounded-none border-2 font-pixel"
        onClick={() => copyText(text)}
      >
        <Copy className="mr-2 h-3.5 w-3.5" /> Copy
      </Button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 border-t-2 border-border pt-6">
      <h2 className="mb-3 font-pixel text-base uppercase tracking-[0.14em]">{title}</h2>
      {children}
    </section>
  );
}

export default function AmbassadorPlaybook() {
  const { playbookKey } = useParams({ strict: false }) as { playbookKey?: string };
  const navigate = useNavigate();
  const { data: ambassador } = useMyAmbassador();
  const { data: playbooks = [] } = usePlaybooks();

  const playbook = playbooks.find((p: any) => p.key === playbookKey);
  const guide = playbookKey ? PLAYBOOK_GUIDES[playbookKey] : undefined;

  const signupLink = useMemo(
    () =>
      ambassador && typeof window !== "undefined"
        ? `${window.location.origin}/a/${ambassador.handle}`
        : "",
    [ambassador],
  );

  if (!guide) {
    return (
      <div className="p-8">
        <p className="font-pixel text-sm text-muted-foreground">Loading guide...</p>
      </div>
    );
  }

  const title = playbook?.title ?? guide.key;
  const materials: string[] = playbook?.materials ?? [];

  return (
    <div className="mx-auto max-w-3xl p-6 md:p-10">
      <Link
        to="/ambassador"
        className="inline-flex items-center gap-2 font-pixel text-xs uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to ambassador center
      </Link>

      <h1 className="mt-5 font-pixel text-3xl font-bold">{title}</h1>
      {playbook && (
        <p className="mt-2 text-xs uppercase tracking-[0.12em] text-accent">
          {playbook.format} · {Math.round(playbook.duration_minutes / 60)}h · {playbook.difficulty}
        </p>
      )}
      <p className="mt-3 text-muted-foreground">{guide.goal}</p>

      <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <p>
          <span className="font-pixel text-xs uppercase tracking-[0.12em]">Who it is for:</span>{" "}
          {guide.audience}
        </p>
        <p>
          <span className="font-pixel text-xs uppercase tracking-[0.12em]">Size:</span>{" "}
          {guide.headcount}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          className="rounded-none border-2 border-accent bg-accent font-pixel text-accent-foreground"
          onClick={() => navigate(`/ambassador?playbook=${guide.key}`)}
        >
          Use this playbook
        </Button>
        <Button
          variant="outline"
          className="rounded-none border-2 font-pixel"
          onClick={() => downloadMd(guide.key, playbookToMarkdown(guide, title, signupLink))}
        >
          <Download className="mr-2 h-4 w-4" /> Download guide
        </Button>
      </div>

      <Section title="Run of show">
        <ul className="space-y-3">
          {guide.runOfShow.map((s) => (
            <li key={s.t} className="border-l-2 border-accent/60 pl-3">
              <p className="font-pixel text-sm">
                <span className="text-accent">{s.t}</span> {s.what}
              </p>
              <p className="text-sm text-muted-foreground">{s.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      {materials.length > 0 && (
        <Section title="What to bring">
          <ul className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
            {materials.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Checklist">
        <div className="grid gap-5 sm:grid-cols-2">
          {guide.checklist.map((c) => (
            <div key={c.when}>
              <p className="font-pixel text-xs uppercase tracking-[0.12em] text-accent">{c.when}</p>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                {c.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Promo copy you can post">
        {guide.promo.map((p) => (
          <div key={p.label} className="mt-4 first:mt-0">
            <p className="font-pixel text-xs uppercase tracking-[0.12em]">{p.label}</p>
            <CopyBlock text={fillLink(p.text, signupLink)} />
          </div>
        ))}
      </Section>

      <Section title="Tips from other ambassadors">
        <ul className="space-y-1 text-sm text-muted-foreground">
          {guide.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Section>

      <div className="mt-10 flex flex-wrap gap-3 border-t-2 border-border pt-6">
        <Button
          className="rounded-none border-2 border-accent bg-accent font-pixel text-accent-foreground"
          onClick={() => navigate(`/ambassador?playbook=${guide.key}`)}
        >
          Use this playbook
        </Button>
        <Button asChild variant="outline" className="rounded-none border-2 font-pixel">
          <Link to="/ambassador">Back to center</Link>
        </Button>
      </div>
    </div>
  );
}
