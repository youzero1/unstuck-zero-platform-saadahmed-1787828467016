// Master agreement layer.
//
// The heavy legal terms (NDA, IP assignment, warranties, liability, contractor
// status, non-circumvention, platform role, governing law) are signed ONCE per
// person. Each summon after that is a short task order that incorporates the
// signed master agreement by reference.

import { CLAUSES, clauseVersions, GOVERNING_JURISDICTION, LEGAL_DISCLAIMER, type Clause } from "./clauses";
import { sha256Hex } from "@/lib/trust";

export type MasterAudience = "developer" | "client" | "partner";

export const MASTER_VERSION = "v1";

/** Clauses that live in the master agreement, signed once. */
export const MASTER_CLAUSE_IDS = [
  "nda",
  "ip",
  "warranty",
  "liability",
  "contractor",
  "nonsolicit",
  "platform",
  "governing",
] as const;

/** Institutional partners sign a different set: no IP assignment, plus data, reporting, funding. */
export const PARTNER_CLAUSE_IDS = [
  "nda",
  "dataprocessing",
  "reporting",
  "funding",
  "nonsolicit",
  "liability",
  "platform",
  "governing",
] as const;

export const MASTER_CLAUSES: Clause[] = MASTER_CLAUSE_IDS.map((id) => CLAUSES[id]!);

export const PARTNER_CLAUSES: Clause[] = PARTNER_CLAUSE_IDS.map((id) => CLAUSES[id]!);

/** Clause set for a given audience. */
export function masterClausesFor(audience: MasterAudience): Clause[] {
  return audience === "partner" ? PARTNER_CLAUSES : MASTER_CLAUSES;
}

export function masterClauseVersions(audience: MasterAudience = "developer"): string[] {
  return clauseVersions(masterClausesFor(audience));
}

export const MASTER_TITLES: Record<MasterAudience, string> = {
  developer: "SUMMON Developer Master Agreement",
  client: "SUMMON Client Master Agreement",
  partner: "SUMMON Partner Master Agreement",
};

export const MASTER_INTRO: Record<MasterAudience, string> = {
  developer:
    "You sign this once. It covers confidentiality, ownership of what you build, warranties, liability, and your status as an independent contractor. Every job you accept from now on is a short task order that runs under these terms, so you never read this again unless it changes.",
  client:
    "You accept this once. It covers confidentiality, ownership of the work you receive, warranties, liability, and how SUMMON handles payment and records. Every summon you send from now on is a short task order that runs under these terms.",
  partner:
    "Your organisation signs this once, through an admin. It covers how member data is handled, what you can see and report on, how funding and credit caps work, and confidentiality. Every cohort you run after that inherits these terms automatically.",
};


/** One line shown on each task order, naming the master terms it inherits. */
export function masterReferenceLine(version: string, acceptedAt?: string | null): string {
  const when = acceptedAt ? new Date(acceptedAt).toLocaleDateString() : null;
  return `This task order is governed by your SUMMON Master Agreement ${version}${
    when ? `, signed on ${when}` : ""
  }. Its confidentiality, IP assignment, warranty, liability, and contractor terms apply to this job automatically.`;
}

const rule = "=".repeat(72);

/** Canonical plain-text body of the master agreement for a given audience. */
export function masterAgreementText(audience: MasterAudience, version = MASTER_VERSION): string {
  const lines: string[] = [];
  lines.push(rule);
  lines.push(`${MASTER_TITLES[audience]} ${version}`);
  lines.push(rule);
  lines.push("");
  lines.push(`Governing law:    ${GOVERNING_JURISDICTION}`);
  lines.push(`Clause versions:  ${masterClauseVersions(audience).join(", ")}`);
  lines.push("");
  lines.push("PURPOSE");
  lines.push(MASTER_INTRO[audience]);
  lines.push("");
  lines.push(audience === "partner" ? "COHORTS AND TASK ORDERS" : "TASK ORDERS");
  lines.push(
    audience === "partner"
      ? "Each cohort you run groups members under this agreement. Each session a member books creates a task order recording the scope, acceptance criteria, and fee for that job, signed by the member and the developer. Those task orders sit under this agreement for funding, reporting, and data handling."
      : "Each session booked through SUMMON creates a task order recording the scope, acceptance criteria, and fee for that job. Every task order incorporates this agreement by reference. Where a task order carries custom terms for a single job, those custom terms control for that job only.",
  );
  lines.push("");
  masterClausesFor(audience).forEach((clause, i) => {
    lines.push(`${i + 1}. ${clause.title.toUpperCase()} (${clause.id}@${clause.version})`);
    lines.push(clause.body);
    lines.push("");
  });

  lines.push(rule);
  lines.push(LEGAL_DISCLAIMER);
  lines.push(rule);
  return lines.join("\n");
}

/** Stable hash of the exact master text the signer saw. */
export function masterAgreementHash(audience: MasterAudience, version = MASTER_VERSION): Promise<string> {
  return sha256Hex(masterAgreementText(audience, version));
}
