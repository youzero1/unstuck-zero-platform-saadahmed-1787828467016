/**
 * Real content for the ambassador kit: playbook guides and resource documents.
 * Kept in code so every ambassador gets the same up to date material without
 * needing files in storage.
 */

export type RunStep = { t: string; what: string; detail: string };

export type PlaybookGuide = {
  key: string;
  goal: string;
  audience: string;
  headcount: string;
  runOfShow: RunStep[];
  checklist: { when: string; items: string[] }[];
  promo: { label: string; text: string }[];
  tips: string[];
};

const SIGNUP = "{yourLink}";

export const PLAYBOOK_GUIDES: Record<string, PlaybookGuide> = {
  "build-night": {
    key: "build-night",
    goal: "Everyone walks out with something they built and published, even if they have never written code.",
    audience: "Mixed room of first time builders, founders, students, and a few developers.",
    headcount: "15 to 40 people works best. One helper for every 10 guests.",
    runOfShow: [
      { t: "0:00", what: "Doors, food, name tags", detail: "Play music, hand out name tags with first name and what they want to build. Do not start on time, start five minutes late so latecomers are in the room." },
      { t: "0:20", what: "Welcome and demo", detail: "Two minutes on what SUMMON is, then build something live in ten minutes. Break it on purpose, summon a human, and show the fix landing. Nothing sells the product like the repair." },
      { t: "0:40", what: "Everyone starts a project", detail: "Give the room one prompt to start from so nobody stares at a blank box. Walk the room. Your only job is unblocking people in the first fifteen minutes." },
      { t: "1:40", what: "Summon round", detail: "Ask who has a bug they cannot explain. Have them summon a human live on the projector. This is the moment people understand the platform." },
      { t: "2:10", what: "Show and tell, photos, recap", detail: "Five people share screens for one minute each. Take a wide room photo and two close ups. Collect emails on your signup link before anyone leaves." },
    ],
    checklist: [
      { when: "Two weeks out", items: ["Lock venue, date, and end time", "Publish the event page in your center", "Post the announcement copy below", "Ask two people to be helpers"] },
      { when: "Two days out", items: ["Send the reminder message", "Confirm wifi name and password", "Order food and drinks", "Test the projector or TV with your laptop"] },
      { when: "Day of", items: ["Arrive one hour early", "Signup link on the screen and on a printed sign", "Power strips on every table", "Start the demo within twenty five minutes"] },
      { when: "Within 48 hours", items: ["Upload the recap in your center", "Post photos and tag SUMMON", "Email everyone who signed up", "Log attendee count for points"] },
    ],
    promo: [
      { label: "Announcement post", text: `Build Night is happening. Bring an idea, leave with a working app.\n\nNo coding experience needed. We build with AI, and when something breaks we summon a real developer to fix it live.\n\nFree, food included, all levels welcome.\n\nRSVP: ${SIGNUP}` },
      { label: "Two day reminder", text: `Build Night is in two days. Two things to bring: a laptop and one idea you have been putting off.\n\nWe start with a live build, then everyone builds. You will publish something before you leave.\n\nRSVP if you have not: ${SIGNUP}` },
      { label: "Follow up email", text: `Thanks for coming to Build Night.\n\nYour project is saved in your account, so you can keep going tonight. If you get stuck, summon a developer and someone will pick it up.\n\nPhotos from the night are attached. Next event drops soon, you are on the list.` },
    ],
    tips: [
      "Do the live break and repair. A perfect demo teaches nothing.",
      "Keep talking under fifteen minutes total. People came to build.",
      "Seat beginners next to each other, not next to developers. They ask more questions that way.",
    ],
  },
  "campus-workshop": {
    key: "campus-workshop",
    goal: "A class sized group learns the prompt, build, summon loop and finishes one small project.",
    audience: "Students, a club, or a single class with a professor in the room.",
    headcount: "20 to 60 in a lecture room with power at the seats if possible.",
    runOfShow: [
      { t: "0:00", what: "Framing", detail: "Ten minutes. What AI can do alone, where it stalls, and what a human fixes. Use one real screenshot of a broken build." },
      { t: "0:10", what: "Guided build", detail: "Everyone follows the same prompt on their own laptop. Go slow and read prompts out loud so people can type along." },
      { t: "0:55", what: "Break it and summon", detail: "Give the class a prompt that will not work. Let them feel stuck for two minutes, then show summoning a human." },
      { t: "1:30", what: "Free build and signups", detail: "Students change the project into their own idea. Circulate, collect emails, and pick three to show at the end." },
    ],
    checklist: [
      { when: "Three weeks out", items: ["Get a room through a club or department", "Confirm a professor or club lead to co promote", "Publish the event page", "Ask for a slot in a class announcement"] },
      { when: "One week out", items: ["Flyers with a QR code to your signup link", "Post in the class or club group chat", "Confirm projector adapters"] },
      { when: "Day of", items: ["Sign in sheet at the door", "Slides open before students arrive", "Starter prompt written on the board"] },
      { when: "After", items: ["Upload recap with the sign in count", "Email everyone the same day", "Ask the professor for a short quote you can reuse"] },
    ],
    promo: [
      { label: "Class announcement", text: `Free workshop: build and publish a working app in ninety minutes, no coding background needed.\n\nWe use AI to build and a real developer to fix what AI cannot. Bring a laptop.\n\nSign up: ${SIGNUP}` },
      { label: "Group chat blast", text: `Workshop this week. You will leave with a live link to something you built. Ninety minutes, free, laptop required.\n\n${SIGNUP}` },
      { label: "Professor email", text: `Hello,\n\nI run the SUMMON ambassador program on campus. I would like to offer a free ninety minute workshop where students build and publish a working app. It fits well as a lab session or an extra credit event.\n\nI bring the material and run the whole session. I only need a room and a projector.\n\nWould a week in the next month work?` },
    ],
    tips: [
      "Ask the professor to stay. Attendance and attention both go up.",
      "Have one starter prompt for everyone. Choice paralysis kills the first ten minutes.",
      "Collect emails on paper as a backup. Campus wifi fails more than you expect.",
    ],
  },
  hackathon: {
    key: "hackathon",
    goal: "Run a SUMMON track inside an existing hackathon so teams ship faster and hit a real deadline.",
    audience: "Hackathon organizers and teams already at the event.",
    headcount: "Any size. You need a table, a sign, and two hours of judging time.",
    runOfShow: [
      { t: "Day 1", what: "Kickoff and track brief", detail: "Five minutes on stage during opening. Explain the track prize, hand out credits, and tell teams where your table is." },
      { t: "Day 1 to 2", what: "Table hours and unblocking", detail: "Sit at the table with a visible sign. Every team that stalls is a chance to show summoning a human on their real bug." },
      { t: "Day 2", what: "Judging and awards", detail: "Judge on shipped and working, not on slides. Announce the winner on the main stage and take photos with the team." },
    ],
    checklist: [
      { when: "One month out", items: ["Email the organizers about sponsoring a track", "Agree on prize, stage time, and table location", "Publish your event page and link it from the hackathon site"] },
      { when: "Week of", items: ["Print the track brief and judging rubric", "Prepare credit codes for teams", "Pack the booth kit, stickers, and a sign"] },
      { when: "During", items: ["Table staffed the whole time", "Log every team that joins the track", "Photos of teams working, not just the stage"] },
      { when: "After", items: ["Upload recap with team count and project links", "Post the winner", "Send the organizer a thank you and ask for next year"] },
    ],
    promo: [
      { label: "Organizer pitch", text: `Hello,\n\nI would like to sponsor a track at your hackathon on behalf of SUMMON. We give every team build credits, staff a help table for the full event, and put up a prize for the best shipped project.\n\nWe need five minutes at opening and one table. Everything else is on us.\n\nCan I send over the track brief?` },
      { label: "Track announcement", text: `SUMMON track is live at this hackathon.\n\nBuild with AI, and when you hit a wall that AI cannot clear, summon a real developer from inside the product. Free credits for every team that joins the track.\n\nCome find our table: ${SIGNUP}` },
      { label: "Winner post", text: `Congratulations to the winners of the SUMMON track. Built in a weekend, shipped and working, fixed by a human when it mattered.\n\nSee what they built and start your own: ${SIGNUP}` },
    ],
    tips: [
      "Judge working software only. Teams respect a track that rewards shipping.",
      "Walk the room every two hours instead of waiting at the table.",
      "Hand out credits in person so you can capture the email at the same time.",
    ],
  },
  "office-hours": {
    key: "office-hours",
    goal: "A low effort recurring session where people bring a stuck project and leave unstuck.",
    audience: "People who already started something and hit a wall.",
    headcount: "5 to 15 online. More than that and nobody gets time.",
    runOfShow: [
      { t: "0:00", what: "Queue and intros", detail: "Everyone drops their name and one line about what is broken in the chat. Order the queue by who is closest to shipping." },
      { t: "0:10", what: "Screen shares", detail: "Six to eight minutes each. Fix live where you can, and summon a human when it is a real bug so people see the handoff." },
      { t: "0:50", what: "Wrap and next steps", detail: "Each person says the one thing they will do next. Post the recording and the signup link in the chat." },
    ],
    checklist: [
      { when: "Set up once", items: ["Pick a weekly or biweekly slot", "Create a permanent video link", "Publish a recurring event page"] },
      { when: "Day of", items: ["Post the link one hour before", "Open the queue sheet", "Start recording with permission"] },
      { when: "After", items: ["Share the recording", "Upload a short recap", "Note who is close to shipping and follow up"] },
    ],
    promo: [
      { label: "Weekly post", text: `Office hours today. Bring anything you are stuck on and we will work through it live.\n\nNo question is too basic. If it turns out to be a real bug, we summon a developer on the call.\n\nJoin: ${SIGNUP}` },
      { label: "Reminder DM", text: `Office hours starts in an hour. You mentioned you were stuck on your project, bring it and you will leave with it working.\n\n${SIGNUP}` },
      { label: "Recap post", text: `Good office hours today. Three projects unstuck, one shipped live during the call.\n\nSame time next week, same link: ${SIGNUP}` },
    ],
    tips: [
      "Never let one person eat the hour. Use a timer out loud.",
      "Record it. The clips are your best promo for the next event.",
      "If nobody shows, build your own project on stream. People join late.",
    ],
  },
  "demo-day": {
    key: "demo-day",
    goal: "Show off what your community built and pull in the people who have not started yet.",
    audience: "Builders from your past events plus a wider curious crowd.",
    headcount: "30 to 100. Eight demos maximum.",
    runOfShow: [
      { t: "0:00", what: "Doors and setup", detail: "Test every demo laptop before doors open. Have a backup screen recording for each demo in case wifi drops." },
      { t: "0:30", what: "Demos", detail: "Three minutes each, hard cutoff, one minute of questions. Line up the next presenter while the current one talks." },
      { t: "1:30", what: "Mingle, signups, photos", detail: "This is where new people sign up. Have your link on the screen and a person at the door with a phone ready." },
    ],
    checklist: [
      { when: "Three weeks out", items: ["Open a demo signup form", "Book a venue with a stage or big screen", "Publish the event page"] },
      { when: "One week out", items: ["Confirm eight demos and cut the rest to a waitlist", "Send presenters the three minute rule", "Line up a camera or a phone on a tripod"] },
      { when: "Day of", items: ["Tech check every laptop", "Timer visible to presenters", "Signup link on screen between demos"] },
      { when: "After", items: ["Post the best clips", "Upload the recap with attendance", "Email attendees the list of projects with links"] },
    ],
    promo: [
      { label: "Announcement", text: `Demo Day. Eight people show what they built, three minutes each, no slides allowed.\n\nEvery project on stage was built with AI and finished with help from a real developer. Come see what is possible in a weekend.\n\nFree, open to everyone: ${SIGNUP}` },
      { label: "Presenter invite", text: `You built something good and I want it on stage at Demo Day.\n\nThree minutes, live product only, no slides. I will do the tech check with you before doors open.\n\nAre you in?` },
      { label: "Recap post", text: `Demo Day is done. Eight projects, all built in weeks, all live right now.\n\nWant to be on stage next time? Start here: ${SIGNUP}` },
    ],
    tips: [
      "Cut demos at three minutes with a visible timer. The audience will thank you.",
      "Ban slides. Live product only.",
      "Put the least polished demo first so the night gets better as it goes.",
    ],
  },
  ama: {
    key: "ama",
    goal: "Bring in a guest with a story and give your community direct access for an hour.",
    audience: "Your existing list plus the guest's audience.",
    headcount: "20 to 200 online. Chat quality matters more than count.",
    runOfShow: [
      { t: "0:00", what: "Intro and first question", detail: "Two minutes of intro maximum. Open with the question everyone wants answered so the energy starts high." },
      { t: "0:05", what: "Guest questions", detail: "Alternate your prepared questions with chat questions. Keep a doc open and read chat questions out loud verbatim." },
      { t: "0:45", what: "Rapid fire and close", detail: "Five short questions, one line answers. Thank the guest, share the signup link, and announce the next session." },
    ],
    checklist: [
      { when: "Two weeks out", items: ["Confirm guest, date, and platform", "Write ten questions and send five to the guest", "Publish the event page"] },
      { when: "Week of", items: ["Ask the guest to post it once", "Open a question doc for your community", "Test recording setup"] },
      { when: "Day of", items: ["Join fifteen minutes early with the guest", "Record", "Pin the signup link in chat"] },
      { when: "After", items: ["Send the guest a thank you and the clips", "Post two short clips", "Upload the recap"] },
    ],
    promo: [
      { label: "Guest invite", text: `Hello,\n\nI host a monthly AMA for a community of builders who use AI to ship real software. I would love to have you for one hour, questions from me and from the chat, no prep needed.\n\nWe record and I send you the clips to use however you like.\n\nWould a date in the next few weeks work?` },
      { label: "Announcement", text: `AMA with a guest who has actually shipped. One hour, your questions, no script.\n\nDrop your question when you register and I will ask it live.\n\n${SIGNUP}` },
      { label: "Clip caption", text: `Best answer from this month's AMA. Full session and next month's guest here: ${SIGNUP}` },
    ],
    tips: [
      "Send the guest questions in advance. Better answers, less dead air.",
      "Read chat questions out loud. People stay when they might get picked.",
      "Two good clips beat a full recording nobody watches.",
    ],
  },
};

