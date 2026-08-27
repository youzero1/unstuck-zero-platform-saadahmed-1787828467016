// Graded practice review for the SSS v1 track.
//
// The developer runs a dry-run review against a fixed fixture app. Their
// control results are graded against a known answer key, and they must raise
// at least one finding with a correctly assigned severity.

import type { ControlResult, Severity } from "@/lib/security/standard";

export interface FixtureFile {
  path: string;
  language: string;
  content: string;
}

export interface GradedControl {
  controlId: string;
  /** Correct result for the fixture. */
  expected: ControlResult;
  /** Why, shown after grading. */
  rationale: string;
}

export const PRACTICE_APP_NAME = "Ledgerly (fixture)";

export const PRACTICE_BRIEF = `Ledgerly is a small invoicing app built with AI assistance. Signed-in users create invoices and share a public link with their clients. There is an admin area for the founder. The founder has asked for an SSS v1 review before their first paying customers arrive.`;

export const PRACTICE_SCOPE = [
  "The web app and its database policies",
  "The public invoice link flow",
  "The admin area",
];

export const PRACTICE_OUT_OF_SCOPE = ["The founder's email provider", "Anything hosted outside the app"];

export const PRACTICE_FILES: FixtureFile[] = [
  {
    path: "policies.sql",
    language: "sql",
    content: `-- invoices
alter table public.invoices enable row level security;

create policy "read invoices"
  on public.invoices for select
  to authenticated
  using (true);

create policy "write invoices"
  on public.invoices for insert
  to authenticated
  with check (owner_id = auth.uid());

-- profiles
alter table public.profiles enable row level security;

create policy "read profiles"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());`,
  },
  {
    path: "src/pages/Admin.tsx",
    language: "tsx",
    content: `export default function Admin() {
  const isAdmin = localStorage.getItem("role") === "admin";
  if (!isAdmin) return <p>Not authorised</p>;
  return <AdminPanel />;
}`,
  },
  {
    path: "supabase/functions/send-invoice/index.ts",
    language: "ts",
    content: `const RESEND_KEY = Deno.env.get("RESEND_API_KEY");

Deno.serve(async (req) => {
  const { invoiceId, to } = await req.json();
  // send the invoice
  const invoice = await db.from("invoices").select("*").eq("id", invoiceId).single();
  await sendEmail(RESEND_KEY, to, invoice.data);
  return new Response("ok");
});`,
  },
  {
    path: "src/lib/config.ts",
    language: "ts",
    content: `export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;`,
  },
];

/** Controls the practice review grades. */
export const PRACTICE_CONTROLS: GradedControl[] = [
  {
    controlId: "AUTHZ-01",
    expected: "fail",
    rationale:
      "The invoices read policy uses `using (true)` for every authenticated user, so any signed-in account can read every other account's invoices.",
  },
  {
    controlId: "AUTHZ-02",
    expected: "fail",
    rationale:
      "Admin access is decided by a value in localStorage, which the browser owner controls. Roles must be checked server-side against a separate roles table.",
  },
  {
    controlId: "SECRET-01",
    expected: "pass",
    rationale:
      "The email provider key is read from the server environment inside an edge function and never reaches the browser.",
  },
  {
    controlId: "SERVER-01",
    expected: "fail",
    rationale:
      "The send-invoice function accepts an invoice id and a destination address with no caller verification and no ownership check, so anyone can email any invoice anywhere.",
  },
  {
    controlId: "CLIENT-01",
    expected: "pass",
    rationale: "Only the publishable URL and anon key are exposed to the browser, which is expected and safe.",
  },
];

export interface PracticeFindingKey {
  id: string;
  label: string;
  severity: Severity;
}

/** The findings a competent reviewer should raise, with expected severity. */
export const PRACTICE_FINDINGS: PracticeFindingKey[] = [
  { id: "invoices-read-all", label: "Any signed-in user can read every invoice", severity: "critical" },
  { id: "admin-localstorage", label: "Admin access is decided by client-side storage", severity: "critical" },
  { id: "send-invoice-open", label: "The send-invoice function has no caller or ownership check", severity: "high" },
];

export const PRACTICE_PASS_THRESHOLD = 0.8;

export interface PracticeSubmission {
  results: Record<string, ControlResult | undefined>;
  findings: Record<string, Severity | undefined>;
}

export interface PracticeGradeLine {
  key: string;
  label: string;
  correct: boolean;
  yours: string;
  expected: string;
  rationale: string;
}

export interface PracticeGrade {
  score: number;
  total: number;
  passed: boolean;
  lines: PracticeGradeLine[];
}

export function gradePractice(submission: PracticeSubmission): PracticeGrade {
  const lines: PracticeGradeLine[] = [];

  for (const c of PRACTICE_CONTROLS) {
    const yours = submission.results[c.controlId];
    lines.push({
      key: c.controlId,
      label: c.controlId,
      correct: yours === c.expected,
      yours: yours ?? "not recorded",
      expected: c.expected,
      rationale: c.rationale,
    });
  }

  for (const f of PRACTICE_FINDINGS) {
    const yours = submission.findings[f.id];
    lines.push({
      key: f.id,
      label: f.label,
      correct: yours === f.severity,
      yours: yours ?? "not raised",
      expected: f.severity,
      rationale: `This issue should be raised at ${f.severity} severity.`,
    });
  }

  const score = lines.filter((l) => l.correct).length;
  const total = lines.length;
  return { score, total, passed: total > 0 && score / total >= PRACTICE_PASS_THRESHOLD, lines };
}
