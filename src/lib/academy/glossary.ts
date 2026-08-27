// Plain-English definitions for the jargon that shows up in lessons.
// Keys are matched case-insensitively on whole words inside lesson text.

export interface GlossaryEntry {
  term: string;
  aliases?: string[];
  definition: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  { term: "vibe coding", definition: "Building software by describing what you want in normal words and letting the AI write the code." },
  { term: "React", definition: "The tool most modern websites are built with. It turns code into the screens people click on. You do not need to write it yourself." },
  { term: "TypeScript", aliases: ["JavaScript"], definition: "The programming language your app is written in. TypeScript is JavaScript with extra safety checks." },
  { term: "HTML", definition: "The structure of a web page: headings, buttons, text boxes. The skeleton." },
  { term: "CSS", definition: "The styling of a web page: colors, spacing, fonts, layout. The paint job." },
  { term: "Tailwind", definition: "A shorthand way of writing styles directly on the element, instead of in a separate file." },
  { term: "component", aliases: ["components"], definition: "A reusable piece of a screen, like a button or a card. Pages are built by stacking components." },
  { term: "front end", aliases: ["frontend"], definition: "Everything the user sees and clicks in the browser." },
  { term: "back end", aliases: ["backend"], definition: "The part users never see: the database, the logins, the logic running on a server." },
  { term: "server", aliases: ["servers"], definition: "A computer somewhere else that runs part of your app and stores your data." },
  { term: "database", aliases: ["databases"], definition: "Where your app keeps information that has to stick around, like users, orders, or posts." },
  { term: "table", aliases: ["tables"], definition: "One kind of thing stored in the database, like a spreadsheet tab. Users in one table, orders in another." },
  { term: "schema", definition: "The shape of your data: which tables exist and what fields each one holds." },
  { term: "query", aliases: ["queries"], definition: "A request to the database, like 'give me all orders from this week'." },
  { term: "migration", aliases: ["migrations"], definition: "A recorded change to the database structure, so the change can be repeated safely." },
  { term: "API", aliases: ["APIs"], definition: "A way for two pieces of software to talk to each other. You ask for something, it sends something back." },
  { term: "endpoint", aliases: ["endpoints"], definition: "One specific address in an API that does one job, like 'create a user'." },
  { term: "webhook", aliases: ["webhooks"], definition: "A message another service sends your app automatically when something happens, like a payment going through." },
  { term: "JSON", definition: "A plain text format apps use to pass data around. Looks like a list of labels and values." },
  { term: "auth", aliases: ["authentication"], definition: "Checking who someone is. Logging in and staying logged in." },
  { term: "OAuth", definition: "Signing in with an account you already have, like Google or GitHub, instead of making a new password." },
  { term: "RLS", aliases: ["row level security"], definition: "Database rules that decide who can read or change each row, so users only see their own data." },
  { term: "environment variable", aliases: ["environment variables", "env var", "env vars"], definition: "A secret setting, like an API key, kept outside your code so it is not exposed." },
  { term: "API key", aliases: ["API keys"], definition: "A password for a service your app uses. Keep it secret." },
  { term: "deploy", aliases: ["deploying", "deployment"], definition: "Putting your app online so other people can use it." },
  { term: "publish", aliases: ["publishing"], definition: "Pushing your latest work to the live site people can visit." },
  { term: "production", definition: "The live version real people use, as opposed to the version you are testing." },
  { term: "staging", definition: "A private copy of the live app used for testing before real users see it." },
  { term: "build", definition: "The step that packages your code into something a browser can actually run." },
  { term: "repo", aliases: ["repository"], definition: "The folder that holds all of your project's code and its history." },
  { term: "Git", definition: "The system that tracks every change to your code so nothing is ever really lost." },
  { term: "commit", aliases: ["commits"], definition: "A saved snapshot of your code at one moment, with a note about what changed." },
  { term: "branch", aliases: ["branches"], definition: "A parallel copy of the code where you can try something without breaking the main version." },
  { term: "pull request", aliases: ["PR"], definition: "A request to merge your changes into the main code, usually reviewed by someone first." },
  { term: "merge conflict", aliases: ["merge conflicts"], definition: "What happens when two people change the same line and the system needs a human to pick." },
  { term: "bug", aliases: ["bugs"], definition: "Something in the app behaving differently than intended." },
  { term: "stack trace", definition: "The error report that shows where the code broke and what led up to it." },
  { term: "console", definition: "A hidden panel in your browser that shows errors and messages from the app." },
  { term: "log", aliases: ["logs", "logging"], definition: "Notes the app writes down while it runs, so you can see what happened after the fact." },
  { term: "cache", aliases: ["caching", "cached"], definition: "A saved copy of something so it loads faster next time. Stale caches cause 'why is it still showing the old thing'." },
  { term: "state", definition: "What the app is currently remembering while you use it, like which tab is open or what you typed." },
  { term: "prompt", aliases: ["prompts", "prompting"], definition: "What you type to the AI. The instruction it works from." },
  { term: "context", definition: "Everything the AI can currently see: your prompt, the files, the conversation so far." },
  { term: "token", aliases: ["tokens"], definition: "The chunks of text an AI reads and writes. Longer prompts use more tokens." },
  { term: "model", aliases: ["models"], definition: "The specific AI brain doing the work. Different models are better at different jobs." },
  { term: "hallucination", aliases: ["hallucinate", "hallucinates"], definition: "When the AI states something confidently that is simply not true." },
  { term: "scope", definition: "How much you are asking for. Small scope means one clear change." },
  { term: "spec", aliases: ["specification"], definition: "A short written description of what you want built, before anything gets built." },
  { term: "MVP", definition: "Minimum viable product. The smallest version worth showing to a real person." },
  { term: "refactor", aliases: ["refactoring"], definition: "Cleaning up code so it is easier to work with, without changing what it does." },
  { term: "dependency", aliases: ["dependencies"], definition: "Outside code your app relies on. Free work, but you inherit its problems too." },
  { term: "library", aliases: ["libraries", "package", "packages"], definition: "A bundle of ready-made code someone else wrote that you can drop into your app." },
  { term: "npm", definition: "The place most of that ready-made code lives, and the tool that installs it." },
  { term: "framework", aliases: ["frameworks"], definition: "A bigger set of rules and tools that gives your app its basic structure." },
  { term: "responsive", definition: "Built so the layout still works on phones, tablets, and desktops." },
  { term: "QA", definition: "Quality assurance. Deliberately clicking through everything to find what is broken." },
  { term: "edge case", aliases: ["edge cases"], definition: "The unusual situation nobody planned for, like an empty list or a very long name." },
  { term: "latency", definition: "How long something takes to respond. High latency feels slow." },
  { term: "SDK", definition: "A ready-made kit for talking to a specific service from your code." },
  { term: "CI", aliases: ["CI/CD"], definition: "Automation that checks and ships your code every time you change it." },
  { term: "summon", aliases: ["summoning"], definition: "Asking a vetted human developer to jump into your project and fix what the AI could not." },
];

interface Matcher {
  entry: GlossaryEntry;
  words: string[];
}

const MATCHERS: Matcher[] = GLOSSARY.map((entry) => ({
  entry,
  words: [entry.term, ...(entry.aliases ?? [])],
})).sort((a, b) => Math.max(...b.words.map((w) => w.length)) - Math.max(...a.words.map((w) => w.length)));

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ALL_TERMS = MATCHERS.flatMap((m) => m.words).sort((a, b) => b.length - a.length);

export const GLOSSARY_REGEX = new RegExp(`\\b(${ALL_TERMS.map(escape).join("|")})\\b`, "gi");

const LOOKUP = new Map<string, GlossaryEntry>();
for (const m of MATCHERS) {
  for (const w of m.words) {
    const key = w.toLowerCase();
    if (!LOOKUP.has(key)) LOOKUP.set(key, m.entry);
  }
}

export function lookupTerm(word: string): GlossaryEntry | undefined {
  return LOOKUP.get(word.toLowerCase());
}