export type ResourceDoc = {
  slug: string;
  title: string;
  intro: string;
  sections: { heading: string; body?: string; bullets?: string[]; copy?: string }[];
  links?: { label: string; href: string }[];
};

/** Matched to ambassador_resources rows by title. */
export const RESOURCE_DOCS: Record<string, ResourceDoc> = {
  "summon-intro-deck": {
    slug: "summon-intro-deck",
    title: "SUMMON intro deck",
    intro: "A ten slide talk you can give cold. Read the speaker notes out loud and you will be fine.",
    sections: [
      {
        heading: "Slide by slide",
        bullets: [
          "1. Title. Your name, your city or school, and one line: AI builds it, a human fixes it, you ship it.",
          "2. The problem. AI gets you eighty percent of an app and then stalls on the last twenty.",
          "3. Show the stall. A screenshot of a broken build. Let the room sit with it.",
          "4. The idea. A vetted developer drops into your project, fixes the thing, and leaves.",
          "5. How it works. Describe it, build it, summon a human when stuck, publish.",
          "6. Live demo. Build something in eight minutes. Break it on purpose.",
          "7. The summon. Show the request going out and a human picking it up.",
          "8. Who it is for. Founders, students, operators, anyone with an idea and no team.",
          "9. Proof. One project from your own community, live link on screen.",
          "10. Call to action. Your signup link, big, and the date of your next event.",
        ],
      },
      {
        heading: "Opening line you can steal",
        copy: "Everyone in this room has an idea they have not built. Tonight you are going to build it, and when it breaks, a real developer is going to fix it while you watch.",
      },
      { heading: "Timing", body: "Ten minutes of slides, eight minutes of demo, two minutes of questions. If you go over twenty minutes you have lost the room." },
    ],
  },
  "workshop-deck": {
    slug: "workshop-deck",
    title: "Workshop deck",
    intro: "The teaching version. Longer, hands on, everyone builds along with you.",
    sections: [
      {
        heading: "Structure",
        bullets: [
          "Part 1, ten minutes: what AI does well and where it stops.",
          "Part 2, fifteen minutes: how to describe what you want. Vague prompt versus specific prompt, side by side.",
          "Part 3, thirty minutes: everyone builds the same starter project.",
          "Part 4, fifteen minutes: break it, get stuck, summon a human.",
          "Part 5, twenty minutes: make it yours, then three people share.",
        ],
      },
      {
        heading: "Starter prompt for the room",
        copy: "Build a one page site for a small coffee shop called Third Shift. Include a hero with the shop name and a short tagline, a menu section with six items and prices, opening hours, and a contact form. Warm colors, big type, mobile friendly.",
      },
      {
        heading: "The prompt lesson",
        bullets: [
          "Say what it is for, not just what it looks like.",
          "Name the sections you want in order.",
          "Give one constraint on style and one on audience.",
          "Change one thing at a time when you iterate.",
        ],
      },
      { heading: "Prompt that will get them stuck on purpose", copy: "Add a working booking system that saves reservations and emails the shop owner." },
    ],
  },
  "demo-script": {
    slug: "demo-script",
    title: "Demo script",
    intro: "Word for word script for the eight minute live demo. Practice it twice and it always lands.",
    sections: [
      {
        heading: "Minute 0 to 1",
        copy: "I am going to build a real app right now, in front of you, and I am not going to write any code. Then I am going to break it, and a real developer is going to fix it while we watch.",
      },
      {
        heading: "Minute 1 to 4, build",
        bullets: [
          "Type your prompt slowly and read it out loud so people learn the shape of a good prompt.",
          "While it builds, explain what is happening in plain words.",
          "When it renders, click through it. Let the room see it is real.",
        ],
      },
      {
        heading: "Minute 4 to 6, break it",
        copy: "Now I am going to ask for something AI usually cannot finish on its own. Watch what happens when it stalls. This is the part nobody shows you in a demo.",
      },
      {
        heading: "Minute 6 to 8, summon",
        bullets: [
          "Describe the problem in one sentence, the way a normal person would.",
          "Send the summon and show the request going out.",
          "Point out that the developer is vetted, the work is scoped, and you keep the project.",
          "Close with your signup link on screen.",
        ],
      },
      { heading: "If the demo fails", body: "Say it out loud and keep going. A failed demo that you fix in front of people is more convincing than a smooth one. Always have a recorded backup on your desktop." },
    ],
  },
  "logo-and-brand-pack": {
    slug: "logo-and-brand-pack",
    title: "Logo and brand pack",
    intro: "Everything you need to make flyers, slides, and posts that look official.",
    sections: [
      {
        heading: "Colors",
        bullets: ["Brand orange #F97316 for accents and calls to action", "Near black #0B0B0C for backgrounds", "Off white #FAFAF9 for text on dark", "Use orange sparingly. One accent per view."],
      },
      {
        heading: "Type",
        bullets: ["Pixelify Sans for headings and the word SUMMON", "Inter for body text", "Never set long paragraphs in the pixel font"],
      },
      {
        heading: "Rules",
        bullets: [
          "Write SUMMON in all caps.",
          "Do not stretch, rotate, or recolor the mark.",
          "Leave clear space around the logo equal to the height of the S.",
          "On photos, put the logo on a solid block, not directly on the image.",
        ],
      },
      { heading: "Flyer text that works", copy: "SUMMON BUILD NIGHT\nBring an idea. Leave with a working app.\nNo coding needed. Free. Food included.\n[date] · [time] · [venue]\n[your link]" },
    ],
    links: [
      { label: "Primary logo (SVG)", href: "/logos/summon-logo-main-v2.svg" },
      { label: "Square mark (SVG)", href: "/logos/summon-logo-square-v2.svg" },
      { label: "Banner lockup (SVG)", href: "/logos/summon-logo-banner-v2.svg" },
      { label: "Icon (SVG)", href: "/logos/summon-icon-v2.svg" },
    ],
  },
  "social-post-templates": {
    slug: "social-post-templates",
    title: "Social post templates",
    intro: "Fill in the brackets and post. Swap your event link in at the end of every one.",
    sections: [
      { heading: "Announcement", copy: "[Event name] is happening in [city] on [date].\n\nBring an idea, leave with a working app. No coding experience needed. We build with AI and summon a real developer when something breaks.\n\nFree. Spots are limited.\n\n[your link]" },
      { heading: "Three days out", copy: "Three days until [event name]. Here is what you actually do:\n\n1. Show up with a laptop\n2. Describe the thing you want\n3. Watch it get built\n4. Get stuck, summon a human, keep going\n\n[your link]" },
      { heading: "Day of", copy: "Tonight. [venue], [time]. Doors open early, food is here, wifi works.\n\nIf you have been meaning to build that thing, this is the night.\n\n[your link]" },
      { heading: "During the event", copy: "Live from [event name]. [number] people building right now, and someone just summoned a developer to fix a bug in real time.\n\nThis is what building looks like in 2026." },
      { heading: "Recap", copy: "[Event name] recap: [number] builders, [number] projects shipped, [number] summons.\n\nFavorite moment: [one sentence].\n\nNext one is [date]. Get on the list: [your link]" },
      { heading: "Personal invite DM", copy: "Hey [name], I am running [event name] on [date] in [city]. You mentioned wanting to build [their idea]. Come to this and you will have a working version by the end of the night. Free, I will save you a seat." },
    ],
  },
  "event-run-of-show-checklist": {
    slug: "event-run-of-show-checklist",
    title: "Event run of show checklist",
    intro: "Works for any event type. Print it or keep it open on your phone during the event.",
    sections: [
      { heading: "Two weeks out", bullets: ["Date, time, venue, and end time locked", "Event page published in your center and approved", "Announcement posted on at least two channels", "Two helpers confirmed"] },
      { heading: "One week out", bullets: ["Reminder posted", "Food and drink ordered or budget confirmed", "Wifi name and password written down", "Personal DMs to ten people who should be there"] },
      { heading: "Day before", bullets: ["Second reminder sent", "Slides and demo rehearsed once end to end", "Backup recording of the demo saved locally", "Signup QR code printed"] },
      { heading: "One hour before", bullets: ["Room set, power strips out", "Projector tested with your laptop", "Signup link on the screen", "Name tags and marker at the door"] },
      { heading: "During", bullets: ["Start within ten minutes of the posted time", "Wide room photo early while it is full", "Two or three close up photos of people building", "Collect emails before anyone leaves"] },
      { heading: "Within 48 hours", bullets: ["Recap uploaded with attendance count and photos", "Thank you email to attendees", "Post photos and tag SUMMON", "Note what to change next time"] },
    ],
  },
  "budget-and-reimbursement-guide": {
    slug: "budget-and-reimbursement-guide",
    title: "Budget and reimbursement guide",
    intro: "Available at Host tier and above. Get approval before you spend, then send receipts.",
    sections: [
      { heading: "What we cover", bullets: ["Food and drinks for attendees", "Venue fees when the space is not free", "Printing for flyers and signage", "Basic supplies such as name tags, markers, and power strips"] },
      { heading: "What we do not cover", bullets: ["Alcohol", "Your own travel unless it was approved in writing", "Equipment you keep after the event", "Paid ads without prior approval"] },
      { heading: "Typical amounts", bullets: ["Small event under 20 people: food budget of a few dollars per head", "Standard build night 20 to 40 people: request before you book the venue", "Anything larger: send the plan and budget two weeks ahead"] },
      { heading: "How to get reimbursed", bullets: ["Ask for approval in the ambassador group before you spend", "Keep itemized receipts, photos of paper receipts are fine", "Submit the recap first, reimbursement is tied to an approved recap", "Include attendance count so the spend per head is clear"] },
      { heading: "Approval request template", copy: "Event: [name]\nDate and city: [date], [city]\nExpected attendance: [number]\nWhat I need: [food / venue / printing]\nAmount requested: [amount]\nWhy this event matters: [one or two sentences]" },
    ],
  },
  "code-of-conduct": {
    slug: "code-of-conduct",
    title: "Code of conduct",
    intro: "Read this before your first event and state the short version out loud at the start of every event.",
    sections: [
      { heading: "Say this at the start", copy: "One rule tonight: everyone here is learning. No question is too basic, nobody gets talked down to, and if anyone makes you uncomfortable come tell me directly." },
      { heading: "The standard", bullets: ["Everyone is welcome regardless of background, experience level, or identity", "No harassment, slurs, or personal attacks, in the room or in the chat", "No recording someone's screen or face without asking", "No selling, recruiting, or pitching at attendees without asking first"] },
      { heading: "Your job as the host", bullets: ["Say the rule out loud at the start", "Watch for the person nobody is talking to and go talk to them", "Stop a bad conversation early, in private, before it grows", "Remove anyone who will not stop after one warning"] },
      { heading: "If something happens", bullets: ["Take the person aside, listen, do not debate it", "Act the same day, do not defer it to the group", "Report it to the SUMMON team with what happened and what you did", "Follow up with the person who reported it within a day"] },
      { heading: "Consequences", body: "Ambassadors who ignore reports or break the standard themselves lose their ambassador status and access to the center." },
    ],
    links: [{ label: "Full platform rules", href: "/acceptable-use" }],
  },
};

