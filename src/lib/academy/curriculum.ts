// SUMMON Developer Academy curriculum.
//
// Content lives in code so it stays versioned with the product and so the SSS
// track can be generated directly from the published security standard, the
// training can never drift from the controls reviewers are actually graded on.

import { SECURITY_DOMAINS, STANDARD_VERSION, TOTAL_CONTROLS } from "@/lib/security/standard";
import { JOB_TYPE_LABELS, JOB_PRICES, type JobType } from "@/lib/pricing";

export type LessonBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  | { type: "ordered"; items: string[] }
  | { type: "callout"; title: string; text: string }
  | { type: "code"; text: string };

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  blocks: LessonBlock[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  /** Index into options. */
  answer: number;
  explanation: string;
}

export interface Track {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  /** Job types this track unlocks the training bonus for. */
  jobTypes: JobType[];
  /** Shown in the onboarding path before the portal fully opens. */
  onboarding?: boolean;
  /** Requires the graded practice review in addition to the quiz. */
  requiresPractice?: boolean;
  lessons: Lesson[];
  quiz: QuizQuestion[];
}

export const PASS_THRESHOLD = 0.8;

/* ------------------------------------------------------------------ */
/* Track 1, Platform Foundations                                      */
/* ------------------------------------------------------------------ */

const foundations: Track = {
  id: "foundations",
  title: "Platform Foundations",
  subtitle: "How Summon works and what is expected of you",
  summary:
    "The session model, response expectations, communication standards, what counts as done, and how revisions and refunds work.",
  jobTypes: ["verify", "tiny_fix", "bug", "feature", "sprint", "architecture", "appstore", "security"],
  onboarding: true,
  lessons: [
    {
      id: "foundations-1",
      title: "What Summon actually is",
      minutes: 6,
      summary: "A live rescue layer between AI generation and shipped software.",
      blocks: [
        {
          type: "p",
          text: "Summon sits at the point where AI-generated software stops being enough. A builder is mid-flight: they have a working draft, they hit something the model cannot resolve, and they need a person. You are that person. The unit of work is a session, not a contract, not a ticket queue.",
        },
        {
          type: "p",
          text: "That framing matters because it changes what good work looks like. A builder summoning you is not hiring a contractor for a month. They are asking for judgment, applied fast, on a specific blocker, with the code and context already in front of you.",
        },
        { type: "h", text: "The lifecycle of a session" },
        {
          type: "ordered",
          items: [
            "A builder describes their blocker. An AI intake pass turns it into a structured brief with goal, scope, acceptance criteria and suggested steps.",
            "The request is priced at a flat platform rate by job type and routed to matching developers.",
            "You open the full job view, read the brief, review the estimated payout in tokens, and accept the task order. If you have not yet signed the Developer Master Agreement, you sign it once here and never again.",
            "Credits are held in escrow the moment you accept. The client cannot walk away from a completed session.",
            "You work in the live session with shared code, chat and preview.",
            "You mark the work complete with a written summary. The client approves, or it auto-approves after the window.",
            "Your earnings move from pending to available after the clearing hold.",
          ],
        },
        {
          type: "callout",
          title: "The escrow guarantee",
          text: "You never start unpaid work. Credits are held at accept time, not at completion time. If a client disappears mid-session, the auto-approval window still pays you.",
        },
      ],
    },
    {
      id: "foundations-2",
      title: "Response time and availability",
      minutes: 5,
      summary: "Why the first five minutes decide whether a session succeeds.",
      blocks: [
        {
          type: "p",
          text: "The single strongest predictor of a five-star session is time to first response. A builder who is blocked is anxious. Silence reads as abandonment, even when you are quietly reading their code.",
        },
        { type: "h", text: "The standard" },
        {
          type: "list",
          items: [
            "First message within 5 minutes of accepting. Even a one-line acknowledgement resets the client's clock.",
            "Set availability honestly. An 'available' status you do not answer is worse than being offline.",
            "If you must step away mid-session, say so and give a return time.",
            "If a job turns out larger than the brief, raise it early, not at the deadline.",
          ],
        },
        {
          type: "callout",
          title: "It pays directly",
          text: "A first response under five minutes adds +2% to your take-home on that session. It is the cheapest bonus on the platform to earn.",
        },
      ],
    },
    {
      id: "foundations-3",
      title: "Communication standards",
      minutes: 6,
      summary: "How to talk to a builder who may not be technical.",
      blocks: [
        {
          type: "p",
          text: "Many Summon builders are not engineers. They shipped something real with AI assistance and they understand their product deeply, but they may not know what a foreign key or a race condition is. Talking down to them is the fastest way to lose a repeat client. So is burying them in jargon.",
        },
        { type: "h", text: "Rules that work" },
        {
          type: "list",
          items: [
            "Lead with the outcome, then the mechanism. 'Your signups were failing for anyone with a plus sign in their email, I fixed the validation' beats a regex explanation.",
            "Name the risk in plain language. 'Anyone could read other people's orders' is clearer than 'RLS is missing on orders'.",
            "Never blame the AI or the previous developer. It is noise, and it makes the client anxious about the whole platform.",
            "Ask one precise clarifying question rather than five vague ones.",
            "Write the completion summary for a reader who was not watching you work.",
          ],
        },
      ],
    },
    {
      id: "foundations-4",
      title: "What 'done' means",
      minutes: 5,
      summary: "Acceptance criteria are the contract, not your judgment of quality.",
      blocks: [
        {
          type: "p",
          text: "Every brief carries acceptance criteria. Those criteria, not your instincts about the codebase, define the boundary of the session. Meeting them is done. Exceeding them without being asked is scope you were not paid for and did not agree to maintain.",
        },
        {
          type: "list",
          items: [
            "Work the criteria as a checklist and confirm each one before marking complete.",
            "If a criterion is ambiguous, resolve it in chat before you build, and paste the resolution into the session so it is on the record.",
            "If you spot a serious problem outside scope, report it in your summary as a recommendation. Do not silently fix it.",
            "Never mark complete on work you have not verified running.",
          ],
        },
        {
          type: "callout",
          title: "Scope creep protection",
          text: "The accepted task order fixes the scope. If a client asks for materially more, that is a new summon at a new price, say so kindly and early.",
        },
      ],
    },
    {
      id: "foundations-5",
      title: "Revisions, refunds and disputes",
      minutes: 5,
      summary: "What happens when a session does not land cleanly.",
      blocks: [
        {
          type: "p",
          text: "A revision is the client saying an acceptance criterion was not met. It is not an insult and it is not automatically your fault, but it costs the platform and it costs you, since a zero-revision session pays +2%.",
        },
        {
          type: "list",
          items: [
            "Revisions inside the original acceptance criteria are yours to complete at no extra charge.",
            "Requests outside the criteria are a new summon. Say this plainly and point at the scope in the accepted task order.",
            "A refunded session reverses the earning and is logged in your ledger. The reversal is visible, so the ledger always reconciles.",
            "Disputes are resolved against the task order, your master agreement and the audit log. Everything you did in-session is already recorded, which is normally what protects you.",
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: "f-q1",
      prompt: "When are the client's credits held?",
      options: [
        "When the client submits the request",
        "The moment you accept the job",
        "When you mark the work complete",
        "After the client approves",
      ],
      answer: 1,
      explanation: "Escrow is taken at accept time, so you never perform unpaid work.",
    },
    {
      id: "f-q2",
      prompt: "What is the expected time to first response after accepting?",
      options: ["Within 1 hour", "Within 30 minutes", "Within 5 minutes", "Before the session ends"],
      answer: 2,
      explanation: "Five minutes. It is also worth +2% on your take-home for that session.",
    },
    {
      id: "f-q3",
      prompt: "A client asks for a feature that is clearly outside the signed acceptance criteria. What do you do?",
      options: [
        "Build it anyway to keep them happy",
        "Ignore the request",
        "Explain that it is outside scope and needs a new summon",
        "Mark the job complete and leave",
      ],
      answer: 2,
      explanation: "The accepted task order fixes scope. Material additions are a new summon at a new price.",
    },
    {
      id: "f-q4",
      prompt: "You find a serious problem outside the scope of the brief. The correct action is to:",
      options: [
        "Fix it silently",
        "Report it as a recommendation in your completion summary",
        "Refuse the job",
        "Raise a dispute",
      ],
      answer: 1,
      explanation: "Report, do not silently expand scope. The client decides whether to summon again for it.",
    },
    {
      id: "f-q5",
      prompt: "A revision request inside the original acceptance criteria means:",
      options: [
        "You charge the client again",
        "You complete it at no extra charge",
        "The session is automatically refunded",
        "The job is reassigned",
      ],
      answer: 1,
      explanation: "In-scope revisions are yours to finish. Out-of-scope requests are a new summon.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Track 2, The Trust Layer                                           */
/* ------------------------------------------------------------------ */

const trustLayer: Track = {
  id: "trust",
  title: "The Trust Layer",
  subtitle: "Master agreement, task orders and the hash-chained record",
  summary:
    "You sign the heavy legal terms once. Every job after that is a short task order. This track covers what you signed, what each task order adds, where your records live, and how the audit chain protects both sides.",
  jobTypes: ["verify", "tiny_fix", "bug", "feature", "sprint", "architecture", "appstore", "security"],
  onboarding: true,
  lessons: [
    {
      id: "trust-1",
      title: "Sign once: the Master Agreement",
      minutes: 6,
      summary: "One agreement per person, not per job.",
      blocks: [
        {
          type: "p",
          text: "The first time you accept work on Summon you sign the SUMMON Developer Master Agreement. It carries the heavy terms: confidentiality, ownership of what you build, warranties, liability, your status as an independent contractor, non-circumvention, the platform's role, and governing law.",
        },
        {
          type: "p",
          text: "You sign it once. After that every job you accept is a short task order that runs under those same terms, so you are never asked to read a full contract again unless the master agreement itself changes version.",
        },
        {
          type: "list",
          items: [
            "The signing screen shows each clause separately and tracks that you opened and scrolled it.",
            "You sign by typing your full legal name, which must match the name on your profile.",
            "The exact text you saw is hashed and stored with your signature, timestamp and device details.",
            "If a new version is published you sign that version once, and existing jobs keep the version they were signed under.",
          ],
        },
        {
          type: "callout",
          title: "Why it works this way",
          text: "The heavy terms live at the person level, so the job level only records what the job actually is. Same protection, far less friction on every job you take.",
        },

      ],
    },
    {
      id: "trust-2",
      title: "Accept per job: the task order",
      minutes: 6,
      summary: "A short, job-specific record that inherits your master terms.",
      blocks: [
        {
          type: "p",
          text: "A task order is deliberately small. It records the scope, the acceptance criteria, the fee in tokens, and any custom terms the client added for that one job. One line at the top names the master agreement version it inherits from.",
        },
        {
          type: "p",
          text: "Because the confidentiality and IP terms already apply through your master agreement, accepting is one tap once you are covered. You still see the full scope and fee before you commit, and your acceptance is written to the audit log.",
        },
        {
          type: "ordered",
          items: [
            "Read the brief and the acceptance criteria in the full job view.",
            "Check the estimated payout rail: take-home in tokens, the dollar equivalent, platform fee and effective rate.",
            "Accept the task order. If custom terms are attached, they control for that job only.",
            "Escrow holds the client's tokens at that moment, before you start.",
          ],
        },
        {
          type: "callout",
          title: "Custom terms override",
          text: "If a task order carries custom terms, they apply for that job only and take priority over the master agreement where they conflict. Read those every time, they are short by design.",
        },
      ],
    },
    {
      id: "trust-3",
      title: "NDA and IP assignment in plain language",
      minutes: 7,
      summary: "What you are giving up, and what you are keeping.",
      blocks: [
        { type: "h", text: "Confidentiality" },
        {
          type: "p",
          text: "Anything you see in a client's session, code, data, credentials, business plans, unlaunched products, is confidential. You do not share it, screenshot it publicly, feed it to a third-party tool the client has not approved, or reuse it for another client. This lives in the master agreement, so it is in force before you open your first job.",
        },
        { type: "h", text: "What you assign" },
        {
          type: "p",
          text: "You assign the deliverable: the specific code and artefacts you produced for that session. Assignment takes effect on payment, and the task order is what identifies which deliverable is covered.",
        },
        { type: "h", text: "What you keep" },
        {
          type: "p",
          text: "You keep your general skills, knowledge and experience, and any pre-existing tools or libraries you brought with you. If you use your own prior work in a deliverable, you grant a licence to use it, you do not hand over ownership of the tool itself.",
        },
        {
          type: "callout",
          title: "Client secrets",
          text: "Never copy production credentials out of a session. If a client pastes a live key in chat, tell them to rotate it. That advice alone has saved sessions from becoming incidents.",
        },
      ],
    },
    {
      id: "trust-4",
      title: "The hash-chained audit log",
      minutes: 6,
      summary: "How every session event becomes tamper-evident.",
      blocks: [
        {
          type: "p",
          text: "Each meaningful event in a session, request created, master agreement signed, task order accepted, work marked complete, approval, is written to an append-only log. Every entry stores the hash of the entry before it, so the entries form a chain.",
        },
        { type: "code", text: "event_hash = SHA-256( prev_hash + seq + event_type + payload )" },
        {
          type: "p",
          text: "Change any historical entry and its hash changes, which breaks every hash after it. That is what 'tamper-evident' means: you cannot prove nothing was altered by trusting the database, but you can prove it by recomputing the chain.",
        },
        {
          type: "list",
            items: [
            "The log is append-only at the database level, updates and deletes are rejected by a trigger.",
            "Task order acceptances record the master agreement version and clause versions in force at that moment.",
            "Payloads record what happened, not the client's source code.",
            "You cannot edit your own history, and neither can the platform.",
          ],
        },
      ],
    },
    {
      id: "trust-5",
      title: "Verification receipts",
      minutes: 5,
      summary: "The public artefact a client can show a third party.",
      blocks: [
        {
          type: "p",
          text: "At the end of a session the chain is sealed into a verification receipt: a root hash, the terms hash, the event count, and the first and last event times. It gets a public identifier and lives at a public verify URL.",
        },
        {
          type: "p",
          text: "Anyone the client shares it with can confirm the record is intact without seeing the work, the code, or the conversation. That separation, provable process, private content, is the whole point of the trust layer.",
        },
        {
          type: "callout",
          title: "Why you should care",
          text: "The receipt is portable proof that you delivered under signed terms. It is the closest thing on the platform to a verifiable reference.",
        },
      ],
    },
    {
      id: "trust-6",
      title: "Where your records live",
      minutes: 4,
      summary: "Finding your master agreement, task orders and receipts.",
      blocks: [
        {
          type: "p",
          text: "Everything you have signed is collected in one place: Settings, then Legal and Records. You do not have to dig through old sessions to find a contract.",
        },
        {
          type: "list",
          items: [
            "Master Agreements: your signed Developer agreement, its version and signing date, viewable and downloadable in full.",
            "Task Orders: every job you are party to, with role, scope, fee in tokens and the dollar equivalent, downloadable as signed text.",
            "Security Reviews: any SSS certificates and reviews tied to your account.",
            "Verification: a link to the public record verifier for any receipt.",
          ],
        },
        {
          type: "callout",
          title: "Before a dispute, not during",
          text: "Download the task order at the end of any job that felt unclear. Records are always available, but having your own copy makes the conversation faster.",
        },
      ],
    },
  ],
  quiz: [
    {
      id: "t-q1",
      prompt: "How often do you sign the Developer Master Agreement?",
      options: [
        "Once per job",
        "Once per person, until a new version is published",
        "Once per client",
        "Every 30 days",
      ],
      answer: 1,
      explanation: "The heavy terms are signed once at the person level. New versions are re-signed once.",
    },
    {
      id: "t-q2",
      prompt: "What does a task order record?",
      options: [
        "The full NDA and IP assignment text",
        "Scope, acceptance criteria, fee and any custom terms for that job",
        "Nothing binding, it is informational",
        "Your tax details",
      ],
      answer: 1,
      explanation:
        "The task order is job-specific and inherits confidentiality, IP and liability from your master agreement.",
    },
    {
      id: "t-q3",
      prompt: "A task order carries custom terms that conflict with your master agreement. Which applies?",
      options: [
        "The master agreement always wins",
        "Neither, the job is void",
        "The custom terms, for that job only",
        "Whichever was signed most recently, for all jobs",
      ],
      answer: 2,
      explanation: "Custom terms control for that single job and do not change your master agreement.",
    },
    {
      id: "t-q4",
      prompt: "Under the IP assignment, what do you keep?",
      options: [
        "Ownership of the deliverable",
        "The client's confidential data",
        "Your general skills, knowledge and pre-existing tools",
        "Nothing",
      ],
      answer: 2,
      explanation: "You assign the deliverable, not your general expertise or pre-existing tooling.",
    },
    {
      id: "t-q5",
      prompt: "Why does each audit event store the previous event's hash?",
      options: [
        "To compress the log",
        "So altering any past entry breaks every hash after it",
        "To speed up queries",
        "To encrypt the payload",
      ],
      answer: 1,
      explanation: "Chaining makes the history tamper-evident.",
    },
    {
      id: "t-q6",
      prompt: "A client pastes a live production API key into session chat. You should:",
      options: [
        "Save it for later use",
        "Use it and say nothing",
        "Tell them to rotate it and avoid copying it out of the session",
        "Post it in the task order",
      ],
      answer: 2,
      explanation: "Advise rotation immediately. Never copy live credentials out of a session.",
    },
    {
      id: "t-q7",
      prompt: "Where do you find your signed agreements and past task orders?",
      options: [
        "Only by emailing support",
        "Settings, then Legal and Records",
        "They are deleted after each session",
        "In the public verifier",
      ],
      answer: 1,
      explanation: "Legal and Records collects master agreements, task orders, reviews and verification links.",
    },
    {
      id: "t-q8",
      prompt: "What does a public verification receipt reveal?",
      options: [
        "The client's source code",
        "The full session chat",
        "That the record is intact, hashes, counts and timestamps, not content",
        "Your personal details",
      ],
      answer: 2,
      explanation: "Provable process, private content.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Track 3, Session Craft                                             */
/* ------------------------------------------------------------------ */

const sessionCraft: Track = {
  id: "session-craft",
  title: "Session Craft",
  subtitle: "Reading briefs, scoping, and handing off work clients trust",
  summary:
    "The practical mechanics of running a session: how to read a brief, the one clarifying question worth asking, working in someone else's codebase, and writing a summary that gets approved on first read.",
  jobTypes: ["verify", "tiny_fix", "bug", "feature", "sprint", "architecture", "appstore", "security"],
  lessons: [
    {
      id: "craft-1",
      title: "Reading a brief properly",
      minutes: 6,
      summary: "The brief is a hypothesis, not a specification.",
      blocks: [
        {
          type: "p",
          text: "Briefs are produced by an AI intake pass over the client's description and project context. They are usually accurate about the symptom and often wrong about the cause. Treat the goal and acceptance criteria as binding, and the suggested steps as a starting hypothesis you are free to discard.",
        },
        { type: "h", text: "A three-minute read" },
        {
          type: "ordered",
          items: [
            "Read the acceptance criteria first. That is what you are being paid to satisfy.",
            "Read the goal to understand why those criteria matter.",
            "Skim the suggested steps for context clues about the stack.",
            "Check the tech stack tags against what you actually know.",
            "Decide, before accepting, whether the estimate is realistic for you.",
          ],
        },
        {
          type: "callout",
          title: "Decline well",
          text: "Declining a job you cannot do well costs you nothing. Accepting one and delivering badly costs you your rating, your multiplier, and the client.",
        },
      ],
    },
    {
      id: "craft-2",
      title: "The one clarifying question",
      minutes: 5,
      summary: "Ask the question whose answer changes what you build.",
      blocks: [
        {
          type: "p",
          text: "Junior developers ask five questions and wait. Strong developers ask the single question whose answer changes their approach, state their assumption on everything else, and start work.",
        },
        {
          type: "code",
          text: `Bad:  "What framework? What database? What should the error look like?
       Do you want tests? Should I refactor?"

Good: "Do these orders need to stay visible to the admin account after a
       user deletes them? That changes whether I soft-delete or hard-delete.
       Assuming yes unless you say otherwise, starting now."`,
        },
        {
          type: "list",
          items: [
            "State your assumptions explicitly so silence becomes agreement.",
            "Never block on a question you can answer by reading the code.",
            "Put the answer in the session chat so it lands in the record.",
          ],
        },
      ],
    },
    {
      id: "craft-3",
      title: "Working in someone else's codebase",
      minutes: 6,
      summary: "Minimum viable diff, maximum legibility.",
      blocks: [
        {
          type: "p",
          text: "AI-generated codebases have their own texture: repeated patterns, generous components, occasional dead code. You are not there to impose your preferences. You are there to make one thing work without making the next session harder.",
        },
        {
          type: "list",
          items: [
            "Match the surrounding conventions even where you would do it differently.",
            "Prefer the smallest change that fully solves the problem.",
            "Do not reformat files you did not need to touch, it hides your real diff.",
            "Do not introduce a new dependency for something the project already does.",
            "Leave the app running. Verify before you claim.",
          ],
        },
      ],
    },
    {
      id: "craft-4",
      title: "The completion summary",
      minutes: 6,
      summary: "The artefact that gets you approved and rehired.",
      blocks: [
        {
          type: "p",
          text: "Your summary is often the only part of your work the client reads carefully. A vague summary invites a revision request even when the work is perfect.",
        },
        { type: "h", text: "The four-part structure" },
        {
          type: "ordered",
          items: [
            "What was wrong, in the client's language.",
            "What you changed, file by file, one line each.",
            "How to verify it yourself, as concrete steps.",
            "What you noticed but did not touch, as recommendations.",
          ],
        },
        {
          type: "callout",
          title: "Repeat business",
          text: "Section four is where repeat sessions come from. Name the next problem clearly and let the client decide to summon you again.",
        },
      ],
    },
    {
      id: "craft-5",
      title: "Handling a session that goes wrong",
      minutes: 5,
      summary: "Early honesty beats a late surprise every time.",
      blocks: [
        {
          type: "list",
          items: [
            "The problem is bigger than the brief: say so within the first 20 minutes, with what you now believe the real scope is.",
            "You are stuck: say what you have ruled out. Clients tolerate difficulty; they do not tolerate silence.",
            "You cannot finish: hand back early. A returned job costs far less than an abandoned one.",
            "The client is unresponsive: keep working the criteria, document your progress, and let auto-approval do its job.",
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: "c-q1",
      prompt: "Which part of the brief is binding?",
      options: ["The suggested steps", "The acceptance criteria", "The tech stack tags", "The time estimate"],
      answer: 1,
      explanation: "Criteria define done. Suggested steps are a hypothesis you may discard.",
    },
    {
      id: "c-q2",
      prompt: "The best clarifying-question habit is to:",
      options: [
        "Ask everything up front and wait",
        "Never ask anything",
        "Ask the one question that changes your approach, state assumptions, and start",
        "Ask the client to rewrite the brief",
      ],
      answer: 2,
      explanation: "One decisive question, explicit assumptions, immediate momentum.",
    },
    {
      id: "c-q3",
      prompt: "You disagree with the codebase's conventions. You should:",
      options: [
        "Refactor the project to your preferred style",
        "Match the surrounding conventions and keep the diff minimal",
        "Reformat every file you open",
        "Add a new framework",
      ],
      answer: 1,
      explanation: "Minimum viable diff. Wholesale reformatting hides your real change.",
    },
    {
      id: "c-q4",
      prompt: "Which section of a completion summary most drives repeat business?",
      options: [
        "What was wrong",
        "The file-by-file changes",
        "The verification steps",
        "What you noticed but did not touch",
      ],
      answer: 3,
      explanation: "Naming the next problem is how the client decides to summon you again.",
    },
    {
      id: "c-q5",
      prompt: "You realise 20 minutes in that the job is far larger than the brief. You should:",
      options: [
        "Say nothing and do your best",
        "Raise it immediately with your revised view of scope",
        "Mark it complete early",
        "Wait until the deadline",
      ],
      answer: 1,
      explanation: "Early honesty. Late surprises are what turn into disputes.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Track 4, SSS v1 Deep Dive (generated from the standard)            */
/* ------------------------------------------------------------------ */

const SSS_INTRO: Lesson = {
  id: "sss-intro",
  title: `Why ${STANDARD_VERSION} exists`,
  minutes: 6,
  summary: "What a human review gives a client that a scanner cannot.",
  blocks: [
    {
      type: "p",
      text: `Automated scanners are good at pattern matching and blind to intent. They can tell you a table has row-level security enabled. They cannot tell you the policy lets any signed-in user read every other user's invoices, because that requires knowing what the app is for.`,
    },
    {
      type: "p",
      text: `${STANDARD_VERSION} is a fixed list of ${TOTAL_CONTROLS} controls across ${SECURITY_DOMAINS.length} domains. Every reviewer runs the same list, records a result and evidence for each control, and raises findings privately to the client. Because the list is fixed and public, two reviews of two different apps are comparable, and a client can see exactly what was and was not examined.`,
    },
    { type: "h", text: "Rules of the review" },
    {
      type: "list",
      items: [
        "Record a result for every control: pass, fail, not applicable, or needs owner input.",
        "'Not applicable' requires a reason. It is not a way to skip work.",
        "Evidence is required for every fail. A finding without reproduction is an opinion.",
        "Findings are private to the client. The public certificate names counts and coverage, never details.",
        "Never exploit beyond what is needed to demonstrate the issue, and never touch third-party systems.",
      ],
    },
    {
      type: "callout",
      title: "Your reputation is on it",
      text: "Certificates carry your name and tier. A certificate that misses an obvious authorization hole is the single fastest way to lose standing on the platform.",
    },
  ],
};

const SSS_DOMAIN_LESSONS: Lesson[] = SECURITY_DOMAINS.map((domain) => ({
  id: `sss-${domain.id.toLowerCase()}`,
  title: `${domain.id}, ${domain.title}`,
  minutes: 8,
  summary: domain.summary,
  blocks: [
    { type: "p", text: domain.summary },
    {
      type: "p",
      text: `This domain contributes ${domain.controls.length} control${domain.controls.length === 1 ? "" : "s"} to ${STANDARD_VERSION}. Work them in order and record a result for each one, including the ones you decide do not apply.`,
    },
    ...domain.controls.flatMap((control): LessonBlock[] => [
      { type: "h", text: `${control.id}, ${control.title}` },
      { type: "p", text: control.meaning },
      { type: "callout", title: "How to test", text: control.howToTest },
    ]),
    {
      type: "callout",
      title: "Writing the finding",
      text: "For any fail in this domain, your finding needs four parts: impact in the client's language, exact reproduction steps, the severity you assigned, and a specific recommendation the builder can act on today.",
    },
  ],
}));

const SSS_FINDINGS: Lesson = {
  id: "sss-findings",
  title: "Severity and writing findings",
  minutes: 7,
  summary: "How to grade an issue and describe it so it gets fixed.",
  blocks: [
    { type: "h", text: "Severity" },
    {
      type: "list",
      items: [
        "Critical, unauthenticated access to other users' data, money movement, or full account takeover. Fix before anything else ships.",
        "High, authenticated but unauthorised access, secret exposure, or a bypass of a core business rule.",
        "Medium, a real weakness that needs a precondition, or a missing control that widens the blast radius of another issue.",
        "Low, hardening gaps with limited practical impact.",
        "Informational, observations, hygiene, and things to watch as the app grows.",
      ],
    },
    { type: "h", text: "The four required parts" },
    {
      type: "ordered",
      items: [
        "Impact, what an attacker gets, in the builder's language. No jargon.",
        "Reproduction, numbered, deterministic steps someone else can repeat.",
        "Recommendation, specific and actionable, naming the mechanism to use.",
        "Severity, assigned honestly. Inflating severity destroys trust in the whole standard.",
      ],
    },
    {
      type: "code",
      text: `Impact: Any signed-in user can read every other user's orders,
        including names, addresses and totals.
Repro:  1. Sign in as user A. 2. Call the orders endpoint with no filter.
        3. Observe rows belonging to user B in the response.
Fix:    Add a row-level policy scoping orders to the owning user id, and
        grant only the roles the policy allows.
Severity: High`,
    },
  ],
};

const securityTrack: Track = {
  id: "sss",
  title: `${STANDARD_VERSION} Deep Dive`,
  subtitle: `All ${TOTAL_CONTROLS} controls, domain by domain`,
  summary: `The full SUMMON Security Standard: what each control means, how to test it, how to grade severity and how to write a finding a builder can act on.`,
  jobTypes: ["security"],
  requiresPractice: true,
  lessons: [SSS_INTRO, ...SSS_DOMAIN_LESSONS, SSS_FINDINGS],
  quiz: [
    {
      id: "s-q1",
      prompt: `How many controls are in ${STANDARD_VERSION}?`,
      options: [`${TOTAL_CONTROLS}`, "10", "100", "It varies per reviewer"],
      answer: 0,
      explanation: `The standard is fixed at ${TOTAL_CONTROLS} controls so reviews are comparable.`,
    },
    {
      id: "s-q2",
      prompt: "Marking a control 'not applicable' requires:",
      options: ["Nothing", "A recorded reason", "Client approval", "A second reviewer"],
      answer: 1,
      explanation: "Not applicable is a judgement you must justify, not a way to skip work.",
    },
    {
      id: "s-q3",
      prompt: "What does the public certificate contain?",
      options: [
        "Full vulnerability details",
        "Coverage, counts, domains and the reviewer, never finding details",
        "The client's source code",
        "Nothing verifiable",
      ],
      answer: 1,
      explanation: "Findings stay private to the client. The certificate proves scope and coverage.",
    },
    {
      id: "s-q4",
      prompt: "An unauthenticated visitor can read every user's private messages. Severity is:",
      options: ["Informational", "Low", "Medium", "Critical"],
      answer: 3,
      explanation: "Unauthenticated access to other users' data is critical.",
    },
    {
      id: "s-q5",
      prompt: "A finding without reproduction steps is:",
      options: ["Acceptable if you are confident", "An opinion, not a finding", "Automatically critical", "Fine for low severity"],
      answer: 1,
      explanation: "Evidence is required. Reproduction is what makes a finding actionable and defensible.",
    },
    {
      id: "s-q6",
      prompt: "During testing you find a working exploit. You should:",
      options: [
        "Extract as much data as possible to prove impact",
        "Demonstrate the minimum needed and stop",
        "Test the client's third-party providers too",
        "Publish it",
      ],
      answer: 1,
      explanation: "Minimum demonstration, no third-party systems, nothing published.",
    },
    {
      id: "s-q7",
      prompt: "Why is a human review superior to a scanner for authorization bugs?",
      options: [
        "Humans are faster",
        "Scanners cannot run in production",
        "Judging who should see what requires knowing the app's intent",
        "Scanners do not check databases",
      ],
      answer: 2,
      explanation: "Authorization is about intent, which pattern matching cannot infer.",
    },
    {
      id: "s-q8",
      prompt: "Inflating the severity of a finding:",
      options: [
        "Helps the client prioritise",
        "Increases your payout",
        "Destroys trust in the standard",
        "Is required for critical domains",
      ],
      answer: 2,
      explanation: "The standard is only worth something if severities mean the same thing across reviewers.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Track 5, Evidence and Certificates                                 */
/* ------------------------------------------------------------------ */

const evidenceTrack: Track = {
  id: "evidence",
  title: "Evidence & Certificates",
  subtitle: "Recording results and issuing a certificate that holds up",
  summary:
    "What counts as evidence, how the reviewer workspace records control results, and how a certificate is issued, superseded and revoked.",
  jobTypes: ["security"],
  lessons: [
    {
      id: "evidence-1",
      title: "What counts as evidence",
      minutes: 6,
      summary: "Enough for another reviewer to reach the same conclusion.",
      blocks: [
        {
          type: "p",
          text: "The test for evidence is simple: could a second reviewer, given only what you recorded, reach the same conclusion without redoing your work? If not, it is not evidence yet.",
        },
        {
          type: "list",
          items: [
            "For a pass: what you tried and what the system did. 'Requested /admin signed out, 401 from the server' is evidence. 'Looks fine' is not.",
            "For a fail: deterministic reproduction steps plus the observed result.",
            "For not applicable: the reason the control cannot apply to this app.",
            "For needs owner input: the exact question the builder has to answer.",
          ],
        },
        {
          type: "callout",
          title: "Redact",
          text: "Never paste live secrets, tokens or real customer data into evidence. Describe them; do not reproduce them.",
        },
      ],
    },
    {
      id: "evidence-2",
      title: "The reviewer workspace",
      minutes: 5,
      summary: "How results, findings and coverage come together.",
      blocks: [
        {
          type: "ordered",
          items: [
            "Confirm scope with the client before starting, what is in, what is explicitly out.",
            "Walk the domains in order, recording a result and evidence for each control.",
            "Raise findings as you go rather than at the end, so the builder can start fixing.",
            "Review your coverage percentage. Unexamined controls are named on the certificate.",
            "Complete the review, which seals the results and issues the certificate.",
          ],
        },
      ],
    },
    {
      id: "evidence-3",
      title: "Certificates, validity and revocation",
      minutes: 6,
      summary: "A certificate is a statement about a moment, not a guarantee forever.",
      blocks: [
        {
          type: "p",
          text: "A certificate records the standard version, the app, the reviewer, the coverage, the counts by severity, what was out of scope, and a root hash tying it to the sealed record. It carries a validity window because software changes.",
        },
        {
          type: "list",
          items: [
            "A later review supersedes the earlier certificate and links back to it, forming a history.",
            "A certificate can be revoked if it was issued in error or the review is found unsound.",
            "It never claims the app is secure. It claims a named human examined a named list on a named date.",
          ],
        },
        {
          type: "callout",
          title: "Never overstate",
          text: "If a client asks you to describe the certificate as a guarantee of security, decline. The honest framing is what makes it credible.",
        },
      ],
    },
  ],
  quiz: [
    {
      id: "e-q1",
      prompt: "The test for whether something counts as evidence is:",
      options: [
        "It is at least one sentence",
        "Another reviewer could reach the same conclusion from it",
        "It includes a screenshot",
        "The client accepts it",
      ],
      answer: 1,
      explanation: "Reproducibility by a second reviewer is the bar.",
    },
    {
      id: "e-q2",
      prompt: "Live customer data in your evidence should be:",
      options: ["Included for realism", "Described but never reproduced", "Uploaded separately", "Sent by email"],
      answer: 1,
      explanation: "Describe, never reproduce. Evidence must not become a second breach.",
    },
    {
      id: "e-q3",
      prompt: "What does a certificate claim?",
      options: [
        "The app is secure",
        "The app is bug-free",
        "A named human examined a named control list on a named date",
        "The app is compliant with all regulations",
      ],
      answer: 2,
      explanation: "It is a statement about a review, not a guarantee about software.",
    },
    {
      id: "e-q4",
      prompt: "When a later review is completed, the earlier certificate is:",
      options: ["Deleted", "Superseded and linked", "Unchanged and equally current", "Revoked automatically"],
      answer: 1,
      explanation: "Supersede and link, so the history stays readable.",
    },
    {
      id: "e-q5",
      prompt: "Unexamined controls are:",
      options: ["Hidden", "Counted as passes", "Named on the certificate as out of coverage", "Ignored"],
      answer: 2,
      explanation: "Coverage is stated honestly, including what was not examined.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Track 6, Job Type Playbooks                                        */
/* ------------------------------------------------------------------ */

const playbookLessons: Lesson[] = [
  {
    id: "play-bug",
    title: `${JOB_TYPE_LABELS.bug}, ${JOB_PRICES.bug} cr`,
    minutes: 5,
    summary: "Fast, surgical, verified.",
    blocks: [
      {
        type: "p",
        text: "Bug fixes are the highest-volume job on the platform and the most sensitive to speed. The client is usually blocked right now.",
      },
      {
        type: "ordered",
        items: [
          "Reproduce before you theorise. An unreproduced bug is an unfixed bug.",
          "Find the smallest change that removes the cause, not the symptom.",
          "Check whether the same mistake exists on sibling paths, the same missing guard is rarely in one place.",
          "Verify the fix running, then verify the original reproduction now fails.",
          "Summarise in the client's language.",
        ],
      },
    ],
  },
  {
    id: "play-feature",
    title: `${JOB_TYPE_LABELS.feature}, ${JOB_PRICES.feature} cr`,
    minutes: 5,
    summary: "Ship the criteria, match the codebase.",
    blocks: [
      {
        type: "ordered",
        items: [
          "Turn the acceptance criteria into a checklist before writing anything.",
          "Look for an existing pattern in the project and follow it rather than inventing a new one.",
          "Handle the empty, loading and error states, clients notice these more than the happy path.",
          "Make it responsive. Most builders check on a phone first.",
          "Walk the checklist out loud in your summary.",
        ],
      },
    ],
  },
  {
    id: "play-architecture",
    title: `${JOB_TYPE_LABELS.architecture}, ${JOB_PRICES.architecture} cr`,
    minutes: 5,
    summary: "Decisions and a path, not a rewrite.",
    blocks: [
      {
        type: "p",
        text: "Architecture sessions are judgement work. The deliverable is usually a decision the client can act on plus the first concrete step, not a wholesale rebuild.",
      },
      {
        type: "list",
        items: [
          "Name the constraint that actually drives the decision, cost, scale, team size, or time.",
          "Give two options with honest trade-offs, then a recommendation.",
          "Implement the first step so the direction is real rather than theoretical.",
          "Write down what would make you change the recommendation later.",
        ],
      },
    ],
  },
  {
    id: "play-appstore",
    title: `${JOB_TYPE_LABELS.appstore}, ${JOB_PRICES.appstore} cr`,
    minutes: 5,
    summary: "Rejections are predictable, pre-empt them.",
    blocks: [
      {
        type: "list",
        items: [
          "Run the store readiness checks before touching build config.",
          "Privacy declarations and data-use disclosures cause more rejections than code does.",
          "Icons, splash assets and permission strings must be complete and honest.",
          "Confirm account deletion exists if the app has accounts, a standard rejection reason.",
          "Document the exact submission steps so the client can repeat them next release.",
        ],
      },
    ],
  },
  {
    id: "play-security",
    title: `${JOB_TYPE_LABELS.security}, ${JOB_PRICES.security} cr`,
    minutes: 5,
    summary: "Run the standard, every time, in order.",
    blocks: [
      {
        type: "p",
        text: `Security reviews are the only job type with a fixed methodology. Complete the ${STANDARD_VERSION} track and the practice review before taking one, both the ranking and the payout multiplier depend on it.`,
      },
      {
        type: "list",
        items: [
          "Agree scope in writing before you start.",
          "Record a result and evidence for every control.",
          "Raise findings privately and progressively.",
          "Issue the certificate only when coverage is accurate.",
        ],
      },
    ],
  },
];

const playbooks: Track = {
  id: "playbooks",
  title: "Job Type Playbooks",
  subtitle: "One short module per job type",
  summary: "How each job type is actually run: bug fixes, feature builds, architecture, app store deploys and security reviews.",
  jobTypes: ["verify", "tiny_fix", "bug", "feature", "sprint", "architecture", "appstore", "security"],
  lessons: playbookLessons,
  quiz: [
    {
      id: "p-q1",
      prompt: "The first step of a bug fix is:",
      options: ["Read the stack trace", "Reproduce the bug", "Refactor the module", "Ask the client for logs"],
      answer: 1,
      explanation: "An unreproduced bug is an unfixed bug.",
    },
    {
      id: "p-q2",
      prompt: "After fixing a missing guard on one route, you should:",
      options: [
        "Ship immediately",
        "Check sibling routes that share the same assumption",
        "Rewrite the router",
        "Add tests only",
      ],
      answer: 1,
      explanation: "Fix the category, not the instance.",
    },
    {
      id: "p-q3",
      prompt: "For a feature build, which states are most often forgotten?",
      options: ["The happy path", "Empty, loading and error states", "The database schema", "The colour palette"],
      answer: 1,
      explanation: "Clients notice missing empty and error states immediately.",
    },
    {
      id: "p-q4",
      prompt: "The deliverable of an architecture session is usually:",
      options: [
        "A full rewrite",
        "A decision with trade-offs plus the first concrete step",
        "A diagram only",
        "A list of libraries",
      ],
      answer: 1,
      explanation: "Judgement plus a real first step, not a rebuild.",
    },
    {
      id: "p-q5",
      prompt: "App store rejections are most often caused by:",
      options: ["Code quality", "Privacy declarations and missing disclosures", "Bundle size", "Framework choice"],
      answer: 1,
      explanation: "Metadata and privacy declarations, far more than code.",
    },
  ],
};

/* ------------------------------------------------------------------ */

export const TRACKS: Track[] = [foundations, trustLayer, sessionCraft, securityTrack, evidenceTrack, playbooks];

export function getTrack(trackId: string): Track | undefined {
  return TRACKS.find((t) => t.id === trackId);
}

export function getLesson(trackId: string, lessonId: string): Lesson | undefined {
  return getTrack(trackId)?.lessons.find((l) => l.id === lessonId);
}

export function trackMinutes(track: Track): number {
  return track.lessons.reduce((sum, l) => sum + l.minutes, 0);
}

/** Tracks whose completion unlocks the training bonus for a job type. */
export function requiredTracksForJobType(jobType: JobType): Track[] {
  if (jobType === "security") return [foundations, trustLayer, securityTrack, evidenceTrack];
  return [foundations, trustLayer, sessionCraft];
}

export const ONBOARDING_TRACKS = TRACKS.filter((t) => t.onboarding);
export const TOTAL_LESSONS = TRACKS.reduce((n, t) => n + t.lessons.length, 0);
