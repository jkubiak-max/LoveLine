export type SlotKind = "felt" | "quilt" | "gloss" | "cu";
export type Slot = [string, SlotKind];

export type Theme = {
  id: string;
  name: string;
  who: "her" | "him";
  dark?: boolean;
  tray: string;
  ink: string;
  onTray: string;
  titleTray: string;
  acc: string;
  chrome: Slot;
  pulse: Slot;
  homePulse: Slot;
  chip: Slot;
  hero: Slot;
  cta: Slot;
  inv: Slot;
  act: Slot;
  cards: Slot[];
  pills: Slot[];
  icons?: Record<string, string>;
  ta?: string;
};

export type Stage =
  | "solo"
  | "dating"
  | "building"
  | "longterm"
  | "complicated"
  | "";

export type Brought =
  | "myself"
  | "conflict"
  | "closer"
  | "decision"
  | "dating"
  | "curious"
  | "";

export type Closeness = "reach" | "pull" | "peace" | "shut" | "unsure" | "";

export type Screen =
  | "home"
  | "chat"
  | "together"
  | "couple"
  | "journey"
  | "tools"
  | "settings"
  | "privacy"
  | "terms"
  | "journey-step"
  | "tool";

export type PortraitId = "woman" | "man";

export type ChatMsg = {
  id: string;
  from: "me" | "them" | "partner";
  text: string;
  photo?: string;
  safety?: boolean;
  saved?: boolean;
};

export type Agreement = {
  id: string;
  text: string;
  status: "draft" | "waiting" | "agreed";
  note?: string;
  mine: boolean;
  partner: boolean;
};

export type Recap = {
  id: string;
  date: string;
  topic: string;
  youSaid: string;
  partnerSaid: string;
  agreed: string;
  open: string;
  status: "draft" | "waiting" | "agreed";
  mine: boolean;
  partner: boolean;
};

export type ValueItem = {
  id: string;
  name: string;
  question: string;
  example: boolean;
};

export type RoleItem = {
  id: string;
  name: string;
  group: string;
  owner: "me" | "partner" | "both" | "unset";
  example: boolean;
};

export type JourneyState = {
  step: number;
  want: string;
  qualities: { text: string; live: string; stretch: string }[];
  practiceQuality: string;
  patternDraft: string;
  patternApproved: string;
  practice: string;
  practiceDays: (boolean | null)[];
  connection: string;
  connectionShared: boolean;
};

export type AppState = {
  ageOk: boolean;
  aiNoticeOk: boolean;
  consentSensitive: boolean | null;
  themeId: string;
  mode: "light" | "dark";
  iconSet: "charms" | "watch" | "cufflinks";
  metal: "silver" | "gold";
  portrait: PortraitId;
  lookChosen: boolean;
  sound: boolean;
  haptic: boolean;
  lang: string;
  country: string;
  signedIn: boolean;
  paired: boolean;
  partnerName: string;
  safetyPause: boolean;
  onboardingDone: boolean;
  stage: Stage;
  brought: Brought;
  closeness: Closeness;
  chat: ChatMsg[];
  coupleChat: ChatMsg[];
  coupleTurn: "me" | "partner";
  couplePaused: boolean;
  journey: JourneyState;
  visionSolo: { life: string; partner: string; self: string };
  visionCouple: Record<string, string>;
  visionExamplesHidden: string[];
  values: ValueItem[];
  valuesBuilt: boolean;
  ownership: RoleItem[];
  agreements: Agreement[];
  recaps: Recap[];
  jar: string[];
  sparkMine: string;
  sparkPartner: string;
  heart: string;
  energyMine: number | null;
  energyPartner: number | null;
  energyShare: boolean;
  pies: { p: string; i: string; e: string; s: string };
  checkinNeed: string;
  weekly: { week: string; agreements: string; practice: string };
  letter: string;
  advice: { id: string; text: string; note: string }[];
  memory: string[];
  dates: { id: string; title: string; date: string }[];
  rhythmHidden: string[];
  challengeDay: number;
  rating: number;
};
