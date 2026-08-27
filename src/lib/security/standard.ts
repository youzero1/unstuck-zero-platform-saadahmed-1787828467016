// The SUMMON Security Standard (SSS), versioned human review checklist.
// Every human security review runs this exact control list, so results are
// comparable between reviewers and a certificate can name the version it used.

export const STANDARD_VERSION = "SSS v1";
export const DEFAULT_VALIDITY_DAYS = 90;

export type ControlResult = "pass" | "fail" | "not_applicable" | "needs_owner_input";
export type Severity = "critical" | "high" | "medium" | "low" | "informational";

export interface SecurityControl {
  /** Stable identifier, e.g. AUTHZ-03. Never reused across versions. */
  id: string;
  title: string;
  /** Plain-language description of what the control means. */
  meaning: string;
  /** How the reviewer should test it. */
  howToTest: string;
}

export interface SecurityDomain {
  id: string;
  title: string;
  summary: string;
  controls: SecurityControl[];
}

export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  informational: "Informational",
};

export const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low", "informational"];

export const RESULT_LABELS: Record<ControlResult, string> = {
  pass: "Pass",
  fail: "Fail",
  not_applicable: "Not applicable",
  needs_owner_input: "Needs owner input",
};

export const SECURITY_DOMAINS: SecurityDomain[] = [
  {
    id: "AUTH",
    title: "Authentication and session handling",
    summary: "How people prove who they are, and how long that proof lasts.",
    controls: [
      {
        id: "AUTH-01",
        title: "Sign-up and sign-in cannot be bypassed",
        meaning: "Protected areas of the app are unreachable without a valid, current session.",
        howToTest: "Request every protected route and API path signed out and with an expired token. Confirm each is refused by the server, not just hidden in the interface.",
      },
      {
        id: "AUTH-02",
        title: "Email verification and account-recovery flows are sound",
        meaning: "Password reset and email confirmation cannot be used to take over an account.",
        howToTest: "Trigger a reset for another account, inspect token entropy and expiry, and attempt token reuse and redirect tampering.",
      },
      {
        id: "AUTH-03",
        title: "Session lifetime and revocation behave correctly",
        meaning: "Signing out ends access everywhere, and tokens expire and refresh safely.",
        howToTest: "Sign out in one tab and replay a captured token. Confirm refresh rotation and that revoked sessions stop working.",
      },
      {
        id: "AUTH-04",
        title: "Weak and breached passwords are rejected",
        meaning: "Accounts cannot be protected by trivially guessable or known-leaked passwords.",
        howToTest: "Attempt sign-up with a known-breached password and with minimal-length values, and confirm leaked-password protection is enabled.",
      },
      {
        id: "AUTH-05",
        title: "Social and SSO sign-in is configured correctly",
        meaning: "Third-party sign-in cannot be redirected to an attacker or used to link the wrong account.",
        howToTest: "Inspect allowed redirect URLs, attempt an off-origin redirect, and test account-linking on a shared email address.",
      },
    ],
  },
  {
    id: "AUTHZ",
    title: "Authorization, roles, and row-level security",
    summary: "Whether one user can reach another user's data or actions.",
    controls: [
      {
        id: "AUTHZ-01",
        title: "Every table exposed to the API has row-level security enabled",
        meaning: "No table is readable or writable simply because it exists.",
        howToTest: "Enumerate the API schema and query each table with an anonymous key and with a second user's session.",
      },
      {
        id: "AUTHZ-02",
        title: "Policies scope rows to the owning user",
        meaning: "Read and write rules restrict access to rows the caller actually owns or is party to.",
        howToTest: "Sign in as user A and attempt to read, update, and delete user B's rows by ID across every table.",
      },
      {
        id: "AUTHZ-03",
        title: "Roles are stored server-side and never in the user's own profile row",
        meaning: "A user cannot promote themselves by editing data they control.",
        howToTest: "Locate where roles live, attempt to write a privileged role as a normal user, and confirm role checks run server-side.",
      },
      {
        id: "AUTHZ-04",
        title: "Admin surfaces are enforced by the server, not the interface",
        meaning: "Hiding a button is not the control; the backend refuses the action.",
        howToTest: "Call every admin action directly as a non-admin user and confirm each is refused.",
      },
      {
        id: "AUTHZ-05",
        title: "Object references cannot be walked",
        meaning: "Changing an identifier in a request does not reveal someone else's record.",
        howToTest: "Substitute known and guessed IDs across detail, edit, download, and share endpoints.",
      },
      {
        id: "AUTHZ-06",
        title: "Privileged functions are not callable by end users",
        meaning: "Definer-rights database functions and admin routines cannot be invoked directly from the client.",
        howToTest: "Attempt to call each server-side function from an authenticated client session and review its grants.",
      },
    ],
  },
  {
    id: "SECRET",
    title: "Secrets, keys, and environment handling",
    summary: "Where credentials live and who can see them.",
    controls: [
      {
        id: "SECRET-01",
        title: "No privileged key reaches the browser",
        meaning: "Service keys and provider API keys are never present in client code or network responses.",
        howToTest: "Search the built bundle and all network responses for key patterns and known secret prefixes.",
      },
      {
        id: "SECRET-02",
        title: "Provider calls that require a secret run server-side",
        meaning: "Paid or privileged third-party APIs are proxied, not called from the browser.",
        howToTest: "Trace each third-party call and confirm the credential stays on the server.",
      },
      {
        id: "SECRET-03",
        title: "Secrets are not committed to the repository or logs",
        meaning: "Keys do not appear in source history, build output, or application logs.",
        howToTest: "Scan the repository history, deployment logs, and error output for credential material.",
      },
      {
        id: "SECRET-04",
        title: "Keys are scoped and rotatable",
        meaning: "Each credential has the narrowest permission that works, and rotating it is possible without downtime.",
        howToTest: "Review each key's scope with the provider and confirm the app reads keys from configuration, not hard-coded values.",
      },
    ],
  },
  {
    id: "DATA",
    title: "Data exposure and storage access",
    summary: "What leaves the system, and to whom.",
    controls: [
      {
        id: "DATA-01",
        title: "Public data is intentional and documented",
        meaning: "Anything readable while signed out is meant to be public.",
        howToTest: "List every anonymous-readable table, view, and endpoint and confirm each against the owner's intent.",
      },
      {
        id: "DATA-02",
        title: "Personal data is not leaked through joins or listings",
        meaning: "Directory, feed, and search responses do not carry emails, phone numbers, or internal fields.",
        howToTest: "Inspect raw responses for every list endpoint, not just what the interface renders.",
      },
      {
        id: "DATA-03",
        title: "File storage access is restricted",
        meaning: "Uploaded files cannot be read or overwritten by other users or by guessing a URL.",
        howToTest: "Attempt cross-user reads and writes on storage paths and check whether public buckets should be public.",
      },
      {
        id: "DATA-04",
        title: "Errors do not disclose internals",
        meaning: "Failure messages avoid stack traces, queries, and identifiers useful to an attacker.",
        howToTest: "Force validation, authorization, and server errors and read the raw responses.",
      },
      {
        id: "DATA-05",
        title: "Deletion and export behave as promised",
        meaning: "Removing an account or record actually removes the data users expect it to.",
        howToTest: "Delete a test account and check for orphaned rows, cached copies, and stored files.",
      },
    ],
  },
  {
    id: "SERVER",
    title: "Server-side validation and functions",
    summary: "Whether the backend trusts what the client sends.",
    controls: [
      {
        id: "SERVER-01",
        title: "Every server function authenticates its caller",
        meaning: "Backend endpoints verify the session in code rather than assuming the gateway did it.",
        howToTest: "Call each function with no token, an expired token, and another user's token.",
      },
      {
        id: "SERVER-02",
        title: "Request bodies and parameters are schema-validated",
        meaning: "Unexpected types, lengths, and extra fields are rejected before use.",
        howToTest: "Send oversized, wrong-typed, null, and additional fields to every endpoint.",
      },
      {
        id: "SERVER-03",
        title: "No user input reaches raw queries or shell execution",
        meaning: "Injection into the database or the runtime is not possible.",
        howToTest: "Review every query construction path and probe injection payloads on all inputs.",
      },
      {
        id: "SERVER-04",
        title: "Cross-origin rules are scoped",
        meaning: "The backend does not accept credentialed calls from arbitrary sites.",
        howToTest: "Inspect the origin policy and replay a credentialed request from a foreign origin.",
      },
      {
        id: "SERVER-05",
        title: "Server-side requests cannot be redirected inward",
        meaning: "URL inputs cannot make the backend fetch internal or private addresses.",
        howToTest: "Supply internal, loopback, and redirect-chaining URLs to any endpoint that fetches on the user's behalf.",
      },
    ],
  },
  {
    id: "MONEY",
    title: "Payments, credits, and financial logic",
    summary: "Whether value can be created, spent twice, or bypassed.",
    controls: [
      {
        id: "MONEY-01",
        title: "Prices and balances are computed server-side",
        meaning: "The client cannot decide what something costs or how much it holds.",
        howToTest: "Tamper with amounts, quantities, and currency in every purchase or deduction request.",
      },
      {
        id: "MONEY-02",
        title: "Payment webhooks verify their signature",
        meaning: "Nobody can forge a payment confirmation by calling the endpoint.",
        howToTest: "Post an unsigned and a wrongly signed webhook payload and confirm both are refused.",
      },
      {
        id: "MONEY-03",
        title: "Financial operations are idempotent",
        meaning: "Retries and double clicks do not grant or charge twice.",
        howToTest: "Replay the same request concurrently and confirm a single effect.",
      },
      {
        id: "MONEY-04",
        title: "Entitlements are re-checked on use",
        meaning: "Cancelled, expired, or refunded access stops working immediately.",
        howToTest: "Downgrade or cancel a test account and attempt paid actions.",
      },
    ],
  },
  {
    id: "ABUSE",
    title: "Abuse, rate limiting, and resource exhaustion",
    summary: "What a determined stranger can cost the owner.",
    controls: [
      {
        id: "ABUSE-01",
        title: "Expensive operations are throttled per user",
        meaning: "AI calls, emails, and heavy queries cannot be run in a loop by one account.",
        howToTest: "Drive each expensive endpoint at volume and observe whether anything stops it.",
      },
      {
        id: "ABUSE-02",
        title: "Uploads are bounded by type and size",
        meaning: "Files cannot be arbitrarily large or of an executable type.",
        howToTest: "Upload oversized files, mismatched content types, and disguised extensions.",
      },
      {
        id: "ABUSE-03",
        title: "Enumeration and automated sign-up are constrained",
        meaning: "Accounts, invite codes, and identifiers cannot be harvested at scale.",
        howToTest: "Probe sign-in, reset, and lookup responses for user-existence signals and script bulk attempts.",
      },
      {
        id: "ABUSE-04",
        title: "Untrusted content cannot execute in the app",
        meaning: "User-supplied text, HTML, or previews cannot run scripts against another user.",
        howToTest: "Inject script payloads into every stored and rendered field, including previews and embeds.",
      },
    ],
  },
  {
    id: "INTEG",
    title: "Third-party integrations",
    summary: "Trust extended to systems outside the app.",
    controls: [
      {
        id: "INTEG-01",
        title: "OAuth redirect targets are allow-listed",
        meaning: "An authorization response cannot be delivered to an attacker's site.",
        howToTest: "Attempt off-origin and wildcard redirect values against each provider configuration.",
      },
      {
        id: "INTEG-02",
        title: "Integration tokens are minimally scoped",
        meaning: "A stolen integration token cannot do more than the feature needs.",
        howToTest: "Review the granted scopes for each connected service against what the feature actually calls.",
      },
      {
        id: "INTEG-03",
        title: "Inbound integration endpoints are authenticated",
        meaning: "Callbacks and webhooks are not open doors.",
        howToTest: "Call every inbound endpoint anonymously with plausible payloads.",
      },
    ],
  },
  {
    id: "CLIENT",
    title: "Client-side and dependency hygiene",
    summary: "What ships to the browser and what it depends on.",
    controls: [
      {
        id: "CLIENT-01",
        title: "No known-vulnerable dependencies of high or critical severity",
        meaning: "Shipped packages have no unpatched serious advisories.",
        howToTest: "Audit the lockfile and confirm the reachable code paths for any advisory found.",
      },
      {
        id: "CLIENT-02",
        title: "Dangerous rendering paths are sanitized",
        meaning: "Raw HTML injection points are either absent or sanitized.",
        howToTest: "Locate every raw-HTML render and trace whether its input can originate from a user.",
      },
      {
        id: "CLIENT-03",
        title: "Sensitive values are not persisted in the browser",
        meaning: "Local storage and cookies do not hold secrets or unprotected personal data.",
        howToTest: "Inspect storage after a full session and review what the app writes there.",
      },
    ],
  },
  {
    id: "DEPLOY",
    title: "Deploy and configuration posture",
    summary: "The difference between the safe version and the live one.",
    controls: [
      {
        id: "DEPLOY-01",
        title: "Production configuration is separate from development",
        meaning: "Test keys, seed accounts, and debug flags are not live.",
        howToTest: "Compare live configuration against development and probe for debug endpoints.",
      },
      {
        id: "DEPLOY-02",
        title: "Transport is encrypted and enforced",
        meaning: "Everything travels over HTTPS with sane security headers.",
        howToTest: "Request the site over plain HTTP and inspect the response headers on the live domain.",
      },
      {
        id: "DEPLOY-03",
        title: "Administrative and internal tooling is not publicly reachable",
        meaning: "Dashboards, seed scripts, and diagnostics are closed to strangers.",
        howToTest: "Enumerate known tooling paths and confirm each refuses anonymous access.",
      },
    ],
  },
];