export function resourceSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function fillLink(text: string, link: string) {
  return text.replace(/\{yourLink\}/g, link);
}

export function playbookToMarkdown(g: PlaybookGuide, title: string, link: string) {
  const lines = [`# ${title}`, "", g.goal, "", `Audience: ${g.audience}`, `Size: ${g.headcount}`, "", "## Run of show"];
  g.runOfShow.forEach((s) => lines.push(`- ${s.t} ${s.what}: ${s.detail}`));
  lines.push("", "## Checklist");
  g.checklist.forEach((c) => {
    lines.push(`### ${c.when}`);
    c.items.forEach((i) => lines.push(`- [ ] ${i}`));
  });
  lines.push("", "## Promo copy");
  g.promo.forEach((p) => lines.push(`### ${p.label}`, fillLink(p.text, link), ""));
  lines.push("## Tips");
  g.tips.forEach((t) => lines.push(`- ${t}`));
  return lines.join("\n");
}

export function resourceToMarkdown(d: ResourceDoc) {
  const lines = [`# ${d.title}`, "", d.intro, ""];
  d.sections.forEach((s) => {
    lines.push(`## ${s.heading}`);
    if (s.body) lines.push(s.body);
    if (s.copy) lines.push(s.copy);
    (s.bullets || []).forEach((b) => lines.push(`- ${b}`));
    lines.push("");
  });
  return lines.join("\n");
}
