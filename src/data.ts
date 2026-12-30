import type { RoleItem, Stage, ValueItem } from "./types";

export const LANGS = [
  "English",
  "Spanish",
  "Portuguese (Brazil)",
  "French",
  "German",
  "Italian",
  "Polish",
  "Ukrainian",
  "Russian",
  "Arabic",
  "Hindi",
  "Chinese (Simplified)",
  "Japanese",
  "Korean",
  "Indonesian",
  "Turkish",
  "Swedish",
  "Norwegian Bokmål",
  "Danish",
  "Finnish",
  "Icelandic",
  "Dutch",
  "Czech",
  "Slovak",
  "Romanian",
  "Hungarian",
  "Greek",
  "Croatian",
  "Serbian",
  "Bulgarian",
  "Hebrew",
  "Vietnamese",
  "Thai",
  "Filipino",
  "Malay",
  "Bengali",
  "Urdu",
  "Persian",
  "Swahili",
];

export const RTL = new Set(["Arabic", "Hebrew", "Urdu", "Persian"]);

export const STARTERS = [
  "We're fighting right now. Help me calm it down.",
  "I keep chasing and they keep pulling away.",
  "I go quiet when things get tense.",
  "What do I want in a partner, and do I offer that myself?",
  "I just met someone and want to understand how I feel.",
  "Help me bring up money without a fight.",
  "We've lost the spark.",
  "Help me prepare one honest conversation.",
  "Help me understand what they meant.",
  "I want to listen without jumping in to fix it.",
  "I need some space and don't want it to feel like rejection.",
  "Someone I care about is having a low day. How can I support them?",
  "I feel like I do a lot more.",
  "I feel alone today.",
];

export const CHIP_DRAFTS: Record<string, string> = {
  argued: "We just argued. Help me calm it down and find a kinder way back.",
  heard: "I need to feel heard. Please stay with me before offering ideas.",
  life: "There's a big life talk I need help preparing for.",
};

export const TOOLS = [
  { id: "checkin", name: "Weekly Check-In", hint: "Review the week and current agreements", featured: true },
  { id: "meeting", name: "Couple Meeting", hint: "Shared turn-taking conversation", featured: true },
  { id: "values", name: "Guiding Values", hint: "The values we strive to live by", featured: true },
  { id: "decide", name: "How We Decide", hint: "Check a real decision against those values", featured: true },
  { id: "repair", name: "After-a-Fight Repair", hint: "A calm debrief after cooling down", featured: false },
  { id: "agreements", name: "Agreement Maker", hint: "A written agreement both people confirm", featured: false },
  { id: "letter", name: "Love Letter", hint: "Move from anger toward the softer feelings underneath", featured: false },
  { id: "spark", name: "Daily Spark", hint: "A daily question, private until both answer", featured: false },
  { id: "jar", name: "Appreciation Jar", hint: "Shared thank-you notes", featured: false },
  { id: "vision", name: "Vision", hint: "A picture of about five years, by life area", featured: false },
  { id: "ownership", name: "Ownership & Responsibilities", hint: "Who owns which household role", featured: false },
  { id: "energy", name: "Energy-Level Share", hint: "Each person's energy, with no score", featured: false },
  { id: "topics", name: "Eight Conversation Topics", hint: "One big conversation at a time", featured: false },
  { id: "journey", name: "Private journey", hint: "Five optional steps, starting with What I Want", featured: false },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];

export const JOURNEY_STEPS = [
  { n: 1, name: "What I Want", blurb: "Put what you are looking for into your own words." },
  { n: 2, name: "The Mirror", blurb: "See where you already live that, and where it is a stretch." },
  { n: 3, name: "The Pattern", blurb: "Name what you tend to do, as something you do, not who you are." },
  { n: 4, name: "The Practice", blurb: "Try one small habit for seven days. Missed days stay neutral." },
  { n: 5, name: "The Connection", blurb: "Bring the inner work into real contact, privately first." },
];

export const PRACTICES = [
  {
    id: "stress",
    name: "Stress-reducing conversation",
    body: "About 10 minutes each, talking only about stress outside the relationship. The listener understands and takes their side, and doesn't fix unless asked.",
  },
  {
    id: "thanks",
    name: "Name the trait behind the thanks",
    body: "One specific thank-you a day, tied to a quality you admire. Solo version: name one moment you respected how you showed up today.",
  },
  {
    id: "kiss",
    name: "Six-second kiss and a real parting",
    body: "Before you part, learn one real thing happening in your partner's day, and kiss for about six seconds. Solo version: pause and name one true thing about your own day.",
  },
  {
    id: "bid",
    name: "Turn toward one small bid",
    body: "Catch one small reach for connection each day, such as a sigh, a comment, or a photo, and meet it with curiosity.",
  },
  {
    id: "trigger",
    name: "Trigger check-in",
    body: "Once a day, when something stings, pause and note: What triggered me? What old belief did it touch? What would my steadier self say?",
  },
];

