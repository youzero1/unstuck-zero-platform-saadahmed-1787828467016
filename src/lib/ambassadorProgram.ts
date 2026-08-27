export type AmbassadorTier = "scout" | "host" | "lead" | "luminary";

export const TRACKS = [
  { key: "city", label: "City Lead", blurb: "Run SUMMON in your city" },
  { key: "campus", label: "Campus Lead", blurb: "Bring SUMMON to your school" },
  { key: "industry", label: "Industry Lead", blurb: "Drive adoption in your field" },
  { key: "educator", label: "Educator Lead", blurb: "Teach builders how to ship" },
] as const;

export const TIERS: {
  key: AmbassadorTier;
  label: string;
  min: number;
  perks: string[];
}[] = [
  {
    key: "scout",
    label: "Scout",
    min: 0,
    perks: [
      "Full ambassador kit and playbooks",
      "Monthly build credits",
      "Digital badge and private ambassador group",
    ],
  },
  {
    key: "host",
    label: "Host",
    min: 250,
    perks: [
      "Event budget reimbursement",
      "Swag box",
      "Your name on the public ambassador wall",
    ],
  },
  {
    key: "lead",
    label: "Lead",
    min: 1000,
    perks: [
      "Larger credit grant to give away at events",
      "Travel stipend for one regional event",
      "Co-marketing on our channels and early feature access",
    ],
  },
  {
    key: "luminary",
    label: "Luminary",
    min: 3000,
    perks: [
      "Annual summit invite, travel covered",
      "Revenue share or stipend on referred business",
      "Advisory seat with the product team and a custom merch drop",
    ],
  },
];

export const POINT_RULES = [
  { action: "event_hosted", label: "Event hosted with an approved recap", points: 100 },
  { action: "attendee", label: "Each verified attendee", points: 5 },
  { action: "member_joined", label: "New member joins your list", points: 2 },
  { action: "attendee_signup", label: "Attendee signs up for SUMMON", points: 25 },
  { action: "project_shipped", label: "Attendee ships a project", points: 50 },
  { action: "content_published", label: "Tutorial, write up, or video published", points: 40 },
  { action: "ambassador_referred", label: "Referred ambassador approved", points: 150 },
];

export function tierFor(points: number): AmbassadorTier {
  if (points >= 3000) return "luminary";
  if (points >= 1000) return "lead";
  if (points >= 250) return "host";
  return "scout";
}

export function nextTier(points: number) {
  return TIERS.find((t) => t.min > points) ?? null;
}

export function tierLabel(tier: string) {
  return TIERS.find((t) => t.key === tier)?.label ?? "Scout";
}

export function trackLabel(track: string) {
  return TRACKS.find((t) => t.key === track)?.label ?? "Ambassador";
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export function formatEventDate(iso: string, timezone?: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      ...(timezone ? { timeZone: timezone } : {}),
    });
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export const EVENT_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  pending_review: "Waiting for approval",
  changes_requested: "Changes requested",
  published: "Live",
  completed: "Completed",
  rejected: "Not approved",
};

export function eventStatusLabel(status?: string | null) {
  if (!status) return "Draft";
  return EVENT_STATUS_LABELS[status] ?? status.replace(/_/g, " ");
}

export function formatEventTimeRange(startIso: string, endIso?: string | null, timezone?: string) {
  const opts: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "2-digit",
    ...(timezone ? { timeZone: timezone } : {}),
  };
  try {
    const start = new Date(startIso).toLocaleTimeString(undefined, opts);
    if (!endIso) return start;
    return `${start} to ${new Date(endIso).toLocaleTimeString(undefined, opts)}`;
  } catch {
    return "";
  }
}
