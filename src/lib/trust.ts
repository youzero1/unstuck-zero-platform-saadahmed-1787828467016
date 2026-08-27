// Client-side mirror of the trust-layer hashing so the UI can display and
// independently recompute what the server committed.

const encoder = new TextEncoder();

export const GENESIS_HASH = "0".repeat(64);

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value ?? null);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`)
    .join(",")}}`;
}

export interface WorkPackTerms {
  scope: string;
  budget_cents: number;
  acceptance_criteria: string;
  /** Only present on legacy packs or jobs with custom, job-specific terms. */
  nda_text?: string | null;
  ip_assignment_text?: string | null;
  /** Versioned clause identifiers shown to the signer, e.g. ["nda@v1", "ip@v1"]. */
  clause_versions?: string[];
  /** Master agreement version this task order runs under, e.g. "v1". */
  master_version?: string | null;
}

export function termsHash(pack: WorkPackTerms): Promise<string> {
  return sha256Hex(
    canonicalize({
      scope: pack.scope ?? "",
      budget_cents: pack.budget_cents ?? 0,
      acceptance_criteria: pack.acceptance_criteria ?? "",
      nda_text: pack.nda_text ?? "",
      ip_assignment_text: pack.ip_assignment_text ?? "",
      // Only included when present so hashes of legacy (v0) packs still verify.
      ...(pack.clause_versions?.length ? { clause_versions: [...pack.clause_versions].sort() } : {}),
      ...(pack.master_version ? { master_version: pack.master_version } : {}),
    }),
  );
}


export function shortHash(hash: string, size = 8): string {
  if (!hash) return "-";
  return `${hash.slice(0, size)}…${hash.slice(-size)}`;
}

export const EVENT_LABELS: Record<string, string> = {
  summon_clicked: "Summon clicked",
  developer_matched: "Developer matched",
  nda_accepted: "NDA accepted",
  ip_assignment_attached: "IP assignment attached",
  scope_approved: "Scope approved",
  work_pack_accepted: "Work pack accepted",
  live_handoff_started: "Live handoff started",
  repo_reference_added: "Repository reference added",
  commit_pushed: "Commit pushed",
  pull_request_opened: "Pull request opened",
  task_completed: "Task completed",
  session_completed: "Session completed",
  review_submitted: "Review submitted",
  dispute_opened: "Dispute opened",
  payment_recorded: "Payment recorded",
};

export function eventLabel(type: string): string {
  return EVENT_LABELS[type] ?? type.replace(/_/g, " ");
}

// Full clause text now lives in the versioned legal library.
export { NDA_TEXT as DEFAULT_NDA_TEXT, IP_TEXT as DEFAULT_IP_TEXT } from "@/lib/legal/clauses";