export const VISION_AREAS = [
  { id: "home", name: "Home and where we live" },
  { id: "love", name: "How we love and connect" },
  { id: "family", name: "Family and kids (optional)" },
  { id: "friends", name: "Friends and community" },
  { id: "work", name: "Work, purpose and money" },
  { id: "health", name: "Health, energy and lifestyle" },
  { id: "travel", name: "Travel, fun and adventures" },
];

export const EXAMPLE_VALUES: ValueItem[] = [
  { id: "v1", name: "Do Less", question: "Does this help us do less, rather than take on more?", example: true },
  { id: "v2", name: "Keep it Simple", question: "Does this keep it simple?", example: true },
  { id: "v3", name: "Quality", question: "Does this add quality to our life?", example: true },
  { id: "v4", name: "Lead By Example", question: "Does this fit how we want to lead by example?", example: true },
  { id: "v5", name: "Accumulated Wealth", question: "Does this help us build the wealth we want?", example: true },
  { id: "v6", name: "Do Good", question: "Are we doing good here?", example: true },
  { id: "v7", name: "Self-love", question: "Is this self-love?", example: true },
];

export const PATTERN_BANK = [
  { pattern: "Too little time together", question: "Does this give us more time and presence together?" },
  { pattern: "Avoiding conflict", question: "Can we talk honestly about this, including the hard parts?" },
  { pattern: "People-pleasing", question: "Are we choosing this for us, or to please others?" },
  { pattern: "Money kept separate or unspoken", question: "Are we both fully informed about the cost?" },
  { pattern: "Running on empty", question: "Does this leave room for rest and energy?" },
  { pattern: "Short-term choices", question: "Does this fit where we want to be in five years?" },
  { pattern: "Unequal load at home", question: "Is the work this creates shared fairly?" },
  { pattern: "Losing connection", question: "Does this bring us closer?" },
];

export const OPPOSITE_PATTERNS = [
  { pattern: "Taking on too much", area: "Do Less", question: "Does this help us do less, rather than take on more?" },
  { pattern: "Avoiding discomfort", area: "Stretch Ourselves", question: "Are we choosing this out of courage, or avoiding something hard?" },
  { pattern: "Overthinking", area: "Keep it Simple", question: "Does this keep it simple?" },
  { pattern: "Being impulsive", area: "Think It Through", question: "Have we looked at the real cost and the follow-through?" },
  { pattern: "Overspending", area: "Quality Over Quantity", question: "Does this add real quality to our life?" },
  { pattern: "Never enjoying what we have", area: "Enjoy What We've Built", question: "Are we being wise, or just afraid to spend on what matters?" },
  { pattern: "People-pleasing", area: "Choose for Us", question: "Are we doing this for us, or to please others?" },
  { pattern: "Staying isolated", area: "Do Good / Lead by Example", question: "Does this contribute, and match who we want to be?" },
  { pattern: "Avoiding hard talks", area: "Full Honesty", question: "Have we both said what we really think, including the hard parts?" },
  { pattern: "Running on empty", area: "Self-Love & Energy", question: "Does this leave us with energy and self-respect?" },
  { pattern: "Drifting financially", area: "Build Wealth", question: "Does this move us toward the financial freedom we want?" },
];

export const ROLE_GROUPS: { group: string; items: string[]; first?: boolean }[] = [
  {
    group: "Shown first",
    first: true,
    items: ["Cleaning", "Laundry", "Groceries", "Cooking", "Dishes", "Bills and budgeting", "Car", "Home maintenance", "Health"],
  },
  {
    group: "Home and outdoors",
    items: ["Breakfast", "Trash and recycling", "Lawn and garden", "Outside repairs", "Plumbing", "Pets"],
  },
  {
    group: "Admin and life",
    items: ["Taxes and insurance", "Travel planning", "Social calendar", "Gifts and birthdays", "Date nights"],
  },
  {
    group: "Kids and family",
    items: [
      "School drop-off and pick-up",
      "Kids' sports and activities",
      "Kids' doctor and dentist visits",
      "School communication and homework",
      "Kids' clothes and gear",
      "Bedtime routine",
      "Babysitters and playdates",
    ],
  },
];

export function defaultRoles(): RoleItem[] {
  const first = ROLE_GROUPS[0].items;
  return first.map((name, i) => ({
    id: "r" + i,
    name,
    group: "Shown first",
    owner: "unset" as const,
    example: true,
  }));
}

