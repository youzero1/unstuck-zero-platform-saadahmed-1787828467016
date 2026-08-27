import { PenLine } from "lucide-react";

interface SignatureBlockProps {
  value: string;
  onChange: (v: string) => void;
  expectedName?: string | null;
  role: string;
  hash: string;
}

export function normalizeName(v: string) {
  return v.trim().replace(/\s+/g, " ").toLowerCase();
}

export function signatureValid(typed: string, expected?: string | null) {
  const t = normalizeName(typed);
  if (t.length < 3 || !t.includes(" ")) return false;
  if (!expected) return true;
  return t === normalizeName(expected);
}

export default function SignatureBlock({ value, onChange, expectedName, role, hash }: SignatureBlockProps) {
  const valid = signatureValid(value, expectedName);
  return (
    <div className="rounded-md border border-border bg-muted/20 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <PenLine className="h-3.5 w-3.5 text-accent" />
        Signature, {role}
      </p>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={expectedName || "Type your full legal name"}
        autoComplete="off"
        className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent"
      />
      <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
        Typing your full legal name is your electronic signature. It is recorded with the timestamp, your device
        details, and the terms hash <span className="font-mono">{hash ? `${hash.slice(0, 12)}…` : "…"}</span>.
      </p>
      {value && !valid && (
        <p className="mt-1 text-[11px] text-destructive">
          {expectedName
            ? `Enter your full legal name exactly as it appears on your profile: ${expectedName}`
            : "Enter your full legal name (first and last)."}
        </p>
      )}
    </div>
  );
}
