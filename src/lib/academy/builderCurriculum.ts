// Builder Academy.
//
// This is the track for the people who build with AI, not the developers who
// get summoned. Plain language, short lessons, no marketing talk. If a lesson
// feels like homework, it is too long.

import type { Lesson, LessonBlock } from "@/lib/academy/curriculum";

export type { Lesson, LessonBlock };

export interface BuilderTrack {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  lessons: Lesson[];
}

export const BUILDER_TRACKS: BuilderTrack[] = [
  {
    id: "vibe-basics",
    title: "Vibe coding, start here",
    subtitle: "What it is and how to not get lost",
    summary: "You describe what you want in normal words, the AI writes the code. Here is how that actually goes.",
    lessons: [
      {
        id: "vb-1",
        title: "What vibe coding means",
        minutes: 3,
        summary: "You talk, it builds, you look at it, you talk again.",
        blocks: [
          {
            type: "p",
            text: "Vibe coding is building software by describing it instead of typing code. You say what you want, the AI writes it, you look at the result, then you say what to change. That loop is the whole job.",
          },
          {
            type: "p",
            text: "You do not need to know what React is. You do need to be able to look at a screen and say clearly what is wrong with it.",
          },
          {
            type: "callout",
            title: "The loop",
            text: "Ask, look, react. Repeat. If you ever feel stuck, it is almost always because you skipped the looking part.",
          },
        ],
      },
      {
        id: "vb-2",
        title: "One change at a time",
        minutes: 3,
        summary: "Small asks work. Big asks turn into a mess.",
        blocks: [
          {
            type: "p",
            text: "The single biggest difference between people who ship and people who spin in circles is size of ask. Ask for one thing. Check it. Then ask for the next thing.",
          },
          { type: "h", text: "Good asks" },
          {
            type: "list",
            items: [
              "Make the sign up button orange and put it under the headline.",
              "Add a page that lists my saved recipes.",
              "The date on the card shows the wrong month, fix that.",
            ],
          },
          { type: "h", text: "Asks that go sideways" },
          {
            type: "list",
            items: [
              "Build me a full marketplace with payments, chat, reviews and an admin panel.",
              "Make it better.",
              "Fix everything that is broken.",
            ],
          },
          {
            type: "callout",
            title: "Rule of thumb",
            text: "If you cannot check whether it worked in under a minute, the ask is too big. Cut it in half.",
          },
        ],
      },
      {
        id: "vb-3",
        title: "Start with the boring screen",
        minutes: 3,
        summary: "Get one real screen working before you get fancy.",
        blocks: [
          {
            type: "p",
            text: "Pick the one screen your app cannot live without. The list. The form. The dashboard. Build that first, plain and ugly. Colors, animations and dark mode come after it works.",
          },
          {
            type: "ordered",
            items: [
              "Say what the app is in one sentence.",
              "Name the one screen that matters most.",
              "Ask for that screen with fake data in it.",
              "Look at it, fix what is off, then move on.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "talking-to-ai",
    title: "Say it so the AI gets it",
    subtitle: "Prompting without the jargon",
    summary: "A few habits that make the AI hit what you meant on the first try instead of the fourth.",
    lessons: [
      {
        id: "ta-1",
        title: "Describe the result, not the code",
        minutes: 3,
        summary: "Talk about what you want to see, not how to build it.",
        blocks: [
          {
            type: "p",
            text: "You do not have to guess at technical words. Describe what someone using your app would see and do. The AI is good at turning that into code, and bad at reading your mind.",
          },
          {
            type: "code",
            text: "Instead of:\n  add a useEffect that fetches the data\n\nSay:\n  when the page opens, show my last 10 orders, newest first",
          },
        ],
      },
      {
        id: "ta-2",
        title: "Point at the thing",
        minutes: 3,
        summary: "Where, what, and what it should be instead.",
        blocks: [
          {
            type: "p",
            text: "Most bad results come from a vague location. Always give three pieces: where it is, what is wrong, what it should be.",
          },
          {
            type: "code",
            text: "On the checkout page, the total shows before tax. It should include tax and say \"incl. tax\" under it.",
          },
          {
            type: "callout",
            title: "Screenshots count",
            text: "Dropping in a screenshot and saying \"this part here\" works better than a paragraph of description.",
          },
        ],
      },
      {
        id: "ta-3",
        title: "Say what to leave alone",
        minutes: 2,
        summary: "Protect the parts you already like.",
        blocks: [
          {
            type: "p",
            text: "If something already looks right, say so. It keeps the AI from redesigning things you were happy with.",
          },
          {
            type: "code",
            text: "Change only the header. Leave the pricing section exactly as it is.",
          },
        ],
      },
    ],
  },
  {
    id: "when-it-breaks",
    title: "When it breaks",
    subtitle: "Errors, blank screens, and going in circles",
    summary: "Everything breaks sometimes. Here is what to do before you panic or start over.",
    lessons: [
      {
        id: "wb-1",
        title: "Read the red text",
        minutes: 3,
        summary: "Errors are messages, not insults.",
        blocks: [
          {
            type: "p",
            text: "An error message is the app telling you exactly where it tripped. You do not need to understand it. Copy the whole thing, paste it in, and say what you were doing when it happened.",
          },
          {
            type: "code",
            text: "I clicked Save and got this error, the page went blank:\n<paste the full error here>",
          },
        ],
      },
      {
        id: "wb-2",
        title: "Blank screen checklist",
        minutes: 3,
        summary: "Four things to try in order.",
        blocks: [
          {
            type: "ordered",
            items: [
              "Refresh once. Sometimes it is just a stale page.",
              "Say what you were doing right before it went blank.",
              "Ask to undo the last change and try again in smaller pieces.",
              "Still blank after two tries? Stop and summon a human. That is what they are for.",
            ],
          },
        ],
      },
      {
        id: "wb-3",
        title: "The three strike rule",
        minutes: 2,
        summary: "Do not fight the same bug five times.",
        blocks: [
          {
            type: "p",
            text: "If you have asked for the same fix three times and it is still wrong, more prompting will not help. The AI is guessing at something it cannot see. That is the moment to bring in a person.",
          },
          {
            type: "callout",
            title: "No shame in it",
            text: "Getting stuck is not a skill problem. Some bugs need someone who can open the hood.",
          },
        ],
      },
    ],
  },
  {
    id: "summon-a-human",
    title: "Summoning a human",
    subtitle: "How to get a real developer into your build",
    summary: "What a session is, how to ask well, and what happens while a developer is in your project.",
    lessons: [
      {
        id: "sh-1",
        title: "What a summon actually is",
        minutes: 3,
        summary: "A vetted developer drops into your project for one job.",
        blocks: [
          {
            type: "p",
            text: "A summon is not hiring someone for a month. You describe one blocker, a vetted developer picks it up, works in your project, and hands it back working. That is a session.",
          },
          {
            type: "list",
            items: [
              "They see your project and your history, so you are not explaining from scratch.",
              "The price is set before they start. No hourly surprises.",
              "You get the work back, plus a record of exactly what changed.",
            ],
          },
        ],
      },
      {
        id: "sh-2",
        title: "Writing a good ask",
        minutes: 4,
        summary: "Three lines is usually enough.",
        blocks: [
          {
            type: "p",
            text: "Developers move fastest when they know what you tried. Give them the goal, the symptom, and what you already attempted.",
          },
          {
            type: "code",
            text: "Goal: users should be able to reset their password.\nWhat happens: the reset email never arrives.\nTried: asked the AI twice, it changed the form but the email still does not send.",
          },
          {
            type: "callout",
            title: "Skip the diagnosis",
            text: "You do not have to guess at the cause. Guessing wrong sends them down the wrong path. Just describe what you see.",
          },
        ],
      },
      {
        id: "sh-3",
        title: "While they work",
        minutes: 3,
        summary: "What you should and should not do during a session.",
        blocks: [
          {
            type: "list",
            items: [
              "Stay reachable for the first few minutes in case they need one clarification.",
              "Do not keep prompting the AI on the same files while they are in there.",
              "When they hand it back, click through the thing that was broken and confirm it works.",
            ],
          },
          {
            type: "p",
            text: "If it is not fixed, say so plainly and reopen it. That is a normal part of the process, not a fight.",
          },
        ],
      },
      {
        id: "sh-4",
        title: "You do not size the job, we do",
        minutes: 3,
        summary: "Describe the problem. Summon works out how big it is.",
        blocks: [
          {
            type: "p",
            text: "You do not have to guess whether your problem is a tiny fix, a bug, or a whole feature. That is our job. You describe what is wrong in your own words and Summon sizes it for you.",
          },
          { type: "h", text: "What you do" },
          {
            type: "ordered",
            items: [
              "Say what you wanted to happen.",
              "Say what happens instead, and where.",
              "Say what you already tried.",
            ],
          },
          { type: "h", text: "What Summon does" },
          {
            type: "list",
            items: [
              "Reads your project and your description.",
              "Asks a couple of plain English questions if something is unclear.",
              "Turns it into a proper brief for a developer, with a size and a set price.",
            ],
          },
          {
            type: "callout",
            title: "No guessing needed",
            text: "If it turns out bigger than it looked, you see that before anything starts. Nothing gets billed as a surprise.",
          },
        ],
      },

    ],
  },
  {
    id: "ship-it",
    title: "Getting it live",
    subtitle: "Publishing and what comes after",
    summary: "The last mile: publishing, sharing it with real people, and knowing what to fix first.",
    lessons: [
      {
        id: "si-1",
        title: "Publish early, publish ugly",
        minutes: 3,
        summary: "A live rough version beats a perfect private one.",
        blocks: [
          {
            type: "p",
            text: "Put it in front of someone as soon as one useful thing works. Real people will find the confusing parts faster than you will, and they will find different ones than you expected.",
          },
        ],
      },
      {
        id: "si-2",
        title: "What to fix first",
        minutes: 3,
        summary: "Sort feedback into three buckets.",
        blocks: [
          {
            type: "ordered",
            items: [
              "Broken: people cannot finish the main thing. Fix today.",
              "Confusing: they finish, but they hesitate. Fix this week.",
              "Nice to have: someone's opinion about a color. Write it down, move on.",
            ],
          },
          {
            type: "callout",
            title: "One at a time, still",
            text: "The same rule from lesson one applies after launch. Small changes, checked as you go.",
          },
        ],
      },
    ],
  },
];

export function builderTrackMinutes(track: BuilderTrack): number {
  return track.lessons.reduce((sum, l) => sum + l.minutes, 0);
}

export function getBuilderTrack(id: string | undefined): BuilderTrack | undefined {
  return BUILDER_TRACKS.find((t) => t.id === id);
}

export const BUILDER_TOTAL_LESSONS = BUILDER_TRACKS.reduce((n, t) => n + t.lessons.length, 0);
