import { Linkedin, Twitter } from "lucide-react";

const LINKS = [
  { label: "Follow on LinkedIn", href: "https://www.linkedin.com/company/summon-dev/", icon: Linkedin },
  { label: "Follow on X", href: "https://x.com/summonadev", icon: Twitter },
];

/**
 * Applicants who stay close to the community get placement priority, so we
 * make following us the obvious next click after they apply.
 */
export default function FollowUsRow({ note }: { note?: string }) {
  return (
    <div className="border-2 border-accent/50 bg-accent/10 p-6 text-left">
      <p className="font-pixel text-lg font-bold">Follow us while we review</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {note ??
          "Applicants who are active in the community get placement priority. Follow along, reply, and share what you are building."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border-2 border-foreground bg-background px-4 py-2 font-pixel text-xs transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <l.icon size={14} /> {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}