export const TOPICS = [
  { id: "trust", name: "Trust and commitment", qs: ["What helps you feel safe with me?", "Where do you want more reliability from us?", "What does commitment look like in ordinary days?"] },
  { id: "conflict", name: "Conflict", qs: ["What happens in you when we disagree?", "What repair helps you come back?", "What should we stop doing in a fight?"] },
  { id: "sex", name: "Sex and intimacy", qs: ["What helps you feel close, not just wanted?", "What is easy to say, and what is harder?", "How do we want to talk about desire and rest?"] },
  { id: "money", name: "Work and money", qs: ["What does enough look like for you?", "Where does money feel tender?", "How do we want work to fit the life we want?"] },
  { id: "family", name: "Family", qs: ["What family patterns do we want to keep?", "What do we want to do differently?", "How do we protect time for us?"] },
  { id: "fun", name: "Fun and adventure", qs: ["When did we last feel playful together?", "What kind of fun restores you?", "What small adventure could we try this month?"] },
  { id: "growth", name: "Growth and meaning", qs: ["What are you growing toward right now?", "Where do you want my support, and where do you want room?", "What gives your days meaning?"] },
  { id: "dreams", name: "Dreams", qs: ["What dream have you not said out loud lately?", "Where do our pictures of five years meet?", "What would help a dream feel shared?"] },
];

export const COUNTRIES: { id: string; name: string; lines: { name: string; detail: string }[] }[] = [
  {
    id: "SE",
    name: "Sweden",
    lines: [
      { name: "Emergency", detail: "112" },
      { name: "Kvinnofridslinjen", detail: "116 016 (older number 020-50 50 50)" },
      { name: "1177 Vårdguiden", detail: "1177 · healthcare guidance" },
      { name: "Mind Självmordslinjen", detail: "90101 · suicidal thoughts, 24/7" },
    ],
  },
  {
    id: "US",
    name: "United States",
    lines: [
      { name: "Emergency", detail: "911" },
      { name: "Suicide & Crisis Lifeline", detail: "988" },
      { name: "National Domestic Violence Hotline", detail: "1-800-799-7233" },
    ],
  },
  {
    id: "GB",
    name: "United Kingdom",
    lines: [
      { name: "Emergency", detail: "999 or 112" },
      { name: "Samaritans", detail: "116 123" },
      { name: "National Domestic Abuse Helpline", detail: "0808 2000 247" },
    ],
  },
  {
    id: "DE",
    name: "Germany",
    lines: [
      { name: "Emergency", detail: "112" },
      { name: "Telefonseelsorge", detail: "0800 111 0 111" },
      { name: "Hilfetelefon Gewalt gegen Frauen", detail: "116 016" },
    ],
  },
  {
    id: "FR",
    name: "France",
    lines: [
      { name: "Emergency", detail: "112" },
      { name: "3114 suicide prevention", detail: "3114" },
      { name: "Violences Femmes Info", detail: "3919" },
    ],
  },
  {
    id: "ES",
    name: "Spain",
    lines: [
      { name: "Emergency", detail: "112" },
      { name: "024 suicide support", detail: "024" },
      { name: "016 gender violence", detail: "016" },
    ],
  },
  {
    id: "OTHER",
    name: "Other / not listed",
    lines: [
      { name: "Emergency", detail: "112 or 911" },
      { name: "Find A Helpline", detail: "https://findahelpline.com" },
    ],
  },
];

export function startersFor(stage: Stage, brought: string): string[] {
  const pool = [...STARTERS];
  const prefer: string[] = [];
  if (stage === "solo" || stage === "dating" || brought === "dating" || brought === "myself") {
    prefer.push(
      "What do I want in a partner, and do I offer that myself?",
      "I just met someone and want to understand how I feel.",
      "I keep chasing and they keep pulling away.",
    );
  }
  if (stage === "building" || brought === "conflict") {
    prefer.push(
      "We're fighting right now. Help me calm it down.",
      "I feel like I do a lot more.",
      "Help me bring up money without a fight.",
    );
  }
  if (stage === "longterm" || brought === "closer") {
    prefer.push("We've lost the spark.", "Help me prepare one honest conversation.", "I go quiet when things get tense.");
  }
  if (brought === "decision") prefer.push("Help me bring up money without a fight.", "Help me prepare one honest conversation.");
  const ordered = [...prefer, ...pool.filter((s) => !prefer.includes(s))];
  return ordered;
}

export const SEASONS = [
  "Noticing each other",
  "Making room for hard talks",
  "Building ordinary rituals",
  "Repair after rupture",
  "Shared direction",
];
