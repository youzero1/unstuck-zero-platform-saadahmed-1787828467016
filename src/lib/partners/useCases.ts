// One worked example per partner program. Written as a short story so a reader
// can see exactly what happens, in order, with real numbers and no jargon.

import type { PartnerSlug } from "./programs";

import universitiesImg from "@/assets/partners/universities.jpg";
import governmentImg from "@/assets/partners/government.jpg";
import acceleratorsImg from "@/assets/partners/accelerators.jpg";
import agenciesImg from "@/assets/partners/agencies.jpg";

export interface UseCaseBeat {
  /** Short clock or stage label, e.g. "Day 1" or "09:12". */
  when: string;
  title: string;
  text: string;
}

export interface UseCase {
  label: string;
  /** Who this story is about, one line. */
  who: string;
  /** The problem, in their words. */
  problem: string;
  image: string;
  imageAlt: string;
  beats: UseCaseBeat[];
  /** Three hard numbers at the end. */
  results: { value: string; label: string }[];
  quote: { text: string; by: string };
}

export const PARTNER_USE_CASES: Record<PartnerSlug, UseCase> = {
  universities: {
    label: "A worked example",
    who: "Maya, second year computer science, part of a 24 student cohort",
    problem:
      "She can build a working app with AI in a weekend. She has never shipped anything a stranger paid for, and her CV says nothing an employer can check.",
    image: universitiesImg,
    imageAlt: "Two students working through code together in a university lab",
    beats: [
      {
        when: "Week 1",
        title: "The cohort is set up",
        text: "The programme lead sends a list of 24 students and a 12 week window. Each student gets a cohort code and their work stays grouped under the university.",
      },
      {
        when: "Week 1",
        title: "Maya passes the same screen as everyone else",
        text: "A short skills check, then the Academy tracks on security, scope and how a session runs. No live work until both are done.",
      },
      {
        when: "Week 3",
        title: "Her first job appears",
        text: "A small business owner is stuck on a broken checkout. It is priced at a flat rate, matched to her skill level, and shows the payout before she accepts.",
      },
      {
        when: "Week 3",
        title: "She joins the live session",
        text: "Shared code, chat and preview with the client watching. She fixes it in 40 minutes and explains what was wrong in plain language.",
      },
      {
        when: "Week 3",
        title: "A senior reviews before delivery",
        text: "A reviewer checks the change, signs off, and the client approves. The client never carries the risk of a learner.",
      },
      {
        when: "Week 12",
        title: "She leaves with a record, not a claim",
        text: "19 sessions delivered, each with a signed task order and a public receipt an employer can open and verify in seconds.",
      },
    ],
    results: [
      { value: "19", label: "paid sessions delivered" },
      { value: "4.8", label: "average client rating" },
      { value: "100%", label: "sessions with a verifiable receipt" },
    ],
    quote: {
      text: "I stopped explaining what I could do and started sending a link.",
      by: "Maya, student developer",
    },
  },

  government: {
    label: "A worked example",
    who: "A county workforce program funding 60 participants and 200 local businesses",
    problem:
      "The program needs people in paid digital work and needs to prove where every dollar went, without three months of manual audit at the end.",
    image: governmentImg,
    imageAlt: "A small bakery owner working at a laptop behind the counter",
    beats: [
      {
        when: "Step 1",
        title: "The rules go in first",
        text: "Region, who qualifies, which job types are in scope, and a cap of $2,000 per business. Nothing can be spent outside those rules.",
      },
      {
        when: "Step 2",
        title: "Participants are checked and trained",
        text: "Identity checks, then the Academy tracks on confidentiality and standards. Each person signs one master agreement covering NDA and IP before any live work.",
      },
      {
        when: "Step 3",
        title: "A bakery asks for help",
        text: "The owner writes: our online orders stopped sending confirmation emails. That becomes a scoped brief with a flat published price. Funds are held before anyone starts.",
      },
      {
        when: "Step 4",
        title: "A participant takes the job",
        text: "One tap accepts a short task order: scope, what counts as done, the fee, the deadline. It inherits the master terms already signed.",
      },
      {
        when: "Step 5",
        title: "The work is logged as it happens",
        text: "Every event writes to an append-only chain. The record stores what happened, never the business's source code.",
      },
      {
        when: "Step 6",
        title: "The report writes itself",
        text: "Participants engaged, businesses served, spend drawn down, and one verifiable receipt per engagement. Export it and the audit is done.",
      },
    ],
    results: [
      { value: "$0", label: "custom software procured" },
      { value: "1:1", label: "dollar spent to signed task order" },
      { value: "Weeks", label: "to go live, not quarters" },
    ],
    quote: {
      text: "Every line in the report opens to a receipt anyone can check.",
      by: "Program delivery lead",
    },
  },

  accelerators: {
    label: "A worked example",
    who: "Ravi, solo founder in a 14 company cohort, six weeks from demo day",
    problem:
      "The product demos beautifully. Sign in breaks on mobile, payments do not reconcile, and hiring an engineer takes longer than he has.",
    image: acceleratorsImg,
    imageAlt: "A founder working alone late at night in a co-working space",
    beats: [
      {
        when: "Day 0",
        title: "The cohort gets one account",
        text: "All 14 companies sit under the accelerator, each with its own budget cap. Nobody negotiates a contract on their own.",
      },
      {
        when: "Day 8, 21:40",
        title: "Ravi is blocked",
        text: "He types the problem in plain language. An intake pass asks two questions and turns it into a scoped brief with acceptance criteria and a flat price.",
      },
      {
        when: "Day 8, 21:52",
        title: "A vetted developer drops in",
        text: "Live session with shared code, chat and preview. Ravi watches the fix happen and asks questions while it is being done.",
      },
      {
        when: "Day 8, 23:10",
        title: "Done and approved",
        text: "Sign in works on mobile, payments reconcile. He approves, the payout releases, and the session leaves a work record behind.",
      },
      {
        when: "Day 30",
        title: "Diligence gets easy",
        text: "When an investor asks who built what, the answer is a list of task orders and receipts instead of a shrug.",
      },
    ],
    results: [
      { value: "90 min", label: "blocked to shipped" },
      { value: "0", label: "hires needed before demo day" },
      { value: "14", label: "companies on one account" },
    ],
    quote: {
      text: "I did not need a team. I needed one person for ninety minutes.",
      by: "Ravi, founder",
    },
  },

  agencies: {
    label: "A worked example",
    who: "A six person studio running 11 client sites",
    problem:
      "Small urgent requests arrive constantly. They are too small to staff and too risky to ignore, and they eat the week that was sold to a bigger project.",
    image: agenciesImg,
    imageAlt: "A small agency team reviewing a client website on a monitor",
    beats: [
      {
        when: "Setup",
        title: "The studio account is created",
        text: "Client work sits in separate spaces with separate budgets, so nothing gets mixed up at invoice time.",
      },
      {
        when: "Tuesday, 10:04",
        title: "A client emails in a panic",
        text: "Their booking form stopped submitting. The account manager posts it as a summon in under a minute, with a flat price attached.",
      },
      {
        when: "Tuesday, 10:19",
        title: "Overflow capacity picks it up",
        text: "A vetted developer takes the job under terms already signed. The studio's own team stays on the project they sold.",
      },
      {
        when: "Tuesday, 11:02",
        title: "Fixed, with a paper trail",
        text: "The studio reviews and approves. The task order, the timeline and the receipt are all attached to that client's space.",
      },
      {
        when: "Month end",
        title: "Rebilling is simple",
        text: "Costs are per client and per job at a published rate, so the studio can pass them on with a markup and no guesswork.",
      },
    ],
    results: [
      { value: "<1 hr", label: "typical turnaround on small fixes" },
      { value: "11", label: "client spaces kept separate" },
      { value: "Fixed", label: "price per job, no hourly surprises" },
    ],
    quote: {
      text: "We stopped saying no to small jobs and started billing them.",
      by: "Studio director",
    },
  },
};
