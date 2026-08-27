import { Check } from "lucide-react";

export function briefValue(brief: any, keys: string[]): string {
  if (!brief || typeof brief !== "object") return "";
  for (const k of keys) {
    const v = brief[k];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (Array.isArray(v) && v.length) return v.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join("\n");
  }
  return "";
}

export function toLines(value: string): string[] {
  return value
    .split(/\n+/)
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
}

export function Section({
  title,
  children,
  muted,
}: {
  title: string;
  children: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <section className={`rounded-xl border border-border p-5 md:p-6 ${muted ? "bg-transparent" : "bg-muted/20"}`}>
      <h3 className="mb-3 font-pixel text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <p className="whitespace-pre-wrap font-sans text-[15px] leading-7 text-foreground/90 md:text-base md:leading-8">
      {children}
    </p>
  );
}

export function CriteriaList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border border-accent/50 text-accent">
            <Check className="h-3 w-3" />
          </span>
          <span className="font-sans text-[15px] leading-7 text-foreground/90">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function StepList({ items }: { items: string[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 font-mono text-[11px] font-bold text-accent">
            {i + 1}
          </span>
          <span className="font-sans text-[15px] leading-7 text-foreground/90">{item}</span>
        </li>
      ))}
    </ol>
  );
}
