import { EXAMPLE_VALUES, defaultRoles } from "./data";
import type { AppState, ChatMsg, JourneyState } from "./types";

const KEY = "loveline-prototype-v2";

export function emptyJourney(): JourneyState {
  return {
    step: 1,
    want: "",
    qualities: [],
    practiceQuality: "",
    patternDraft: "",
    patternApproved: "",
    practice: "",
    practiceDays: [null, null, null, null, null, null, null],
    connection: "",
    connectionShared: false,
  };
}

export function defaultState(): AppState {
  return {
    ageOk: false,
    aiNoticeOk: false,
    consentSensitive: null,
    themeId: "sand",
    mode: "light",
    iconSet: "charms",
    metal: "gold",
    portrait: "woman",
    lookChosen: false,
    sound: true,
    haptic: true,
    lang: "English",
    country: "SE",
    signedIn: false,
    paired: false,
    partnerName: "Alex",
    safetyPause: false,
    onboardingDone: false,
    stage: "",
    brought: "",
    closeness: "",
    chat: [
      {
        id: "welcome",
        from: "them",
        text: "I'm here. You can say anything that's on your mind, or tap a starter if you want a way in. Private first. Together by choice.",
      },
    ],
    coupleChat: [
      {
        id: "c0",
        from: "them",
        text: "Welcome to your shared space. Take turns, and I'll keep it fair. What's on your minds today?",
      },
    ],
    coupleTurn: "me",
    couplePaused: false,
    journey: emptyJourney(),
    visionSolo: { life: "", partner: "", self: "" },
    visionCouple: {},
    visionExamplesHidden: [],
    values: EXAMPLE_VALUES.map((v) => ({ ...v })),
    valuesBuilt: false,
    ownership: defaultRoles(),
    agreements: [
      {
        id: "a1",
        text: "Phones away at dinner",
        status: "agreed",
        note: "Evenings felt scattered.",
        mine: true,
        partner: true,
      },
    ],
    recaps: [],
    jar: ["Thank you for making coffee this morning."],
    sparkMine: "",
    sparkPartner: "",
    heart: "",
    energyMine: null,
    energyPartner: null,
    energyShare: false,
    pies: { p: "", i: "", e: "", s: "" },
    checkinNeed: "",
    weekly: { week: "", agreements: "", practice: "" },
    letter: "",
    advice: [],
    memory: [],
    dates: [
      { id: "d1", title: "Our anniversary", date: "2027-02-14" },
      { id: "d2", title: "Partner's birthday", date: "2027-04-03" },
    ],
    rhythmHidden: [],
    challengeDay: 2,
    rating: 7,
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) } as AppState;
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState) {
  const slim = {
    ...state,
    chat: state.chat.map(({ photo, ...rest }) => rest),
    coupleChat: state.coupleChat.map(({ photo, ...rest }) => rest),
  };
  localStorage.setItem(KEY, JSON.stringify(slim));
}

export function clearState() {
  localStorage.removeItem(KEY);
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function msg(from: ChatMsg["from"], text: string, safety = false): ChatMsg {
  return { id: uid(), from, text, safety };
}
