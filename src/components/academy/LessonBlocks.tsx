import type { LessonBlock } from "@/lib/academy/curriculum";
import GlossaryText, { GlossaryScope } from "@/components/academy/GlossaryText";

export default function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <GlossaryScope>
    <div className="space-y-5">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h":
            return (
              <h3 key={i} className="pt-2 font-pixel text-base font-bold text-foreground">
                {block.text}
              </h3>
            );
          case "p":
            return (
              <p key={i} className="font-sans text-[15px] leading-7 text-foreground/85">
                <GlossaryText text={block.text} />
              </p>
            );
          case "list":
            return (
              <ul key={i} className="space-y-2">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 font-sans text-[15px] leading-7 text-foreground/85">
                    <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span><GlossaryText text={item} /></span>
                  </li>
                ))}
              </ul>
            );
          case "ordered":
            return (
              <ol key={i} className="space-y-2">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 font-sans text-[15px] leading-7 text-foreground/85">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-[0.25rem] bg-accent/15 font-pixel text-[10px] font-bold text-accent">
                      {j + 1}
                    </span>
                    <span><GlossaryText text={item} /></span>
                  </li>
                ))}
              </ol>
            );
          case "callout":
            return (
              <div key={i} className="rounded-lg border border-accent/30 bg-accent/5 p-4">
                <p className="font-pixel text-xs font-bold uppercase tracking-[0.14em] text-accent">{block.title}</p>
                <p className="mt-2 font-sans text-[15px] leading-7 text-foreground/85">
                  <GlossaryText text={block.text} />
                </p>
              </div>
            );
          case "code":
            return (
              <pre
                key={i}
                className="overflow-x-auto rounded-lg border border-border bg-muted/30 p-4 font-mono text-[13px] leading-6 text-foreground/85"
              >
                {block.text}
              </pre>
            );
          default:
            return null;
        }
      })}
    </div>
    </GlossaryScope>
  );
}
