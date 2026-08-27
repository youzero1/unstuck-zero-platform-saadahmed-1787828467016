import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "@/lib/router-compat";
import { DECKS } from "@/lib/ambassador/decks";
import { Button } from "@/components/ui/button";
import { Copy, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import {
  fillLink,
  playbookToMarkdown,
  resourceToMarkdown,
  type PlaybookGuide,
  type ResourceDoc,
} from "@/lib/ambassador/kit";

function copyText(text: string, label = "Copied") {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    navigator.clipboard.writeText(text);
    toast.success(label);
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
    <div className="mt-2 border-2 border-border bg-muted/30 p-3">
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

export function PlaybookDialog({
  open,
  onOpenChange,
  guide,
  title,
  meta,
  materials,
  signupLink,
  onUse,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  guide: PlaybookGuide | null;
  title: string;
  meta: string;
  materials: string[];
  signupLink: string;
  onUse: () => void;
}) {
  if (!guide) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto rounded-none border-2">
        <DialogHeader>
          <DialogTitle className="font-pixel text-2xl">{title}</DialogTitle>
        </DialogHeader>

        <p className="text-xs uppercase tracking-[0.12em] text-accent">{meta}</p>
        <p className="text-sm text-muted-foreground">{guide.goal}</p>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p><span className="font-pixel text-xs uppercase tracking-[0.12em]">Who it is for:</span> {guide.audience}</p>
          <p><span className="font-pixel text-xs uppercase tracking-[0.12em]">Size:</span> {guide.headcount}</p>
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
          <div className="grid gap-4 sm:grid-cols-2">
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
            <div key={p.label} className="mt-3 first:mt-0">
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

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            className="rounded-none border-2 border-accent bg-accent font-pixel text-accent-foreground"
            onClick={() => {
              onUse();
              onOpenChange(false);
            }}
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
      </DialogContent>
    </Dialog>
  );
}

export function ResourceDialog({
  open,
  onOpenChange,
  doc,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  doc: ResourceDoc | null;
}) {
  if (!doc) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto rounded-none border-2">
        <DialogHeader>
          <DialogTitle className="font-pixel text-2xl">{doc.title}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">{doc.intro}</p>

        {DECKS[doc.slug] && (
          <Button
            asChild
            className="mt-3 w-fit rounded-none border-2 border-accent bg-accent font-pixel text-accent-foreground"
          >
            <Link to={`/ambassador/deck/${doc.slug}`}>Open the ready made deck</Link>
          </Button>
        )}

        {doc.sections.map((s) => (
          <Section key={s.heading} title={s.heading}>
            {s.body && <p className="text-sm text-muted-foreground">{s.body}</p>}
            {s.bullets && (
              <ul className="space-y-1 text-sm text-muted-foreground">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {s.copy && <CopyBlock text={s.copy} />}
          </Section>
        ))}

        {doc.links && doc.links.length > 0 && (
          <Section title="Files and links">
            <div className="flex flex-wrap gap-2">
              {doc.links.map((l) => (
                <Button key={l.href} asChild size="sm" variant="outline" className="rounded-none border-2 font-pixel">
                  <a href={l.href} target="_blank" rel="noreferrer" download={l.href.startsWith("/logos") ? "" : undefined}>
                    {l.label} <ExternalLink className="ml-2 h-3.5 w-3.5" />
                  </a>
                </Button>
              ))}
            </div>
          </Section>
        )}

        <div className="mt-4">
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            onClick={() => downloadMd(doc.slug, resourceToMarkdown(doc))}
          >
            <Download className="mr-2 h-4 w-4" /> Download as text
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 border-t-2 border-border pt-4">
      <h3 className="mb-2 font-pixel text-sm uppercase tracking-[0.14em]">{title}</h3>
      {children}
    </section>
  );
}