export const ALL_CONTROLS: SecurityControl[] = SECURITY_DOMAINS.flatMap((d) => d.controls);
export const TOTAL_CONTROLS = ALL_CONTROLS.length;

export function findControl(controlId: string): SecurityControl | undefined {
  return ALL_CONTROLS.find((c) => c.id === controlId);
}

export function domainForControl(controlId: string): SecurityDomain | undefined {
  return SECURITY_DOMAINS.find((d) => d.controls.some((c) => c.id === controlId));
}

/** Coverage counts a control as examined when it is not left unanswered. */
export function computeCoverage(results: Record<string, ControlResult | undefined>) {
  let examined = 0;
  let passed = 0;
  let failed = 0;
  let notApplicable = 0;
  let needsInput = 0;
  for (const control of ALL_CONTROLS) {
    const result = results[control.id];
    if (!result) continue;
    examined += 1;
    if (result === "pass") passed += 1;
    else if (result === "fail") failed += 1;
    else if (result === "not_applicable") notApplicable += 1;
    else needsInput += 1;
  }
  return {
    total: TOTAL_CONTROLS,
    examined,
    passed,
    failed,
    notApplicable,
    needsInput,
    coveragePct: TOTAL_CONTROLS === 0 ? 0 : Math.round((examined / TOTAL_CONTROLS) * 100),
  };
}
