// Deterministic hashing helpers for the SUMMON trust layer.
// Every audit event is hashed and chained to the previous one, and a session's
// receipt root is a Merkle root over the ordered event hashes.

export const GENESIS_HASH = "0".repeat(64);

const encoder = new TextEncoder();

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Stable JSON: object keys sorted recursively so hashes are reproducible. */
export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value ?? null);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`).join(",")}}`;
}

export interface EventHashInput {
  seq: number;
  session_id: string;
  event_type: string;
  payload: unknown;
  prev_hash: string;
}

export function eventHash(input: EventHashInput): Promise<string> {
  return sha256Hex(
    canonicalize({
      seq: input.seq,
      session_id: input.session_id,
      event_type: input.event_type,
      payload: input.payload ?? {},
      prev_hash: input.prev_hash,
    }),
  );
}

/** Merkle root over ordered leaf hashes. Odd nodes are promoted, not duplicated. */
export async function merkleRoot(leaves: string[]): Promise<string> {
  if (leaves.length === 0) return GENESIS_HASH;
  let level = [...leaves];
  while (level.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < level.length; i += 2) {
      if (i + 1 < level.length) {
        next.push(await sha256Hex(level[i]! + level[i + 1]!));
      } else {
        next.push(level[i]!);
      }
    }
    level = next;
  }
  return level[0]!;
}

/** Root committed in a receipt: binds the accepted terms to the event history. */
export async function receiptRoot(termsHash: string, eventHashes: string[]): Promise<string> {
  const eventsRoot = await merkleRoot(eventHashes);
  return sha256Hex(`${termsHash || GENESIS_HASH}:${eventsRoot}`);
}

export function shortPublicId(): string {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from(bytes)
    .map((b) => alphabet[b % alphabet.length])
    .join("")
    .replace(/(.{3})(?=.)/g, "$1-");
}

export function termsHashInput(pack: {
  scope: string;
  budget_cents: number;
  acceptance_criteria: string;
  nda_text: string;
  ip_assignment_text: string;
}): string {
  return canonicalize({
    scope: pack.scope ?? "",
    budget_cents: pack.budget_cents ?? 0,
    acceptance_criteria: pack.acceptance_criteria ?? "",
    nda_text: pack.nda_text ?? "",
    ip_assignment_text: pack.ip_assignment_text ?? "",
  });
}
