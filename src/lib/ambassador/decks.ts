/**
 * Real, presentable decks for ambassadors. Each deck is slide data we render
 * full screen and can print straight to PDF, plus speaker notes to read out loud.
 */

export type Slide = {
  kicker?: string;
  title: string;
  subtitle?: string;
  bullets?: string[];
  quote?: string;
  notes: string;
};

export type Deck = {
  key: string;
  title: string;
  audience: string;
  length: string;
  summary: string;
  slides: Slide[];
};

const CTA_NOTE =
  "End on your signup link and the date of the next event. Say both out loud, twice.";

export const DECKS: Record<string, Deck> = {
  "summon-intro-deck": {
    key: "summon-intro-deck",
    title: "SUMMON intro deck",
    audience: "Anyone. Clubs, meetups, classrooms, coworking nights.",
    length: "10 slides, about 10 minutes plus a demo",
    summary:
      "The cold open talk. Explains the problem, the fix, and what people do tonight.",
    slides: [
      {
        kicker: "SUMMON",
        title: "AI builds it. A human fixes it. You ship it.",
        subtitle: "Your name, your city or school, today's date",
        notes:
          "Say your name, why you run this, and the one line on the slide. Do not explain the company yet. Ten seconds.",
      },
      {
        kicker: "The problem",
        title: "AI gets you eighty percent of the way",
        bullets: [
          "You describe an app and something real appears in minutes",
          "Then it breaks, and the fix needs someone who can read code",
          "Most people stop right there and the idea dies in a tab",
        ],
        notes:
          "Ask the room: who has started building something with AI and quit halfway. Hands go up. That is your whole talk in one gesture.",
      },
      {
        kicker: "Show it",
        title: "This is the wall",
        subtitle: "Screenshot of a broken build",
        notes:
          "Put a real broken screen on the slide, ideally from your own project. Stay quiet for three seconds and let people recognise it.",
      },
      {
        kicker: "The fix",
        title: "Summon a vetted human into your project",
        bullets: [
          "You describe what is wrong in plain words",
          "SUMMON sizes and prices the job for you",
          "A vetted developer joins, fixes it, and leaves",
        ],
        notes:
          "Stress that nobody has to estimate anything. Non technical people freeze when asked how big a job is, so say clearly that the platform sizes it.",
      },
      {
        kicker: "The loop",
        title: "Describe, build, summon, ship",
        bullets: [
          "Describe what you want in normal language",
          "Build it and keep changing one thing at a time",
          "Summon a human the moment you are stuck",
          "Publish it and send the link to someone",
        ],
        notes: "Four words. Say them in the same order every time you present.",
      },
      {
        kicker: "Live",
        title: "Watch me build this in eight minutes",
        subtitle: "Then watch me break it on purpose",
        notes:
          "Switch to the browser. Do not narrate the code, narrate the decisions. Break it deliberately so the summon is real, not a slide.",
      },
      {
        kicker: "The summon",
        title: "A real person picks it up",
        bullets: [
          "The request goes out with your project attached",
          "A vetted developer accepts and gets scoped access",
          "Every step is logged, so you can prove what happened",
        ],
        notes:
          "Show the request going out live. Even if nobody accepts during the talk, the room needs to see it leave.",
      },
      {
        kicker: "Who it is for",
        title: "People with an idea and no team",
        bullets: [
          "Founders who cannot afford a first engineer yet",
          "Students shipping a real project instead of a slide",
          "Operators fixing the tool their team keeps complaining about",
        ],
        notes:
          "Name two people in the room and what they could build. Specific beats general every time.",
      },
      {
        kicker: "Proof",
        title: "Built here, by someone like you",
        subtitle: "One live link from your own community",
        notes:
          "Always use a local project. A stranger's demo is marketing, a classmate's project is proof.",
      },
      {
        kicker: "Do this now",
        title: "Start tonight",
        bullets: [
          "Scan the link and create your account",
          "Build one page before you leave",
          "Next event: add the date here",
        ],
        quote: "{{LINK}}",
        notes: CTA_NOTE,
      },
    ],
  },

  "workshop-deck": {
    key: "workshop-deck",
    title: "Workshop deck",
    audience: "Hands on rooms where everyone has a laptop",
    length: "12 slides across about 90 minutes",
    summary:
      "The teaching version. You talk less, they build more, and everyone leaves with a live link.",
    slides: [
      {
        kicker: "Workshop",
        title: "Build something real in ninety minutes",
        subtitle: "Laptops open, no experience needed",
        notes:
          "Set the promise immediately: everyone leaves with a working link. Ask people to close messaging apps.",
      },
      {
        kicker: "Ground rules",
        title: "Three rules for tonight",
        bullets: [
          "Build your own idea, not mine",
          "When you are stuck for five minutes, raise a hand",
          "Nobody leaves without publishing something",
        ],
        notes: "Read the rules out loud. They set the tone for the whole session.",
      },
      {
        kicker: "Part 1",
        title: "What AI does well, and where it stops",
        bullets: [
          "Great at first drafts, layouts, and copy",
          "Weak at anything with real data, payments, or accounts",
          "Confident even when it is wrong",
        ],
        notes: "Ten minutes maximum. Do not turn this into a lecture on models.",
      },
      {
        kicker: "Part 2",
        title: "Vague prompt versus specific prompt",
        bullets: [
          "Vague: make me a website for my business",
          "Specific: one page site for a coffee shop, hero, menu with six items, hours, contact form",
          "Say what it is for, name the sections, give one style rule",
        ],
        notes:
          "Show both prompts running side by side if you can. The difference sells itself.",
      },
      {
        kicker: "Try it",
        title: "Everyone starts with this prompt",
        quote:
          "Build a one page site for a small coffee shop called Third Shift. Hero with the name and a short tagline, menu section with six items and prices, opening hours, and a contact form. Warm colors, big type, mobile friendly.",
        notes:
          "Give the room the same starting point so you can help everyone at once. Thirty minutes of building.",
      },
      {
        kicker: "Change one thing",
        title: "Iterate like a builder, not a gambler",
        bullets: [
          "One change per prompt",
          "Say what to keep, not just what to change",
          "If two changes fight, undo and go back a step",
        ],
        notes: "Walk the room while they iterate. Read three prompts out loud and improve them live.",
      },
      {
        kicker: "Part 3",
        title: "Now break it on purpose",
        quote:
          "Add a working booking system that saves reservations and emails the shop owner.",
        notes:
          "This is the moment of the workshop. Everyone hits the same wall at the same time, which makes the next slide obvious.",
      },
      {
        kicker: "The wall",
        title: "This is where most people quit",
        bullets: [
          "Real data, accounts, and email need real engineering",
          "You cannot prompt your way past it",
          "You also do not have to learn it tonight",
        ],
        notes: "Do not rescue them too fast. Let the frustration be honest for a minute.",
      },
      {
        kicker: "Summon",
        title: "Ask for a human in plain words",
        bullets: [
          "Describe what should happen and what happens instead",
          "SUMMON sizes and prices the job for you",
          "A vetted developer fixes it while you watch",
        ],
        notes: "Do a live summon from your own project so the room sees the request leave.",
      },
      {
        kicker: "Part 4",
        title: "Make it yours",
        bullets: [
          "Swap in your own business, club, or project",
          "Change the words before you change the colors",
          "Publish it, even if it is unfinished",
        ],
        notes: "Twenty minutes. Warn them at ten and at five.",
      },
      {
        kicker: "Share",
        title: "Three people show their link",
        notes:
          "Pick people while they build, do not ask for volunteers cold. Two minutes each, no apologies allowed.",
      },
      {
        kicker: "Keep going",
        title: "Finish it this week",
        bullets: [
          "Your project is saved in your account",
          "Free credits from tonight are already banked",
          "Next event: add the date here",
        ],
        quote: "{{LINK}}",
        notes: CTA_NOTE,
      },
    ],
  },

  "demo-day-deck": {
    key: "demo-day-deck",
    title: "Demo day deck",
    audience: "Showcase nights where your community presents what they built",
    length: "8 slides, you speak for about 6 minutes total",
    summary:
      "The host deck. Short frames between builder demos so the night moves and stays coherent.",
    slides: [
      {
        kicker: "Demo day",
        title: "Everything you are about to see was built by people in this room",
        subtitle: "Your community, your city or school, tonight",
        notes: "Open loud and short. The builders are the show, not you.",
      },
      {
        kicker: "The format",
        title: "Three minutes each, live only",
        bullets: [
          "No slides from builders, working links only",
          "One question from the room after each demo",
          "Applause even when it breaks, especially when it breaks",
        ],
        notes: "Setting the rules up front keeps the night on time.",
      },
      {
        kicker: "Context",
        title: "How these got built",
        bullets: [
          "Described in plain language, not written from scratch",
          "AI produced the first version in minutes",
          "A vetted human fixed the parts AI could not",
        ],
        notes: "Thirty seconds. Enough context for guests who have never heard of SUMMON.",
      },
      {
        kicker: "Now",
        title: "Builder one",
        subtitle: "Name, project, one line",
        notes: "Introduce with the project's promise, not the person's job title.",
      },
      {
        kicker: "Halfway",
        title: "What we keep seeing",
        bullets: [
          "The first version takes minutes, the last mile takes help",
          "Projects that shipped are the ones that asked for help early",
          "Nobody here needed a technical co founder to start",
        ],
        notes: "Use a real observation from your own community, not a generic line.",
      },
      {
        kicker: "Now",
        title: "Builder two, builder three",
        notes: "Keep the pace. If a demo stalls, take the question early and move on.",
      },
      {
        kicker: "Judging or voting",
        title: "Pick the one you would use tomorrow",
        bullets: [
          "Not the prettiest, the most useful",
          "One vote each, thirty seconds",
          "Winner gets the credits pack",
        ],
        notes: "If you have credit codes from SUMMON, hand them out here and say what they unlock.",
      },
      {
        kicker: "Your turn",
        title: "Next demo day, that is you",
        bullets: [
          "Start tonight, publish this week",
          "Bring the broken version, that is the point",
          "Next event: add the date here",
        ],
        quote: "{{LINK}}",
        notes: CTA_NOTE,
      },
    ],
  },

  "partner-pitch-deck": {
    key: "partner-pitch-deck",
    title: "Partner pitch deck",
    audience: "Universities, student unions, accelerators, city programs, sponsors",
    length: "9 slides, about 12 minutes with questions",
    summary:
      "The deck you send or present when you want a room, a budget, or an official partnership.",
    slides: [
      {
        kicker: "Partnership proposal",
        title: "A build night series for your community",
        subtitle: "Your name, your program, your organisation",
        notes:
          "Send this as a PDF before the meeting. Open the meeting by asking what they are measured on.",
      },
      {
        kicker: "The gap",
        title: "Your people have ideas and no way to ship them",
        bullets: [
          "Non technical students and founders stall at the first real bug",
          "Hiring a developer is out of reach for an early idea",
          "Programs end with slide decks instead of working products",
        ],
        notes: "Use one anecdote from their own program if you have it.",
      },
      {
        kicker: "What we run",
        title: "A repeatable event, not a one off talk",
        bullets: [
          "Ninety minute build night, everyone ships a live link",
          "Workshop track for prompting and scoping",
          "Demo day at the end of the series",
        ],
        notes: "Show the three formats as a season, not a favour.",
      },
      {
        kicker: "How it works",
        title: "AI builds it, a vetted human fixes it",
        bullets: [
          "Participants describe what they want in plain language",
          "SUMMON sizes and prices any help they need",
          "A vetted developer joins the project and unblocks them",
        ],
        notes: "Keep it to three lines. Partners care about outcomes, not architecture.",
      },
      {
        kicker: "What you get",
        title: "Outcomes you can report",
        bullets: [
          "Number of participants and projects published",
          "Live links from your own community",
          "Photos, recap, and social content after every event",
        ],
        notes: "Ask which of these numbers goes in their report. Then promise exactly that.",
      },
      {
        kicker: "What we need",
        title: "The ask",
        bullets: [
          "A room with wifi and power for two hours",
          "One email to your list, sent by you",
          "Optional: food budget, or a sponsor we can credit",
        ],
        notes:
          "Say the ask plainly and stop talking. Silence here closes more partnerships than another slide.",
      },
      {
        kicker: "Cost",
        title: "Free to your community",
        bullets: [
          "No fee for participants",
          "Attendees receive free platform credits",
          "We bring the format, the materials, and the host",
        ],
        notes: "If they ask about the business model, say it plainly: paid help is optional and priced per job.",
      },
      {
        kicker: "Timeline",
        title: "First event in three weeks",
        bullets: [
          "Week 1: confirm date and room",
          "Week 2: promotion through your channels and ours",
          "Week 3: run it, then send you the recap",
        ],
        notes: "Bring two candidate dates to the meeting so the decision is a choice, not a maybe.",
      },
      {
        kicker: "Next step",
        title: "Pick a date today",
        bullets: [
          "Confirm a room and I will handle the rest",
          "Recap and numbers within a week of the event",
        ],
        quote: "{{LINK}}",
        notes:
          "Leave with a date or a named person who owns the date. Never leave with only enthusiasm.",
      },
    ],
  },
};

/** Resource slugs that have a real deck behind them. */
export function deckForResource(slug: string): Deck | undefined {
  return DECKS[slug];
}

export function fillDeckLink(text: string, link: string) {
  return text.replaceAll("{{LINK}}", link || "your signup link");
}

export function deckToMarkdown(deck: Deck, link: string) {
  const lines: string[] = [
    `# ${deck.title}`,
    "",
    `${deck.summary}`,
    "",
    `Audience: ${deck.audience}`,
    `Length: ${deck.length}`,
    "",
  ];
  deck.slides.forEach((s, i) => {
    lines.push(`## Slide ${i + 1}: ${fillDeckLink(s.title, link)}`);
    if (s.kicker) lines.push(`_${s.kicker}_`);
    if (s.subtitle) lines.push(fillDeckLink(s.subtitle, link));
    if (s.bullets) s.bullets.forEach((b) => lines.push(`- ${fillDeckLink(b, link)}`));
    if (s.quote) lines.push(`> ${fillDeckLink(s.quote, link)}`);
    lines.push("", `Speaker notes: ${s.notes}`, "");
  });
  return lines.join("\n");
}
