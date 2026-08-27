// Partner program content. One entry per partner type shown on /partners.
// Kept in code so each program page stays versioned with the product.

export type PartnerSlug = "universities" | "government" | "accelerators" | "agencies";

export interface PartnerFaq {
  q: string;
  a: string;
}

export interface PartnerProgram {
  slug: PartnerSlug;
  /** Lucide icon name used by the page and the card. */
  icon: "GraduationCap" | "Landmark" | "Network" | "Building2";
  title: string;
  /** One line used on the partners index card. */
  cardCopy: string;
  eyebrow: string;
  headline: string;
  intro: string;
  /** Plain-English steps, in order. */
  steps: { title: string; text: string }[];
  /** What the partner gets. */
  youGet: string[];
  /** What SUMMON needs from the partner. */
  weNeed: string[];
  /** Short outcome line for the closing band. */
  outcome: string;
  faqs: PartnerFaq[];
}

export const PARTNER_PROGRAMS: PartnerProgram[] = [
  {
    slug: "universities",
    icon: "GraduationCap",
    title: "Universities",
    cardCopy:
      "Turn coursework into supervised, real-world AI software work with skills evidence and review.",
    eyebrow: "For universities and bootcamps",
    headline: "Give students real work, with a record they can show an employer.",
    intro:
      "Students learn to build fast with AI, then hit the same wall everyone hits: finishing it properly. SUMMON gives your students supervised, scoped, real work on real products, and every session leaves behind a verifiable record of what they did.",
    steps: [
      {
        title: "We agree the cohort",
        text: "You tell us how many students, what level, and what window. We set up a cohort space so their work stays grouped and reportable.",
      },
      {
        title: "Students are vetted like any developer",
        text: "Same bar as everyone else. They pass the developer screen and complete the Academy tracks, so they arrive knowing the standards, the security controls, and the way sessions run.",
      },
      {
        title: "Work is scoped and supervised",
        text: "Students take small, well-defined jobs first. A senior developer reviews the output before it is delivered, so the client never carries the risk of a learner.",
      },
      {
        title: "Everything is recorded",
        text: "Each session produces a task order, a hash-chained event log, and a completion summary. Students leave with proof of work, not a claim on a CV.",
      },
      {
        title: "You get the reporting",
        text: "Sessions completed, hours, job types, review scores and progression per student, delivered as a cohort report you can use for assessment or funding.",
      },
    ],
    youGet: [
      "A supervised route from coursework into paid, real-world software work",
      "Verifiable skills evidence per student, tied to actual delivered sessions",
      "Cohort reporting for assessment, accreditation or funding bodies",
      "Academy training included, covering security, scope and professional conduct",
      "No platform fee for accredited education partners during the pilot",
    ],
    weNeed: [
      "A named programme lead we can work with",
      "A student list and the window you want to run",
      "Agreement that students sign the standard developer master agreement",
    ],
    outcome:
      "Students finish the programme with paid sessions delivered, reviewed work, and a public record an employer can verify in seconds.",
    faqs: [
      {
        q: "Do students get paid?",
        a: "Yes. Students are paid the standard developer rate for the job type, in tokens, released after the client approves. Supervision does not reduce their payout.",
      },
      {
        q: "Who is responsible if a student makes a mistake?",
        a: "A senior reviewer signs off student work before delivery, and SUMMON carries the client relationship. The client's remedy sits with the platform, not with the student personally.",
      },
      {
        q: "Does this replace an internship programme?",
        a: "It complements it. Sessions are short and outcome-based, so a student can complete many of them across a semester instead of waiting for one placement.",
      },
      {
        q: "What does the university have to build?",
        a: "Nothing. We handle onboarding, training, matching, payment and records. You supply the students and the programme lead.",
      },
      {
        q: "How do you prove a student actually did the work?",
        a: "Every session writes to an append-only, hash-chained log and ends in a verification receipt with a public link. Anyone can confirm the record is intact without seeing the client's code.",
      },
      {
        q: "Can we run this for one class before committing?",
        a: "Yes. Most partners start with a single cohort of ten to thirty students over one term.",
      },
    ],
  },
  {
    slug: "government",
    icon: "Landmark",
    title: "Government programs",
    cardCopy:
      "Support workforce development and small-business modernization with auditable human participation.",
    eyebrow: "For public workforce and small-business programs",
    headline: "Fund real digital work, and get an audit trail for every hour of it.",
    intro:
      "Public programs are judged on outcomes and on evidence. SUMMON moves people into paid software work and records each engagement in a tamper-evident log, so participation, spend and results can be reported without a manual audit.",
    steps: [
      {
        title: "We define the cohort and the eligibility rules",
        text: "Region, participant criteria, job types in scope, and the budget cap per participant or per business.",
      },
      {
        title: "Participants are onboarded and trained",
        text: "Vetting, identity checks, and the Academy tracks covering security standards, confidentiality and professional conduct before any live work.",
      },
      {
        title: "Local businesses summon help",
        text: "Small businesses describe a blocker in plain language. It is priced at a flat published rate and routed to a participant in the program.",
      },
      {
        title: "Work is delivered under signed terms",
        text: "One master agreement per person, then a short task order per job recording scope, acceptance criteria and fee. Funds are held before the work starts.",
      },
      {
        title: "You receive auditable reporting",
        text: "Participants engaged, businesses served, sessions completed, spend drawn down, and a verifiable receipt per engagement.",
      },
    ],
    youGet: [
      "A ready-made delivery mechanism, no procurement of custom software",
      "Tamper-evident records for every funded engagement",
      "Flat, published pricing so budgets do not drift",
      "Participant progression data: training completed, sessions delivered, ratings",
      "A clear line from public spend to a specific business outcome",
    ],
    weNeed: [
      "The program's eligibility and reporting requirements up front",
      "A budget envelope and the reporting cadence you need",
      "A point of contact for participant intake",
    ],
    outcome:
      "Every dollar of program spend maps to a named participant, a named business, a signed task order, and a verifiable record.",
    faqs: [
      {
        q: "How is spend controlled?",
        a: "Pricing is flat and published per job type. You set a cap per participant or per business, and funds are held before work begins, so nothing exceeds the envelope.",
      },
      {
        q: "What evidence do we get for an audit?",
        a: "For each engagement: the signed task order, the participant and business identity, the amount, the timestamps, and a public verification receipt whose hash chain proves the record was not altered.",
      },
      {
        q: "How do you handle data and confidentiality?",
        a: "Every developer signs a master agreement covering confidentiality and IP assignment before their first job. Work records store what happened, not the client's source code.",
      },
      {
        q: "Can this run alongside an existing training provider?",
        a: "Yes. Training providers often supply the participants; SUMMON supplies the paid work, the standards and the record keeping.",
      },
      {
        q: "Do the businesses being helped have to pay?",
        a: "That is your choice. Sessions can be fully funded by the program, part funded, or paid by the business at the standard rate.",
      },
      {
        q: "How quickly can a program start?",
        a: "A pilot with a defined cohort can usually be live within a few weeks, because there is no software to build on your side.",
      },
    ],
  },
  {
    slug: "accelerators",
    icon: "Network",
    title: "Accelerators and studios",
    cardCopy:
      "Help founders move from AI prototype to production without a slow hiring process.",
    eyebrow: "For accelerators, incubators and venture studios",
    headline: "Your founders ship. Without hiring a team they cannot afford yet.",
    intro:
      "Founders in a cohort build fast with AI, then stall on the last twenty percent: auth that holds, payments that reconcile, a security posture an investor will accept. SUMMON gives every company in your portfolio on-demand access to vetted developers, priced per outcome.",
    steps: [
      {
        title: "Your portfolio gets a shared partner account",
        text: "Every company in the cohort is linked to it, with per-company budgets you control.",
      },
      {
        title: "Founders summon help when they are blocked",
        text: "They describe the problem in plain language. An intake pass turns it into a scoped brief with acceptance criteria, then it is priced and routed.",
      },
      {
        title: "A vetted developer drops into the live session",
        text: "Shared code, chat and preview. Most jobs are hours, not weeks, because the scope is fixed before anyone starts.",
      },
      {
        title: "Delivery is reviewed and recorded",
        text: "The founder approves against the acceptance criteria. The task order, the summary and the verification receipt are stored against the company.",
      },
      {
        title: "You see the cohort picture",
        text: "Which companies are blocked, on what, how often, and what it cost. That is unusually good signal on technical risk across a portfolio.",
      },
    ],
    youGet: [
      "On-demand senior engineering for every company, with no headcount",
      "Flat published pricing, so founders can decide without a scoping call",
      "A security review path founders can run before a diligence process",
      "Portfolio-level visibility into where companies are getting stuck",
      "Partner rates and pooled credit across the cohort",
    ],
    weNeed: [
      "The cohort list and a budget model, pooled or per company",
      "An intro session so founders know when to summon rather than grind",
      "A single admin contact for the account",
    ],
    outcome:
      "Founders stop losing weeks to problems a senior developer solves in an afternoon, and you get an early read on technical risk.",
    faqs: [
      {
        q: "How is this different from a dev shop referral?",
        a: "There is no scoping call, no proposal and no minimum engagement. A founder posts a blocker, sees a flat price, and a vetted developer joins the live session.",
      },
      {
        q: "Who owns the code the developer writes?",
        a: "The company does. IP assignment is in the master agreement every developer signs, and it takes effect on payment.",
      },
      {
        q: "What if the work is not right?",
        a: "Approval is against written acceptance criteria. Work that misses them is revised, and unresolved cases are settled against the task order and the audit log.",
      },
      {
        q: "Can we fund credits centrally?",
        a: "Yes. Pool credit at the partner level and allocate a cap per company, or let companies top up themselves.",
      },
      {
        q: "Do founders need to know what to ask for?",
        a: "No. The intake step turns a rough description of the blocker into a structured brief with a goal and acceptance criteria before it is priced.",
      },
      {
        q: "Is there support for diligence?",
        a: "Yes. A security review runs the published SUMMON Security Standard and issues a certificate with a public verify link, which is usually what an investor is asking for.",
      },
    ],
  },
  {
    slug: "agencies",
    icon: "Building2",
    title: "Agencies and platforms",
    cardCopy:
      "Route overflow and specialty work to vetted developers while keeping delivery records clean.",
    eyebrow: "For agencies, dev shops and software platforms",
    headline: "Take the work you had to turn down, without growing the bench.",
    intro:
      "Agencies lose revenue two ways: overflow they cannot staff, and specialty work outside the team's depth. Platforms lose customers who get stuck and never launch. SUMMON absorbs both, under your commercial relationship, with delivery records you can hand to your client.",
    steps: [
      {
        title: "You connect as a partner",
        text: "Either route work through the partner account, or embed the summon flow into your own product for your users.",
      },
      {
        title: "Work is scoped and priced automatically",
        text: "Flat published rates by job type, so you can quote your client immediately instead of waiting on an estimate.",
      },
      {
        title: "Vetted developers deliver",
        text: "Matched on the specific skill needed, with the Academy training and security standard behind them.",
      },
      {
        title: "You keep the client relationship",
        text: "Delivery, records and receipts belong to your account. Your client sees your brand, not a marketplace.",
      },
      {
        title: "Records stay clean",
        text: "A task order per job, an append-only event log, and a verification receipt you can attach to your own reporting.",
      },
    ],
    youGet: [
      "Elastic capacity for overflow, with no bench cost",
      "Specialty skills on demand: security, payments, deploys, architecture",
      "Flat pricing you can mark up predictably",
      "Delivery documentation your client will accept",
      "An embed path if you want summon inside your own product",
    ],
    weNeed: [
      "The work types you want to route and expected volume",
      "Whether you want white-label delivery or a direct handoff",
      "A technical contact if you are embedding the flow",
    ],
    outcome:
      "Say yes to more work, keep margin predictable, and hand your client a delivery record instead of a status update.",
    faqs: [
      {
        q: "Can we white-label this?",
        a: "Yes. Partner delivery runs under your account and your client relationship. Embedded flows can carry your branding.",
      },
      {
        q: "How is pricing structured for partners?",
        a: "Flat published rates by job type with partner terms on volume. You set your own margin on top.",
      },
      {
        q: "Will developers approach our clients directly?",
        a: "No. Non-circumvention is part of the master agreement every developer signs before their first job.",
      },
      {
        q: "What about confidentiality with our clients' code?",
        a: "Confidentiality is signed once at the person level and applies to every job automatically. Records log events, not source code.",
      },
      {
        q: "Can we send a job with our own terms?",
        a: "Yes. A task order can carry custom terms for a single job, and those custom terms control for that job.",
      },
      {
        q: "What is the turnaround?",
        a: "Most jobs are matched in minutes and delivered in a single session. Larger sprints are scoped as their own job type.",
      },
    ],
  },
];

export function getPartnerProgram(slug: string): PartnerProgram | undefined {
  return PARTNER_PROGRAMS.find((p) => p.slug === slug);
}
