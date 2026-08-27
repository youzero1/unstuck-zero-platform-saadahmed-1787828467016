export const CULTURE_VALUES: { title: string; body: string }[] = [
  {
    title: "Work hard, play hard, actually mean it",
    body: "We ship fast during the week and we log off like adults. Friday demos turn into Friday dinner. Nobody gets points for pretending to be online at 11pm.",
  },
  {
    title: "Show the work",
    body: "Every fix on Summon leaves a record. We hold ourselves to the same bar. Say what you did, say what broke, say what you learned.",
  },
  {
    title: "Plain English only",
    body: "If you cannot explain it to a first time builder, you do not understand it yet. Jargon is a bug we fix on sight.",
  },
  {
    title: "The bench is the company",
    body: "A developer in Lagos, Lisbon or Lima is a colleague, not a vendor. Same standard, same pay per outcome, same respect.",
  },
  {
    title: "Bias to the live session",
    body: "We would rather jump in a call and solve it in twenty minutes than write a document about solving it next quarter.",
  },
  {
    title: "Small team, big ownership",
    body: "You will not wait for permission. You will be trusted with something that matters in your first week, and asked what you shipped in your second.",
  },
];

export const BENEFITS: { label: string; detail: string }[] = [
  { label: "Meaningful equity", detail: "Every full time role gets it. We explain the numbers in plain English before you sign." },
  { label: "Arlington HQ", detail: "Arlington office, standing desks, arcade cabinet, dog friendly, ten minutes from DC on the Metro." },
  { label: "Remote budget", detail: "$2,000 to set up your space, plus a co-working stipend if you want humans nearby." },
  { label: "Learning budget", detail: "$1,500 a year for courses, conferences and books, no approval theatre." },
  { label: "Team offsites", detail: "Twice a year, the whole team in one place. Past ones: Lisbon and Blue Ridge." },
  { label: "Paid parental leave", detail: "16 weeks for every new parent, no distinction between primary and secondary." },
  { label: "Play hard fund", detail: "A monthly team budget for the ridiculous: go-karts, escape rooms, karaoke, whatever wins the vote." },
];

export const UNSTUCK_FAMILY: { name: string; what: string }[] = [
  { name: "Unstuck Labs", what: "A full stack development house." },
  { name: "Unstuck Startup Studio", what: "In-house startups we seed, build alongside founders, then spin out into their own companies." },
  { name: "Unstuck Hyper Accelerator", what: "Accelerator programs built around a GSD mentality. Cohorts get hands-on build support, real deadlines and mentors.\u00a0" },
];

export type InterviewQuestion = { id: string; prompt: string; seconds: number };

export const DEFAULT_QUESTIONS: InterviewQuestion[] = [
  { id: "q1", prompt: "Who are you and why this role? Keep it human, not a resume readout.", seconds: 90 },
  { id: "q2", prompt: "Tell us about something you shipped that you are proud of. What was hard about it?", seconds: 120 },
  { id: "q3", prompt: "Explain something technical you know well as if we have never coded before.", seconds: 90 },
  { id: "q4", prompt: "A builder is stuck, frustrated and out of patience. Walk us through your first five minutes with them.", seconds: 90 },
];

export const QUESTIONS_BY_TEAM: Record<string, InterviewQuestion[]> = {
  "Customer support": [
    DEFAULT_QUESTIONS[0]!,
    { id: "s2", prompt: "Tell us about the angriest customer you ever turned around. What did you actually say?", seconds: 120 },
    { id: "s3", prompt: "Explain a refund policy you disagreed with, and how you handled it with a customer.", seconds: 90 },
    DEFAULT_QUESTIONS[3]!,
  ],
  "QA / QC": [
    DEFAULT_QUESTIONS[0]!,
    { id: "qa2", prompt: "Walk us through how you would break a brand new signup flow in ten minutes.", seconds: 120 },
    { id: "qa3", prompt: "Describe a bug that shipped on your watch. What did you change afterwards?", seconds: 90 },
    DEFAULT_QUESTIONS[2]!,
  ],
  "Growth & ops": [
    DEFAULT_QUESTIONS[0]!,
    { id: "g2", prompt: "Tell us about a channel or process you built from zero. What were the numbers?", seconds: 120 },
    { id: "g3", prompt: "Sell us Summon in sixty seconds, to someone who has never heard of it.", seconds: 60 },
    DEFAULT_QUESTIONS[3]!,
  ],
};

export function questionsForTeam(team: string): InterviewQuestion[] {
  return QUESTIONS_BY_TEAM[team] ?? DEFAULT_QUESTIONS;
}
