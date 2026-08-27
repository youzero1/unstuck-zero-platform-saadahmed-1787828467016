import { ACTIVE_CLAUSES, clauseVersions, GOVERNING_JURISDICTION, LEGAL_DISCLAIMER } from "./clauses";

export interface AgreementParty {
  role: string;
  name: string;
  id?: string | null;
  signedAt?: string | null;
  signerName?: string | null;
}

export interface AgreementInput {
  title: string;
  sessionId: string;
  workPackId?: string;
  scope: string;
  acceptanceCriteria: string;
  budgetCents: number;
  termsHash: string;
  parties: AgreementParty[];
  effectiveAt?: string;
  versions?: string[];
}

const rule = "=".repeat(72);

export function renderAgreement(input: AgreementInput): string {
  const money = (input.budgetCents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" });
  const versions = input.versions?.length ? input.versions : clauseVersions();
  const lines: string[] = [];

  lines.push(rule);
  lines.push(`SUMMON SESSION WORK PACK, ${input.title}`);
  lines.push(rule);
  lines.push("");
  lines.push(`Effective (UTC):    ${new Date(input.effectiveAt ?? Date.now()).toISOString()}`);
  lines.push(`Session ID:         ${input.sessionId}`);
  if (input.workPackId) lines.push(`Work pack ID:       ${input.workPackId}`);
  lines.push(`Terms hash:         ${input.termsHash}`);
  lines.push(`Governing law:      ${GOVERNING_JURISDICTION}`);
  lines.push(`Clause versions:    ${versions.join(", ")}`);
  lines.push("");
  lines.push("PARTIES");
  for (const p of input.parties) {
    lines.push(
      `  ${p.role.toUpperCase()}: ${p.name || "Unnamed"}${p.id ? ` (${p.id})` : ""}`,
    );
    if (p.signedAt) {
      lines.push(`     Signed by "${p.signerName || p.name}" at ${new Date(p.signedAt).toISOString()}`);
    } else {
      lines.push("     Not yet signed");
    }
  }
  lines.push("");
  lines.push("1. SCOPE OF WORK");
  lines.push(input.scope || "Not specified");
  lines.push("");
  lines.push("2. ACCEPTANCE CRITERIA");
  lines.push(input.acceptanceCriteria || "Not specified");
  lines.push("");
  lines.push("3. FEE");
  lines.push(`${money} for this session, payable through the SUMMON platform.`);
  lines.push("");

  ACTIVE_CLAUSES.forEach((clause, i) => {
    lines.push(`${i + 4}. ${clause.title.toUpperCase()} (${clause.id}@${clause.version})`);
    lines.push(clause.body);
    lines.push("");
  });

  lines.push(rule);
  lines.push(LEGAL_DISCLAIMER);
  lines.push(rule);
  return lines.join("\n");
}

export function downloadAgreement(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
