import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { coachReply, coupleCoach, isSafety, wording } from "./coach";
import {
  CHIP_DRAFTS,
  COUNTRIES,
  EXAMPLE_VALUES,
  JOURNEY_STEPS,
  LANGS,
  OPPOSITE_PATTERNS,
  PATTERN_BANK,
  PRACTICES,
  ROLE_GROUPS,
  RTL,
  SEASONS,
  TOOLS,
  TOPICS,
  VISION_AREAS,
  startersFor,
  type ToolId,
} from "./data";
import { prepareFleece } from "./fleece";
import { COLOR_THEMES, applyLookVars, resolveTheme, swatchPair, trayUrl, type IconSet, type Metal, type Mode } from "./look";
import { clearState, loadState, msg, saveState, uid } from "./store";
import type { AppState, Brought, ChatMsg, Closeness, PortraitId, Recap, Stage } from "./types";

const PORTRAITS: { id: PortraitId; src: string; label: string }[] = [
  { id: "woman", src: "/assets/portraits/woman.jpg", label: "Portrait one" },
  { id: "man", src: "/assets/portraits/man.jpg", label: "Portrait two" },
];

function portraitSrc(id: PortraitId) {
  return PORTRAITS.find((p) => p.id === id)?.src || PORTRAITS[0].src;
}

function otherPortrait(id: PortraitId): PortraitId {
  return id === "woman" ? "man" : "woman";
}
import { Example, Icon, Plate, Press, Sheet, useToast } from "./ui";

type View =
  | "home"
  | "chat"
  | "together"
  | "couple"
  | "journey"
  | "tools"
  | "settings"
  | "privacy"
  | "terms"
  | "step"
  | "tool";

type SheetKind = null | "help" | "share" | "wording" | "invite" | "recap" | "look";

const STAGE_OPTS: { id: Stage; label: string }[] = [
  { id: "solo", label: "Solo / Single" },
  { id: "dating", label: "Early dating" },
  { id: "building", label: "Building together (1–5 years)" },
  { id: "longterm", label: "Long-term (5+ years)" },
  { id: "complicated", label: "It's complicated" },
];
const BROUGHT_OPTS: { id: Brought; label: string }[] = [
  { id: "myself", label: "Understand myself" },
  { id: "conflict", label: "A conflict" },
  { id: "closer", label: "Feel closer" },
  { id: "decision", label: "A big decision" },
  { id: "dating", label: "Dating" },
  { id: "curious", label: "Just curious" },
];
const CLOSE_OPTS: { id: Closeness; label: string }[] = [
  { id: "reach", label: "Reach out more" },
  { id: "pull", label: "Pull back" },
  { id: "peace", label: "Keep the peace" },
  { id: "shut", label: "Shut down" },
  { id: "unsure", label: "Not sure" },
];

export default function App() {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<AppState>(() => loadState());
  const [view, setView] = useState<View>("home");
  const [tool, setTool] = useState<ToolId>("checkin");
  const [step, setStep] = useState(1);
  const [dash, setDash] = useState<"private" | "shared">("private");
  const [draft, setDraft] = useState("");
  const [coupleDraft, setCoupleDraft] = useState("");
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [dockUp, setDockUp] = useState(false);
  const [cover, setCover] = useState(false);
  const [moreStarters, setMoreStarters] = useState(false);
  const [onboardStep, setOnboardStep] = useState(0);
  const [hiddenEx, setHiddenEx] = useState<Record<string, boolean>>({});
  const [shareText, setShareText] = useState("");
  const [wordSrc, setWordSrc] = useState("");
  const [topicId, setTopicId] = useState<string | null>(null);
  const [decideQ, setDecideQ] = useState("Buying a car");
  const [decideAns, setDecideAns] = useState<Record<string, string>>({});
  const [repair, setRepair] = useState({ happened: "", touched: "", owns: "", next: "" });
  const [recapDraft, setRecapDraft] = useState<Recap | null>(null);
  const [trayBg, setTrayBg] = useState("");
  const appRef = useRef<HTMLDivElement>(null);
  const { toast, setToast } = useToast();

  const look = useMemo(() => resolveTheme(state.themeId, state.mode), [state.themeId, state.mode]);
  const theme = look.theme;
  const starters = startersFor(state.stage, state.brought);
  const shownStarters = moreStarters ? starters : starters.slice(0, 5);
  const chatMode = view === "chat" || view === "couple";

  const patch = (partial: Partial<AppState> | ((s: AppState) => AppState)) => {
    setState((prev) => {
      const next = typeof partial === "function" ? partial(prev) : { ...prev, ...partial };
      if (next.consentSensitive === false) {
        saveState({ ...next, chat: defaultChat() });
      } else {
        saveState(next);
      }
      return next;
    });
  };

  useEffect(() => {
    prepareFleece().then(() => setReady(true));
  }, []);

  useEffect(() => {
    let live = true;
    trayUrl(look.trayKey, look.darkenTray).then((url) => {
      if (live) setTrayBg(url);
    });
    return () => {
      live = false;
    };
  }, [look.trayKey, look.darkenTray]);

  useEffect(() => {
    if (!appRef.current || !trayBg) return;
    applyLookVars(appRef.current, theme, trayBg, state.iconSet);
    document.documentElement.dir = RTL.has(state.lang) ? "rtl" : "ltr";
    document.documentElement.lang = state.lang === "English" ? "en" : "en";
  }, [ready, theme, trayBg, state.iconSet, state.lang]);

  useEffect(() => {
    if (!chatMode) setDockUp(false);
  }, [chatMode]);

  const go = (v: View) => {
    setView(v);
    setSheet(null);
    setDockUp(false);
  };

  const openTool = (id: ToolId) => {
    if (id === "meeting") {
      go("couple");
      return;
    }
    if (id === "journey") {
      setStep(Math.min(state.journey.step, 5));
      go("step");
      return;
    }
    setTool(id);
    go("tool");
  };

  const sendMain = (text: string, photo?: string) => {
    const t = text.trim();
    if (!t && !photo) return;
    const line = t || "Photo";
    const reply = coachReply(photo && !t ? "I added a photo. What should I notice?" : line, state.chat.length);
    patch((s) => ({
      ...s,
      chat: [...s.chat, { ...msg("me", line), photo }, msg("them", reply.text, reply.safety)],
    }));
    setDraft("");
  };

  const sendCouple = (text: string, photo?: string) => {
    const t = text.trim();
    if (state.safetyPause) {
      setToast("Not shared: Safety Pause is on");
      return;
    }
    if ((!t && !photo) || state.couplePaused) return;
    const from = state.coupleTurn === "me" ? "me" : "partner";
    const line = t || "Photo";
    const reply = coupleCoach(line);
    patch((s) => ({
      ...s,
      coupleChat: [...s.coupleChat, { ...msg(from, line), photo }, msg("them", reply.text, reply.safety)],
      coupleTurn: s.coupleTurn === "me" ? "partner" : "me",
    }));
    setCoupleDraft("");
  };

  if (cover) {
    return (
      <div className="cover">
        <div style={{ fontSize: 42 }}>18°</div>
        <b>Mostly cloudy</b>
        <span>Tuesday</span>
        <button type="button" onClick={() => setCover(false)} style={{ marginTop: 24, opacity: 0.35 }}>
          ·
        </button>
      </div>
    );
  }

  if (!ready) return <div className="loading">Love Line</div>;

  const icon = (name: string, className = "ico") => (
    <Icon iconSet={state.iconSet} metal={state.metal} gem={look.gem} name={name} className={className} />
  );

  const press = {
    theme,
    sound: state.sound,
    haptic: state.haptic,
    charmSound: state.iconSet === "charms",
  };

  const gate = !state.ageOk
    ? "age"
    : !state.aiNoticeOk
      ? "ai"
      : state.consentSensitive === null
        ? "consent"
        : !state.lookChosen
          ? "look"
          : null;

  return (
    <div className="shell">
      <aside className="sidebar">
        <h2>Love Line</h2>
        <p>Private first. Together by choice.</p>
        <button type="button" onClick={() => go("chat")}>
          Main chat
        </button>
        <div className="starters">
          {shownStarters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setDraft(s);
                go("chat");
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setMoreStarters((v) => !v)}>
          {moreStarters ? "See fewer" : "See more"}
        </button>
        {TOOLS.filter((t) => t.featured).map((t) => (
          <button key={t.id} type="button" onClick={() => openTool(t.id)}>
            {t.name}
          </button>
        ))}
        <button type="button" onClick={() => go("tools")}>
          All tools
        </button>
        <button type="button" onClick={() => go("settings")}>
          Settings
        </button>
      </aside>

      <div
        ref={appRef}
        className={`app ${chatMode ? "chatmode" : ""} ${dockUp ? "dockup" : ""} ${state.safetyPause ? "paused" : ""}`}
        id="app"
      >
        <Plate theme={theme} shape="bar" className="top">
          <button type="button" className="press" onClick={() => go("home")} style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
            {icon("logo", "ico logo")}
            <span className={`brand ${state.iconSet} ${state.metal}`}>Love Line</span>
          </button>
          <Press {...press} shape="round" className="rb" ariaLabel="Help" onClick={() => setSheet("help")}>
            ?
          </Press>
          <Press {...press} shape="round" className="rb" ariaLabel="Settings" onClick={() => go("settings")}>
            ⚙
          </Press>
        </Plate>

        <main className={`view ${chatMode ? "chat" : ""}`}>
          {view === "home" && (
            <Home
              state={state}
              theme={theme}
              press={press}
              icon={icon}
              onTalk={() => go("chat")}
              onChip={(k) => {
                if (k === "together") {
                  go("together");
                  return;
                }
                setDraft(CHIP_DRAFTS[k] || "");
                go("chat");
              }}
              onInvite={() => setSheet("invite")}
              onTools={() => go("tools")}
              onJourney={() => {
                setStep(Math.min(state.journey.step, 5));
                go("step");
              }}
              onLook={() => go("settings")}
            />
          )}
          {view === "chat" && (
            <ChatPane
              title="Love Line"
              subtitle="One open conversation"
              messages={state.chat}
              draft={draft}
              setDraft={setDraft}
              onSend={(photo) => sendMain(draft, photo)}
              starters={shownStarters}
              more={moreStarters}
              onMore={() => setMoreStarters((v) => !v)}
              onStarter={(s) => setDraft(s)}
              theme={theme}
              press={press}
              icon={icon}
              state={state}
              patch={patch}
              onboardStep={onboardStep}
              setOnboardStep={setOnboardStep}
              onSave={(text) => {
                if (state.consentSensitive === false) {
                  setToast("Saving needs sensitive-data consent");
                  return;
                }
                patch((s) => ({ ...s, advice: [...s.advice, { id: uid(), text, note: "" }] }));
                setToast("Saved privately");
              }}
              onUse={(text) => {
                setWordSrc(text);
                setSheet("wording");
              }}
              onShare={(text) => {
                if (state.safetyPause) {
                  setToast("Not shared: Safety Pause is on");
                  return;
                }
                setShareText(text);
                setSheet("share");
              }}
              onTools={() => go("tools")}
              onHelp={() => setSheet("help")}
            />
          )}
          {view === "together" && (
            <Together state={state} theme={theme} press={press} icon={icon} onCouple={() => go("couple")} onTool={openTool} onInvite={() => setSheet("invite")} />
          )}
          {view === "couple" && (
            <CouplePane
              state={state}
              theme={theme}
              press={press}
              icon={icon}
              draft={coupleDraft}
              setDraft={setCoupleDraft}
              onSend={(photo) => sendCouple(coupleDraft, photo)}
              topicId={topicId}
              onPause={() => patch({ couplePaused: !state.couplePaused })}
              onSkip={() => patch({ coupleTurn: state.coupleTurn === "me" ? "partner" : "me" })}
              onEnd={() => {
                if (state.safetyPause) {
                  setToast("Not shared: Safety Pause is on");
                  return;
                }
                setRecapDraft({
                  id: uid(),
                  date: new Date().toISOString().slice(0, 10),
                  topic: topicId ? TOPICS.find((t) => t.id === topicId)?.name || "Couple conversation" : "Couple Meeting",
                  youSaid: "",
                  partnerSaid: "",
                  agreed: "",
                  open: "",
                  status: "draft",
                  mine: false,
                  partner: false,
                });
                setSheet("recap");
              }}
              onTools={() => go("tools")}
            />
          )}
          {view === "journey" && (
            <JourneyDash
              state={state}
              theme={theme}
              press={press}
              dash={dash}
              setDash={setDash}
              onStep={(n) => {
                setStep(n);
                go("step");
              }}
              onTool={openTool}
              patch={patch}
            />
          )}
          {view === "step" && (
            <JourneyStep
              state={state}
              theme={theme}
              press={press}
              step={step}
              hiddenEx={hiddenEx}
              setHiddenEx={setHiddenEx}
              patch={patch}
              onBack={() => go("journey")}
              onHelp={() => setSheet("help")}
              onShare={(text) => {
                if (state.safetyPause) {
                  setToast("Not shared: Safety Pause is on");
                  return;
                }
                setShareText(text);
                setSheet("share");
              }}
              onNext={() => setStep((n) => Math.min(5, n + 1))}
            />
          )}
          {view === "tools" && <ToolsTray theme={theme} press={press} onOpen={openTool} onBack={() => go("home")} />}
          {view === "tool" && (
            <ToolScreen
              id={tool}
              state={state}
              theme={theme}
              press={press}
              patch={patch}
              hiddenEx={hiddenEx}
              setHiddenEx={setHiddenEx}
              decideQ={decideQ}
              setDecideQ={setDecideQ}
              decideAns={decideAns}
              setDecideAns={setDecideAns}
              repair={repair}
              setRepair={setRepair}
              topicId={topicId}
              setTopicId={setTopicId}
              onBack={() => go("tools")}
              onCouple={(id) => {
                setTopicId(id || null);
                go("couple");
              }}
              onShare={(text) => {
                if (state.safetyPause) {
                  setToast("Not shared: Safety Pause is on");
                  return;
                }
                setShareText(text);
                setSheet("share");
              }}
              onOpenTool={openTool}
              setToast={setToast}
            />
          )}
          {view === "settings" && (
            <Settings
              state={state}
              theme={theme}
              press={press}
              patch={patch}
              trayBg={trayBg}
              onPrivacy={() => go("privacy")}
              onTerms={() => go("terms")}
              onDownload={() => {
                const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "love-line-my-data.json";
                a.click();
              }}
              onDelete={() => {
                clearState();
                setState(loadState());
                go("home");
                setToast("Local prototype data deleted");
              }}
            />
          )}
          {view === "privacy" && <Legal title="Privacy" onBack={() => go("settings")} />}
          {view === "terms" && <Legal title="Terms" onBack={() => go("settings")} />}
        </main>

        <div className="dockscrim" onClick={() => setDockUp(false)} />
        <button className="dockpull" type="button" aria-label="Show or hide menu" onClick={() => setDockUp((v) => !v)}>
          <span>Menu</span>
          <i />
        </button>
        {state.safetyPause && <div className="pausebanner">Safety Pause is on. Sharing is blocked.</div>}
        <Plate theme={theme} shape="dock" className="dock">
          {(
            [
              ["home", "Home", "d1"],
              ["chat", "Talk", "d2"],
              ["together", "Together", "d3"],
              ["journey", "Journey", "d4"],
            ] as const
          ).map(([id, label, ic]) => (
            <button key={id} type="button" className={`tab press ${view === id || (id === "chat" && view === "chat") ? "on" : ""}`} onClick={() => go(id)}>
              {view === id || (id === "chat" && view === "chat") ? <span className="fl bg" style={{ background: theme.act[0] }} /> : null}
              {icon(ic)}
              <span>{label}</span>
            </button>
          ))}
        </Plate>

        {gate && (
          <div className="gate">
            <Plate theme={theme} shape="sheet" className="sheet" style={{ position: "relative", left: 0, right: 0, bottom: 0, maxHeight: "90%" }}>
              {gate === "age" && (
                <>
                  <h2>Confirm you are 18 or older</h2>
                  <p className="muted">Love Line talks about dating, intimacy, and conflict. It is for adults.</p>
                  <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => patch({ ageOk: true })}>
                    I am 18 or older
                  </Press>
                </>
              )}
              {gate === "ai" && (
                <>
                  <h2>An AI reflection tool</h2>
                  <p className="muted">
                    Love Line is an AI reflection tool. It is not therapy, medical care, or emergency help. If you are in danger, use the help sheet or local emergency services.
                  </p>
                  <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => patch({ aiNoticeOk: true })}>
                    I understand
                  </Press>
                </>
              )}
              {gate === "consent" && (
                <>
                  <h2>Sensitive conversations</h2>
                  <p className="placeholder">Placeholder legal copy. Final consent wording stays with the owners.</p>
                  <p className="muted">
                    Relationship chats can include intimate, health, or safety details. This choice is separate from any Terms. You can withdraw it later in Settings.
                  </p>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={false}
                      onChange={(e) => {
                        if (e.target.checked) patch({ consentSensitive: true });
                      }}
                    />
                    I consent to Love Line saving and processing sensitive chat content on this device for this prototype.
                  </label>
                  <Press {...press} shape="pill" slot={theme.chrome} className="pill" onClick={() => patch({ consentSensitive: false })}>
                    Continue without saving chats
                  </Press>
                </>
              )}
              {gate === "look" && (
                <LookPicker state={state} theme={theme} press={press} patch={patch} onDone={() => patch({ lookChosen: true })} />
              )}
            </Plate>
          </div>
        )}

        {sheet === "help" && (
          <Sheet theme={theme} title="Resources & safety" onClose={() => setSheet(null)}>
            <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => setCover(true)}>
              Quick Exit
            </Press>
            <label className="check">
              <input type="checkbox" checked={state.safetyPause} onChange={(e) => patch({ safetyPause: e.target.checked })} />
              Safety Pause. Sharing stays blocked, and your partner is not notified.
            </label>
            <label className="lbl">Country</label>
            <select className="field" value={state.country} onChange={(e) => patch({ country: e.target.value })}>
              {COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {(COUNTRIES.find((c) => c.id === state.country) || COUNTRIES[COUNTRIES.length - 1]).lines.map((l) => (
              <div key={l.name} className="srow">
                <span className="grow">
                  {l.name}
                  <small>{l.detail}</small>
                </span>
              </div>
            ))}
            <p className="muted">Help lines are a prototype list. Always use local emergency services if you are in danger.</p>
          </Sheet>
        )}
        {sheet === "share" && (
          <Sheet theme={theme} title="Bring it to my partner" onClose={() => setSheet(null)}>
            <p className="muted">Only what you choose to share goes to the shared space. Your solo chats are never shown to your partner.</p>
            {state.safetyPause ? (
              <p>Safety Pause is on. Sharing is blocked.</p>
            ) : (
              <>
                <textarea className="field" rows={5} value={shareText} onChange={(e) => setShareText(e.target.value)} />
                <Press
                  {...press}
                  shape="cta"
                  slot={theme.cta}
                  className="cta"
                  onClick={() => {
                    if (!state.paired) {
                      setToast("Pair first to share");
                      return;
                    }
                    patch((s) => ({
                      ...s,
                      coupleChat: [...s.coupleChat, msg("me", shareText)],
                    }));
                    setSheet(null);
                    setToast("Shared after review");
                  }}
                >
                  Share
                </Press>
              </>
            )}
          </Sheet>
        )}
        {sheet === "wording" && (
          <Sheet theme={theme} title="Use this" onClose={() => setSheet(null)}>
            {(["Gentle", "Direct", "Warm & short"] as const).map((tone) => (
              <button key={tone} type="button" className="srow" onClick={() => { setDraft(wording(wordSrc, tone)); setSheet(null); go("chat"); }}>
                <span className="grow">
                  {tone}
                  <small>{wording(wordSrc, tone)}</small>
                </span>
              </button>
            ))}
          </Sheet>
        )}
        {sheet === "invite" && (
          <Sheet theme={theme} title="Partner pulse" onClose={() => setSheet(null)}>
            <p className="muted">Prototype pairing. No real invite is sent.</p>
            <div className="srow">Invite code <span className="grow" /> LL-2048</div>
            <Press
              {...press}
              shape="cta"
              slot={theme.cta}
              className="cta"
              onClick={() => {
                patch({ paired: true, partnerName: "Alex" });
                setSheet(null);
                setToast("Paired with Alex for this prototype");
              }}
            >
              Pair with demo partner
            </Press>
          </Sheet>
        )}
        {sheet === "recap" && recapDraft && (
          <Sheet theme={theme} title="Conversation recap" onClose={() => setSheet(null)}>
            <p className="muted">A short note, not the raw chat. It stays a draft until both people confirm.</p>
            <input className="field" value={recapDraft.topic} onChange={(e) => setRecapDraft({ ...recapDraft, topic: e.target.value })} />
            <textarea className="field" placeholder="What you said" value={recapDraft.youSaid} onChange={(e) => setRecapDraft({ ...recapDraft, youSaid: e.target.value })} />
            <textarea className="field" placeholder="What your partner said" value={recapDraft.partnerSaid} onChange={(e) => setRecapDraft({ ...recapDraft, partnerSaid: e.target.value })} />
            <textarea className="field" placeholder="What we agreed" value={recapDraft.agreed} onChange={(e) => setRecapDraft({ ...recapDraft, agreed: e.target.value })} />
            <textarea className="field" placeholder="What is still open" value={recapDraft.open} onChange={(e) => setRecapDraft({ ...recapDraft, open: e.target.value })} />
            <Press
              {...press}
              shape="cta"
              slot={theme.cta}
              className="cta"
              onClick={() => {
                patch((s) => ({
                  ...s,
                  recaps: [...s.recaps, { ...recapDraft, status: "waiting", mine: true }],
                }));
                setSheet(null);
                setToast("Recap waiting for partner");
              }}
            >
              Save and confirm mine
            </Press>
          </Sheet>
        )}
        <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>
      </div>
    </div>
  );
}

function defaultChat(): ChatMsg[] {
  return [
    {
      id: "welcome",
      from: "them",
      text: "I'm here. You can say anything that's on your mind, or tap a starter if you want a way in. Private first. Together by choice.",
    },
  ];
}

type PressBits = { theme: AppState extends never ? never : ReturnType<typeof resolveTheme>["theme"]; sound: boolean; haptic: boolean; charmSound: boolean };

function Home({
  state,
  theme,
  press,
  icon,
  onTalk,
  onChip,
  onInvite,
  onTools,
  onJourney,
  onLook,
}: {
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  icon: (n: string, c?: string) => ReactNode;
  onTalk: () => void;
  onChip: (k: string) => void;
  onInvite: () => void;
  onTools: () => void;
  onJourney: () => void;
  onLook: () => void;
}) {
  return (
    <div>
      <p className="promise">Private first. Together by choice.</p>
      <Plate theme={theme} shape="hero" slot={theme.hero} className="hero">
        <h1>
          Talk it out.
          <br />
          <em>Together</em> or on
          <br />
          your own.
        </h1>
        <p>Find the words for the hard and soft moments. Private by default. Guest chat works without signing in.</p>
        <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={onTalk}>
          Start talking →
        </Press>
      </Plate>
      <Plate theme={theme} shape="strip" slot={theme.homePulse} className="strip">
        {icon("pulse")}
        <div className="t">
          <b>Partner pulse</b>
          <span>{state.paired ? `Paired with ${state.partnerName}` : "Invite your partner"}</span>
        </div>
        <Press {...press} shape="small" slot={theme.inv} className="sm" onClick={onInvite}>
          {state.paired ? "Paired" : "Invite"}
        </Press>
      </Plate>
      <div className="h2">What's on your mind?</div>
      <div className="pills">
        <Press {...press} shape="pill" slot={theme.pills[0]} className="pill" onClick={() => onChip("argued")}>
          We just argued
        </Press>
        <Press {...press} shape="pill" slot={theme.pills[1]} className="pill" onClick={() => onChip("heard")}>
          Need to feel heard
        </Press>
        <Press {...press} shape="pill" slot={theme.pills[2]} className="pill" onClick={() => onChip("life")}>
          Big life talk
        </Press>
        <Press {...press} shape="pill" slot={theme.pills[3]} className="pill" onClick={() => onChip("together")}>
          Talk together
        </Press>
      </div>
      <Press {...press} shape="row" className="row" onClick={onJourney} style={{ marginTop: 12 }}>
        {icon("spark")}
        <span className="grow">
          Private journey
          <small>Optional. Five steps, starting with What I Want. Never required.</small>
        </span>
      </Press>
      <Press {...press} shape="row" className="row" onClick={onTools}>
        {icon("clasp")}
        <span className="grow">
          Tools tray
          <small>Weekly Check-In, Couple Meeting, Guiding Values, How We Decide, and more</small>
        </span>
      </Press>
      <Press {...press} shape="row" className="row" onClick={onLook}>
        {icon("key")}
        <span className="grow">
          Color theme and icons
          <small>A visual style choice. Change it any time in Settings.</small>
        </span>
      </Press>
    </div>
  );
}

function Composer({
  draft,
  setDraft,
  placeholder,
  starters,
  saved,
  onSend,
  onTools,
  press,
  mic,
}: {
  draft: string;
  setDraft: (v: string) => void;
  placeholder: string;
  starters: string[];
  saved: string[];
  onSend: (photo?: string) => void;
  onTools: () => void;
  press: PressBits;
  mic?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<"menu" | "starters" | "saved">("menu");
  const fileRef = useRef<HTMLInputElement>(null);
  const addPhoto = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onSend(reader.result);
      setOpen(false);
      setPick("menu");
    };
    reader.readAsDataURL(file);
  };
  return (
    <form
      className="comp"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      {open && (
        <div className="addmenu">
          {pick === "menu" && (
            <>
              <button type="button" onClick={() => fileRef.current?.click()}>Photo</button>
              <button type="button" onClick={() => setPick("starters")}>Starter topic</button>
              <button type="button" onClick={() => setPick("saved")}>Saved item or tool</button>
            </>
          )}
          {pick === "starters" &&
            (starters.length ? starters.slice(0, 4) : ["Help me prepare one honest conversation."]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setDraft(s);
                  setOpen(false);
                  setPick("menu");
                }}
              >
                {s}
              </button>
            ))}
          {pick === "saved" && (
            <>
              {saved.slice(-3).map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => {
                    setDraft(text);
                    setOpen(false);
                    setPick("menu");
                  }}
                >
                  {text}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setPick("menu");
                  onTools();
                }}
              >
                Open tools
              </button>
            </>
          )}
        </div>
      )}
      <button
        type="button"
        className="plus press"
        aria-label="Add content"
        onClick={() => {
          setOpen((v) => !v);
          setPick("menu");
        }}
      >
        +
      </button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => addPhoto(e.target.files?.[0])} />
      <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} />
      {mic && (
        <Press {...press} shape="round" className="rb" ariaLabel="Dictation" onClick={() => setDraft(draft || "I want to talk about how this week felt.")}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>
        </Press>
      )}
      <button type="submit" className="send press" aria-label="Send">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3.4 11.2 20.2 4.2c.7-.3 1.4.4 1.1 1.1l-7 16.8c-.3.8-1.5.7-1.7-.1l-1.8-6.3-6.3-1.8c-.8-.2-.9-1.4-.1-1.7Z" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M10.8 14.7 20.4 5.2" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
    </form>
  );
}

function ChatPane({
  title,
  subtitle,
  messages,
  draft,
  setDraft,
  onSend,
  starters,
  more,
  onMore,
  onStarter,
  theme,
  press,
  icon,
  state,
  patch,
  onboardStep,
  setOnboardStep,
  onSave,
  onUse,
  onShare,
  onTools,
  onHelp,
}: {
  title: string;
  subtitle: string;
  messages: ChatMsg[];
  draft: string;
  setDraft: (v: string) => void;
  onSend: (photo?: string) => void;
  starters: string[];
  more: boolean;
  onMore: () => void;
  onStarter: (s: string) => void;
  theme: PressBits["theme"];
  press: PressBits;
  icon: (n: string, c?: string) => ReactNode;
  state: AppState;
  patch: (p: Partial<AppState> | ((s: AppState) => AppState)) => void;
  onboardStep: number;
  setOnboardStep: (n: number) => void;
  onSave: (t: string) => void;
  onUse: (t: string) => void;
  onShare: (t: string) => void;
  onTools: () => void;
  onHelp: () => void;
}) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);
  return (
    <>
      <div className="chatmeta">{subtitle} · private</div>
      {!state.onboardingDone && (
        <Plate theme={theme} shape="panel" className="panel">
          <span className="private">Optional · skippable</span>
          {onboardStep === 0 && (
            <>
              <h3>Where are you right now?</h3>
              <div className="wrapf">
                {STAGE_OPTS.map((o) => (
                  <Press key={o.id} {...press} shape="small" className="tag" onClick={() => { patch({ stage: o.id }); setOnboardStep(1); }}>
                    {o.label}
                  </Press>
                ))}
              </div>
            </>
          )}
          {onboardStep === 1 && (
            <>
              <h3>What brought you here today?</h3>
              <div className="wrapf">
                {BROUGHT_OPTS.map((o) => (
                  <Press key={o.id} {...press} shape="small" className="tag" onClick={() => { patch({ brought: o.id }); setOnboardStep(2); }}>
                    {o.label}
                  </Press>
                ))}
              </div>
            </>
          )}
          {onboardStep === 2 && (
            <>
              <h3>When closeness feels uncertain, what do you tend to do?</h3>
              <p className="muted">Optional. Stored as a private hint, never shown back as a label.</p>
              <div className="wrapf">
                {CLOSE_OPTS.map((o) => (
                  <Press key={o.id} {...press} shape="small" className="tag" onClick={() => { patch({ closeness: o.id, onboardingDone: true }); }}>
                    {o.label}
                  </Press>
                ))}
              </div>
            </>
          )}
          <Press {...press} shape="small" className="sm" onClick={() => patch({ onboardingDone: true })}>
            Skip
          </Press>
        </Plate>
      )}
      <div className="msgs">
        {messages.map((m) => (
          <div key={m.id} className={`msgrow ${m.from}`}>
            {m.from === "me" ? (
              <img className="face" alt="" src={portraitSrc(state.portrait)} />
            ) : (
              <span className="face badge">{icon("logo")}</span>
            )}
          <div className={`bub ${m.from}`}>
            {m.text}
            {m.photo && <img className="shot" alt="" src={m.photo} />}
            {m.from === "them" && (
              <div className="acts">
                {!m.safety && (
                  <button type="button" onClick={() => onSave(m.text)}>
                    Save
                  </button>
                )}
                {!m.safety && (
                  <button type="button" onClick={() => onUse(m.text)}>
                    Use this
                  </button>
                )}
                {!m.safety && (
                  <button type="button" onClick={() => onShare(m.text)}>
                    Bring it to my partner
                  </button>
                )}
                {m.safety && (
                  <button type="button" onClick={onHelp}>
                    Open help
                  </button>
                )}
              </div>
            )}
          </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="quick">
        {starters.map((s) => (
          <button key={s} type="button" className="tag press" onClick={() => onStarter(s)}>
            {s}
          </button>
        ))}
        <button type="button" className="tag press" onClick={onMore}>
          {more ? "See fewer" : "See more"}
        </button>
      </div>
      <Composer
        draft={draft}
        setDraft={setDraft}
        placeholder="Message…"
        starters={starters}
        saved={state.advice.map((a) => a.text)}
        onSend={onSend}
        onTools={onTools}
        press={press}
        mic
      />
      <div className="toolsbar">
        <Press {...press} shape="small" className="tag" onClick={onTools}>
          Tools
        </Press>
        <Press {...press} shape="small" className="tag" onClick={onHelp}>
          Help
        </Press>
      </div>
    </>
  );
}

function Together({
  state,
  theme,
  press,
  icon,
  onCouple,
  onTool,
  onInvite,
}: {
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  icon: (n: string) => ReactNode;
  onCouple: () => void;
  onTool: (id: ToolId) => void;
  onInvite: () => void;
}) {
  return (
    <div>
      <div className="h1">
        Shared <em>space</em>
      </div>
      <p className="promise">Your solo chats are never shown to your partner. Only what you choose to share goes here.</p>
      {!state.paired && (
        <Plate theme={theme} shape="panel" className="panel">
          <h3>Together by choice</h3>
          <p>Pair to open the shared Couple Love Line, meetings, and recaps. You can still use solo tools now.</p>
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={onInvite}>
            Pair for this prototype
          </Press>
        </Plate>
      )}
      <Press {...press} shape="row" className="row" onClick={onCouple}>
        {icon("c1")}
        <span className="grow">
          Couple Meeting
          <small>Turn-taking shared conversation</small>
        </span>
      </Press>
      <Press {...press} shape="row" className="row" onClick={() => onTool("agreements")}>
        {icon("clasp")}
        <span className="grow">Agreement Maker</span>
      </Press>
      <Press {...press} shape="row" className="row" onClick={() => onTool("checkin")}>
        {icon("cal")}
        <span className="grow">Weekly Check-In</span>
      </Press>
      <Press {...press} shape="row" className="row" onClick={() => onTool("topics")}>
        {icon("c2")}
        <span className="grow">Eight Conversation Topics</span>
      </Press>
    </div>
  );
}

function CouplePane({
  state,
  theme,
  press,
  icon,
  draft,
  setDraft,
  onSend,
  topicId,
  onPause,
  onSkip,
  onEnd,
  onTools,
}: {
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  icon: (n: string) => ReactNode;
  draft: string;
  setDraft: (v: string) => void;
  onSend: (photo?: string) => void;
  topicId: string | null;
  onPause: () => void;
  onSkip: () => void;
  onEnd: () => void;
  onTools: () => void;
}) {
  const topic = TOPICS.find((t) => t.id === topicId);
  return (
    <>
      <div className="chatmeta">
        {topic ? topic.name : "Couple Meeting"} · {state.couplePaused ? "Paused" : state.coupleTurn === "me" ? "Your turn" : `${state.partnerName}'s turn`} · shared
      </div>
      {topic && (
        <Plate theme={theme} shape="panel" className="panel">
          <span className="private">One topic this sitting</span>
          {topic.qs.map((q) => (
            <p key={q}>{q}</p>
          ))}
          {topic.id === "dreams" && <p className="muted">This topic can lead into Vision.</p>}
          {topic.id === "sex" && <p className="muted">This topic can sit with the daily check-in.</p>}
        </Plate>
      )}
      <div className="msgs">
        {state.coupleChat.map((m) => (
          <div key={m.id} className={`msgrow ${m.from}`}>
            {m.from === "them" ? (
              <span className="face badge">{icon("logo")}</span>
            ) : (
              <img className="face" alt="" src={portraitSrc(m.from === "partner" ? otherPortrait(state.portrait) : state.portrait)} />
            )}
            <div className={`bub ${m.from}`}>
              {m.text}
              {m.photo && <img className="shot" alt="" src={m.photo} />}
            </div>
          </div>
        ))}
      </div>
      <Composer
        draft={draft}
        setDraft={setDraft}
        placeholder={state.couplePaused ? "Paused" : state.coupleTurn === "me" ? "Your turn…" : "Partner's turn. Type as the demo partner."}
        starters={[]}
        saved={state.advice.map((a) => a.text)}
        onSend={onSend}
        onTools={onTools}
        press={press}
      />
      <div className="toolsbar">
        <Press {...press} shape="small" className="tag" onClick={onPause}>
          {state.couplePaused ? "Resume" : "Pause"}
        </Press>
        <Press {...press} shape="small" className="tag" onClick={onSkip}>
          Skip turn
        </Press>
        <Press {...press} shape="small" className="tag" onClick={onEnd}>
          End with recap
        </Press>
        <Press {...press} shape="small" className="tag" onClick={onTools}>
          Tools
        </Press>
      </div>
    </>
  );
}

function JourneyDash({
  state,
  theme,
  press,
  dash,
  setDash,
  onStep,
  onTool,
  patch,
}: {
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  dash: "private" | "shared";
  setDash: (d: "private" | "shared") => void;
  onStep: (n: number) => void;
  onTool: (id: ToolId) => void;
  patch: (p: Partial<AppState> | ((s: AppState) => AppState)) => void;
}) {
  return (
    <div>
      <div className="h1">
        Your <em>Love Line</em>
      </div>
      <div className="seg2">
        <Press {...press} shape="pill" slot={dash === "private" ? theme.cta : theme.chrome} className="pill" onClick={() => setDash("private")}>
          Private
        </Press>
        <Press {...press} shape="pill" slot={dash === "shared" ? theme.cta : theme.chrome} className="pill" onClick={() => setDash("shared")}>
          Shared
        </Press>
      </div>
      <p className="promise">Your solo chats are never shown to your partner.</p>
      {dash === "private" && (
        <>
          <Plate theme={theme} shape="panel" className="panel">
            <span className="private">Private</span>
            <h3>Today's next step</h3>
            <p>{JOURNEY_STEPS[Math.min(state.journey.step, 5) - 1]?.blurb}</p>
            <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => onStep(Math.min(state.journey.step, 5))}>
              Continue {JOURNEY_STEPS[Math.min(state.journey.step, 5) - 1]?.name}
            </Press>
          </Plate>
          <div className="h2">Personal Love Line</div>
          <div className="timeline">
            {state.journey.want && (
              <article>
                <b>What I'm looking for</b>
                <p>{state.journey.want}</p>
              </article>
            )}
            {state.journey.practiceQuality && (
              <article>
                <b>The Mirror</b>
                <p>Practicing: {state.journey.practiceQuality}</p>
              </article>
            )}
            {state.journey.patternApproved && (
              <article>
                <b>Approved pattern</b>
                <p>{state.journey.patternApproved}</p>
              </article>
            )}
            {state.journey.practice && (
              <article>
                <b>The Practice</b>
                <p>{state.journey.practice}</p>
              </article>
            )}
            {state.journey.connection && (
              <article>
                <b>The Connection</b>
                <p>{state.journey.connection}</p>
              </article>
            )}
            {!state.journey.want && <p className="muted">Your private steps will appear here. A partner never sees this timeline.</p>}
          </div>
          <Plate theme={theme} shape="panel" className="panel">
            <h3>How is your heart today?</h3>
            <div className="wrapf">
              {["Tender", "Steady", "Heavy", "Light"].map((f) => (
                <Press key={f} {...press} shape="small" className="tag" onClick={() => patch({ heart: f })}>
                  {f}
                </Press>
              ))}
            </div>
            {state.heart && <p>Noted privately: {state.heart}</p>}
            <Press {...press} shape="small" className="sm" onClick={() => onTool("energy")}>
              Energy-Level Share
            </Press>
          </Plate>
          <Press {...press} shape="row" className="row" onClick={() => onTool("vision")}>
            <span className="grow">My Vision</span>
          </Press>
          <Press {...press} shape="row" className="row" onClick={() => onTool("values")}>
            <span className="grow">My Guiding Values</span>
          </Press>
          <Press {...press} shape="row" className="row" onClick={() => onTool("ownership")}>
            <span className="grow">My Ownership</span>
          </Press>
          {state.advice.length > 0 && (
            <Plate theme={theme} shape="panel" className="panel">
              <h3>Saved advice</h3>
              {state.advice.map((a) => (
                <p key={a.id}>{a.text}</p>
              ))}
            </Plate>
          )}
        </>
      )}
      {dash === "shared" && (
        <>
          {!state.paired ? (
            <Plate theme={theme} shape="panel" className="panel">
              <h3>Shared view unlocks when you pair</h3>
              <p>The Couple Love Line, confirmed agreements, and recaps live here after pairing.</p>
            </Plate>
          ) : (
            <>
              <div className="h2">Couple Love Line</div>
              <div className="timeline">
                <article>
                  <b>Where we are</b>
                  <p>Building ordinary rituals, with room for repair.</p>
                </article>
                {state.agreements
                  .filter((a) => a.status === "agreed")
                  .map((a) => (
                    <article key={a.id}>
                      <b>Kept agreement</b>
                      <p>{a.text}</p>
                      {a.note && <p className="muted">{a.note}</p>}
                    </article>
                  ))}
                {state.recaps
                  .filter((r) => r.status === "agreed")
                  .map((r) => (
                    <article key={r.id}>
                      <b>{r.topic}</b>
                      <p>{r.agreed || "A conversation worth remembering."}</p>
                    </article>
                  ))}
              </div>
              <Plate theme={theme} shape="panel" className="panel">
                <h3>Seasons, not a ladder</h3>
                <div className="wrapf">
                  {SEASONS.map((s) => (
                    <span key={s} className="tag" style={{ background: "rgba(255,255,255,.2)" }}>
                      {s}
                    </span>
                  ))}
                </div>
              </Plate>
              <Plate theme={theme} shape="panel" className="panel">
                <h3>Important dates</h3>
                {state.dates.map((d) => (
                  <p key={d.id}>
                    {d.title} · {d.date}
                  </p>
                ))}
                <p className="muted">A gentle reminder a week ahead.</p>
              </Plate>
              <Plate theme={theme} shape="panel" className="panel">
                <h3>Connection trend</h3>
                <p>Private monthly rating: {state.rating} / 10. Shared only by choice.</p>
              </Plate>
              {state.recaps
                .filter((r) => r.status !== "agreed")
                .map((r) => (
                  <Plate key={r.id} theme={theme} shape="panel" className="panel">
                    <h3>Recap · {r.status === "waiting" ? "Waiting for partner" : "Draft"}</h3>
                    <p>{r.topic}</p>
                    <Press
                      {...press}
                      shape="small"
                      className="sm"
                      onClick={() =>
                        patch((s) => ({
                          ...s,
                          recaps: s.recaps.map((x) => (x.id === r.id ? { ...x, partner: true, status: "agreed" } : x)),
                        }))
                      }
                    >
                      Simulate partner confirm
                    </Press>
                    <Press
                      {...press}
                      shape="small"
                      className="sm"
                      onClick={() => patch((s) => ({ ...s, recaps: s.recaps.filter((x) => x.id !== r.id) }))}
                    >
                      Delete
                    </Press>
                  </Plate>
                ))}
            </>
          )}
        </>
      )}
    </div>
  );
}

function JourneyStep({
  state,
  theme,
  press,
  step,
  hiddenEx,
  setHiddenEx,
  patch,
  onBack,
  onHelp,
  onShare,
  onNext,
}: {
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  step: number;
  hiddenEx: Record<string, boolean>;
  setHiddenEx: (v: Record<string, boolean>) => void;
  patch: (p: Partial<AppState> | ((s: AppState) => AppState)) => void;
  onBack: () => void;
  onHelp: () => void;
  onShare: (t: string) => void;
  onNext: () => void;
}) {
  const meta = JOURNEY_STEPS[step - 1];
  const locked = step > state.journey.step;
  const [text, setText] = useState("");
  const safety = isSafety(text);
  return (
    <div>
      <button type="button" className="back" onClick={onBack}>
        ← Journey
      </button>
      <div className="h1">
        {meta.name}
      </div>
      <p className="promise">Private. Curious, never judging. Step {step} of 5.</p>
      {locked && <p className="muted">This step opens after the one before it. The rest of the app stays open.</p>}
      {!hiddenEx[`j${step}`] && (
        <Example
          text={
            step === 1
              ? "I want a relationship where we can be honest, where I feel calm, and where we both make time for each other."
              : step === 2
                ? "I want honesty and calm. I live it by not lying. The stretch is that I go quiet until I snap."
                : step === 3
                  ? "When I feel unsure, I pull away so I don't look needy."
                  : step === 4
                    ? "Say one honest thing sooner, instead of waiting until it spills out."
                    : state.stage === "solo" || state.stage === "dating"
                      ? "I keep picking hard-to-reach people because winning them over feels familiar."
                      : "When I go quiet after a fight, I'm overwhelmed, not indifferent. I'm practicing telling you I need 20 minutes."
          }
          onHide={() => setHiddenEx({ ...hiddenEx, [`j${step}`]: true })}
        />
      )}
      {safety && (
        <Plate theme={theme} shape="panel" className="panel">
          <h3>Let's stop here</h3>
          <p>If this involves harm, fear, or crisis, reflection is not the right next step.</p>
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={onHelp}>
            Open help
          </Press>
        </Plate>
      )}
      {!locked && !safety && step === 1 && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>What do you want in a relationship? Where are you at right now?</p>
          <textarea className="field" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          <Press
            {...press}
            shape="cta"
            slot={theme.cta}
            className="cta"
            onClick={() => {
              const want = text.trim();
              if (!want) return;
              const qualities = want
                .split(/,| and /)
                .map((q) => q.trim())
                .filter(Boolean)
                .slice(0, 3)
                .map((q) => ({ text: q, live: "", stretch: "" }));
              patch((s) => ({ ...s, journey: { ...s.journey, want, qualities: qualities.length ? qualities : [{ text: want, live: "", stretch: "" }], step: Math.max(s.journey.step, 2) } }));
              onNext();
            }}
          >
            Save privately
          </Press>
        </Plate>
      )}
      {!locked && !safety && step === 2 && (
        <Plate theme={theme} shape="panel" className="panel">
          {state.journey.qualities.map((q, i) => (
            <div key={q.text}>
              <b>{q.text}</b>
              <input
                className="field"
                placeholder="Where I already live this"
                value={q.live}
                onChange={(e) =>
                  patch((s) => ({
                    ...s,
                    journey: { ...s.journey, qualities: s.journey.qualities.map((x, j) => (j === i ? { ...x, live: e.target.value } : x)) },
                  }))
                }
              />
              <input
                className="field"
                placeholder="Where it is a stretch"
                value={q.stretch}
                onChange={(e) =>
                  patch((s) => ({
                    ...s,
                    journey: { ...s.journey, qualities: s.journey.qualities.map((x, j) => (j === i ? { ...x, stretch: e.target.value } : x)) },
                  }))
                }
              />
            </div>
          ))}
          <input className="field" placeholder="One quality to practice" value={state.journey.practiceQuality} onChange={(e) => patch((s) => ({ ...s, journey: { ...s.journey, practiceQuality: e.target.value } }))} />
          <Press
            {...press}
            shape="cta"
            slot={theme.cta}
            className="cta"
            onClick={() => {
              patch((s) => ({ ...s, journey: { ...s.journey, step: Math.max(s.journey.step, 3) } }));
              onNext();
            }}
          >
            Save privately
          </Press>
        </Plate>
      )}
      {!locked && !safety && step === 3 && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>Think of a recent moment when you felt unsure. What did you do next? What were you hoping for, or protecting?</p>
          <textarea className="field" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
          <Press
            {...press}
            shape="small"
            className="sm"
            onClick={() => {
              const draft = text.toLowerCase().includes("chase")
                ? "When things get tense, I chase and over-explain until I feel reassured."
                : "When I feel unsure, I pull away and wait to see if they notice.";
              patch((s) => ({ ...s, journey: { ...s.journey, patternDraft: draft } }));
            }}
          >
            Suggest a pattern
          </Press>
          {state.journey.patternDraft && (
            <>
              <p>
                <b>Something I do, not who I am:</b> {state.journey.patternDraft}
              </p>
              <Press
                {...press}
                shape="cta"
                slot={theme.cta}
                className="cta"
                onClick={() => {
                  patch((s) => ({ ...s, journey: { ...s.journey, patternApproved: s.journey.patternDraft, step: Math.max(s.journey.step, 4) } }));
                  onNext();
                }}
              >
                Yes, that's my pattern
              </Press>
              <Press {...press} shape="small" className="sm" onClick={() => patch((s) => ({ ...s, journey: { ...s.journey, patternDraft: "" } }))}>
                Not quite, let's look again
              </Press>
            </>
          )}
        </Plate>
      )}
      {!locked && !safety && step === 4 && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>Pick one small habit for seven days. A missed day is recorded neutrally.</p>
          {PRACTICES.map((p) => (
            <Press key={p.id} {...press} shape="row" className="row" onClick={() => patch((s) => ({ ...s, journey: { ...s.journey, practice: p.name } }))}>
              <span className="grow">
                {p.name}
                <small>{p.body}</small>
              </span>
            </Press>
          ))}
          <div className="dots">
            {state.journey.practiceDays.map((d, i) => (
              <i key={i} className={d === true ? "on" : d === false ? "miss" : ""} />
            ))}
          </div>
          <div className="wrapf">
            <Press
              {...press}
              shape="small"
              className="sm"
              onClick={() =>
                patch((s) => {
                  const days = [...s.journey.practiceDays];
                  const i = days.findIndex((d) => d === null);
                  if (i >= 0) days[i] = true;
                  return { ...s, journey: { ...s.journey, practiceDays: days, step: Math.max(s.journey.step, 5) } };
                })
              }
            >
              I tried it today
            </Press>
            <Press
              {...press}
              shape="small"
              className="sm"
              onClick={() =>
                patch((s) => {
                  const days = [...s.journey.practiceDays];
                  const i = days.findIndex((d) => d === null);
                  if (i >= 0) days[i] = false;
                  return { ...s, journey: { ...s.journey, practiceDays: days } };
                })
              }
            >
              Missed today
            </Press>
          </div>
          <p className="muted">Linked to the 7-day challenges: appreciation, no-fixing, plan our future.</p>
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={onNext}>
            Continue to The Connection
          </Press>
        </Plate>
      )}
      {!locked && !safety && step === 5 && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>
            {state.stage === "solo" || state.stage === "dating"
              ? "When you look back at who you chose, do any choices fit the old pattern?"
              : "Is there one conversation you'd like to have? Let's prepare it."}
          </p>
          <textarea className="field" rows={4} value={state.journey.connection} onChange={(e) => patch((s) => ({ ...s, journey: { ...s.journey, connection: e.target.value } }))} />
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => patch((s) => ({ ...s, journey: { ...s.journey, step: 5 } }))}>
            Keep private
          </Press>
          <Press {...press} shape="small" className="sm" onClick={() => onShare(state.journey.connection)}>
            Review to share
          </Press>
        </Plate>
      )}
    </div>
  );
}

function ToolsTray({
  theme,
  press,
  onOpen,
  onBack,
}: {
  theme: PressBits["theme"];
  press: PressBits;
  onOpen: (id: ToolId) => void;
  onBack: () => void;
}) {
  return (
    <div>
      <button type="button" className="back" onClick={onBack}>
        ← Back
      </button>
      <div className="h1">
        Tools <em>tray</em>
      </div>
      <p className="muted">Tools are short structured flows with a result you can save. Starters open the main chat.</p>
      {TOOLS.map((t) => (
        <Press key={t.id} {...press} shape="row" className="row" onClick={() => onOpen(t.id)}>
          <span className="grow">
            {t.name}
            <small>{t.hint}</small>
          </span>
        </Press>
      ))}
    </div>
  );
}

function ToolScreen({
  id,
  state,
  theme,
  press,
  patch,
  hiddenEx,
  setHiddenEx,
  decideQ,
  setDecideQ,
  decideAns,
  setDecideAns,
  repair,
  setRepair,
  topicId,
  setTopicId,
  onBack,
  onCouple,
  onShare,
  onOpenTool,
  setToast,
}: {
  id: ToolId;
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  patch: (p: Partial<AppState> | ((s: AppState) => AppState)) => void;
  hiddenEx: Record<string, boolean>;
  setHiddenEx: (v: Record<string, boolean>) => void;
  decideQ: string;
  setDecideQ: (v: string) => void;
  decideAns: Record<string, string>;
  setDecideAns: (v: Record<string, string>) => void;
  repair: { happened: string; touched: string; owns: string; next: string };
  setRepair: (v: { happened: string; touched: string; owns: string; next: string }) => void;
  topicId: string | null;
  setTopicId: (v: string | null) => void;
  onBack: () => void;
  onCouple: (topic?: string) => void;
  onShare: (t: string) => void;
  onOpenTool: (id: ToolId) => void;
  setToast: (t: string) => void;
}) {
  const title = TOOLS.find((t) => t.id === id)?.name || "Tool";
  const [note, setNote] = useState("");
  return (
    <div>
      <button type="button" className="back" onClick={onBack}>
        ← Tools
      </button>
      <div className="h1">{title}</div>
      <span className="private">{state.paired && ["meeting", "agreements", "jar", "spark", "topics"].includes(id) ? "Shared when confirmed" : "Private"}</span>

      {id === "checkin" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>How did the week go, and how did current agreements feel?</p>
          <textarea className="field" rows={3} value={state.weekly.week} onChange={(e) => patch({ weekly: { ...state.weekly, week: e.target.value } })} />
          <textarea className="field" rows={2} placeholder="Agreements" value={state.weekly.agreements} onChange={(e) => patch({ weekly: { ...state.weekly, agreements: e.target.value } })} />
          <textarea className="field" rows={2} placeholder="Practice this week" value={state.weekly.practice} onChange={(e) => patch({ weekly: { ...state.weekly, practice: e.target.value } })} />
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => setToast("Weekly Check-In saved")}>
            Save check-in
          </Press>
        </Plate>
      )}

      {id === "repair" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>After you have both cooled down. Each person answers privately first.</p>
          {!hiddenEx.repair && <Example text="We both got sharp about the dishes. I felt unseen. I own going quiet. Next time I'll say I need a pause." onHide={() => setHiddenEx({ ...hiddenEx, repair: true })} />}
          <textarea className="field" placeholder="What happened" value={repair.happened} onChange={(e) => setRepair({ ...repair, happened: e.target.value })} />
          <textarea className="field" placeholder="What got touched" value={repair.touched} onChange={(e) => setRepair({ ...repair, touched: e.target.value })} />
          <textarea className="field" placeholder="What I own" value={repair.owns} onChange={(e) => setRepair({ ...repair, owns: e.target.value })} />
          <textarea className="field" placeholder="What to do differently" value={repair.next} onChange={(e) => setRepair({ ...repair, next: e.target.value })} />
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => onShare(`${repair.happened} ${repair.owns} ${repair.next}`)}>
            Review to share
          </Press>
        </Plate>
      )}

      {id === "agreements" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>Linked to Ownership: noticing, planning, doing, and following up.</p>
          <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="A clear agreement" />
          <Press
            {...press}
            shape="cta"
            slot={theme.cta}
            className="cta"
            onClick={() => {
              if (!note.trim()) return;
              patch((s) => ({
                ...s,
                agreements: [...s.agreements, { id: uid(), text: note.trim(), status: "waiting", mine: true, partner: false }],
              }));
              setNote("");
            }}
          >
            Save draft for both to confirm
          </Press>
          {state.agreements.map((a) => (
            <div key={a.id} className="srow">
              <span className="grow">
                {a.text}
                <small>
                  {a.status === "agreed" ? "Agreed" : a.status === "waiting" ? "Waiting for partner" : "Draft"}
                  {a.note ? ` · ${a.note}` : ""}
                </small>
              </span>
              {a.status !== "agreed" && (
                <button
                  type="button"
                  onClick={() =>
                    patch((s) => ({
                      ...s,
                      agreements: s.agreements.map((x) => (x.id === a.id ? { ...x, partner: true, status: "agreed" } : x)),
                    }))
                  }
                >
                  Partner confirm
                </button>
              )}
              <button type="button" onClick={() => patch((s) => ({ ...s, agreements: s.agreements.filter((x) => x.id !== a.id) }))}>
                Delete
              </button>
            </div>
          ))}
        </Plate>
      )}

      {id === "letter" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>Move from anger toward the softer feelings underneath.</p>
          <textarea className="field" rows={6} value={state.letter} onChange={(e) => patch({ letter: e.target.value })} placeholder="I felt… I needed… I want you to know…" />
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => onShare(state.letter)}>
            Review to share
          </Press>
        </Plate>
      )}

      {id === "spark" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>What is one small thing that made you feel close this week?</p>
          <textarea className="field" value={state.sparkMine} onChange={(e) => patch({ sparkMine: e.target.value })} />
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => patch({ sparkPartner: state.paired ? "I noticed you made time to sit with me." : "" })}>
            Save my answer
          </Press>
          {state.sparkMine && state.sparkPartner && (
            <p>
              Partner: {state.sparkPartner}
            </p>
          )}
          {state.sparkMine && !state.sparkPartner && <p className="muted">Private until both answer.</p>}
        </Plate>
      )}

      {id === "jar" && (
        <Plate theme={theme} shape="panel" className="panel">
          <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="A specific thank-you" />
          <Press
            {...press}
            shape="cta"
            slot={theme.cta}
            className="cta"
            onClick={() => {
              if (!note.trim()) return;
              patch((s) => ({ ...s, jar: [...s.jar, note.trim()] }));
              setNote("");
            }}
          >
            Add to the jar
          </Press>
          {state.jar.map((j) => (
            <p key={j}>{j}</p>
          ))}
        </Plate>
      )}

      {id === "vision" && (
        <Plate theme={theme} shape="panel" className="panel">
          {!hiddenEx.vision && (
            <Example
              text="Five years from now: a calm home, honest friends, work we can choose, travel twice a year, still playful with each other."
              onHide={() => setHiddenEx({ ...hiddenEx, vision: true })}
            />
          )}
          {!state.paired ? (
            <>
              <p>My Vision, in three parts.</p>
              <textarea className="field" placeholder="The life I want to live" value={state.visionSolo.life} onChange={(e) => patch({ visionSolo: { ...state.visionSolo, life: e.target.value } })} />
              <textarea className="field" placeholder="The kind of partner I want" value={state.visionSolo.partner} onChange={(e) => patch({ visionSolo: { ...state.visionSolo, partner: e.target.value } })} />
              <textarea className="field" placeholder="How I want to be in that relationship" value={state.visionSolo.self} onChange={(e) => patch({ visionSolo: { ...state.visionSolo, self: e.target.value } })} />
            </>
          ) : (
            <>
              <p>Our Vision, about five years out. The couple decides who holds the vision, or they hold it together.</p>
              {VISION_AREAS.map((a) => (
                <label key={a.id}>
                  {a.name}
                  <textarea className="field" value={state.visionCouple[a.id] || ""} onChange={(e) => patch({ visionCouple: { ...state.visionCouple, [a.id]: e.target.value } })} />
                </label>
              ))}
            </>
          )}
        </Plate>
      )}

      {id === "values" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>Add, edit, and reorder. Examples can be removed. Each value can be a yes/no question.</p>
          {state.values.map((v, i) => (
            <div key={v.id} className="panel" style={{ margin: 0 }}>
              {v.example && <span className="private">Example</span>}
              <input className="field" value={v.name} onChange={(e) => patch((s) => ({ ...s, values: s.values.map((x) => (x.id === v.id ? { ...x, name: e.target.value, example: false } : x)) }))} />
              <input className="field" value={v.question} onChange={(e) => patch((s) => ({ ...s, values: s.values.map((x) => (x.id === v.id ? { ...x, question: e.target.value } : x)) }))} />
              <div className="wrapf">
                <button type="button" onClick={() => patch((s) => ({ ...s, values: s.values.filter((x) => x.id !== v.id) }))}>
                  Remove
                </button>
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      patch((s) => {
                        const next = [...s.values];
                        [next[i - 1], next[i]] = [next[i], next[i - 1]];
                        return { ...s, values: next };
                      })
                    }
                  >
                    Move up
                  </button>
                )}
              </div>
            </div>
          ))}
          <Press
            {...press}
            shape="small"
            className="sm"
            onClick={() => patch((s) => ({ ...s, values: [...s.values, { id: uid(), name: "New value", question: "Does this fit this value?", example: false }] }))}
          >
            Add a value
          </Press>
          <div className="h2">Opposite patterns</div>
          {OPPOSITE_PATTERNS.slice(0, 6).map((p) => (
            <Press
              key={p.area}
              {...press}
              shape="small"
              className="tag"
              onClick={() => patch((s) => ({ ...s, values: [...s.values, { id: uid(), name: p.area, question: p.question, example: false }] }))}
            >
              {p.pattern} → {p.area}
            </Press>
          ))}
          <div className="h2">Starter bank</div>
          {PATTERN_BANK.map((p) => (
            <p key={p.pattern} className="muted">
              {p.pattern}: {p.question}
            </p>
          ))}
          <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => patch({ valuesBuilt: true })}>
            Keep these values
          </Press>
        </Plate>
      )}

      {id === "decide" && (
        <Plate theme={theme} shape="panel" className="panel">
          {state.values.length === 0 ? (
            <>
              <p>No guiding values yet. Start from the removable examples.</p>
              <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => { patch({ values: EXAMPLE_VALUES.map((v) => ({ ...v })) }); onOpenTool("values"); }}>
                Set up values
              </Press>
            </>
          ) : (
            <>
              <input className="field" value={decideQ} onChange={(e) => setDecideQ(e.target.value)} />
              <p className="muted">No score and no automatic verdict. Talk through where it fits.</p>
              {state.values.map((v) => (
                <div key={v.id}>
                  <b>{v.question}</b>
                  <div className="wrapf">
                    {["Yes", "No", "Unsure"].map((a) => (
                      <Press key={a} {...press} shape="small" className="tag" onClick={() => setDecideAns({ ...decideAns, [v.id]: a })}>
                        {decideAns[v.id] === a ? `✓ ${a}` : a}
                      </Press>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </Plate>
      )}

      {id === "ownership" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>Ownership means noticing, planning, doing, and following up. Love Line does not prescribe the split.</p>
          {state.ownership.map((r) => (
            <div key={r.id} className="srow">
              <span className="grow">
                {r.name}
                <small>{r.group}{r.example ? " · Example" : ""}</small>
              </span>
              <select
                value={r.owner}
                onChange={(e) =>
                  patch((s) => ({
                    ...s,
                    ownership: s.ownership.map((x) => (x.id === r.id ? { ...x, owner: e.target.value as typeof r.owner } : x)),
                  }))
                }
              >
                <option value="unset">Unset</option>
                <option value="me">Me</option>
                <option value="partner">Partner</option>
                <option value="both">Both</option>
              </select>
              <button type="button" onClick={() => patch((s) => ({ ...s, ownership: s.ownership.filter((x) => x.id !== r.id) }))}>
                ×
              </button>
            </div>
          ))}
          {ROLE_GROUPS.filter((g) => !g.first).map((g) => (
            <div key={g.group}>
              <div className="lbl">{g.group}</div>
              <div className="wrapf">
                {g.items
                  .filter((name) => !state.ownership.some((r) => r.name === name))
                  .map((name) => (
                    <Press
                      key={name}
                      {...press}
                      shape="small"
                      className="tag"
                      onClick={() => patch((s) => ({ ...s, ownership: [...s.ownership, { id: uid(), name, group: g.group, owner: "unset", example: true }] }))}
                    >
                      Add {name}
                    </Press>
                  ))}
              </div>
            </div>
          ))}
          <Press {...press} shape="small" className="sm" onClick={() => onOpenTool("agreements")}>
            Turn a role into an agreement
          </Press>
        </Plate>
      )}

      {id === "energy" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>See each other before deciding who does what tonight. No score.</p>
          <label>
            My energy
            <input className="field" type="number" min={0} max={100} value={state.energyMine ?? ""} onChange={(e) => patch({ energyMine: Number(e.target.value) })} />
          </label>
          <label className="check">
            <input type="checkbox" checked={state.energyShare} onChange={(e) => patch({ energyShare: e.target.checked, energyPartner: e.target.checked ? 40 : null })} />
            Share with my partner
          </label>
          {state.energyShare && state.paired && (
            <p>
              You: {state.energyMine ?? "—"} · {state.partnerName}: {state.energyPartner ?? "—"}
            </p>
          )}
          <div className="lbl">Optional PIES</div>
          {(["p", "i", "e", "s"] as const).map((k) => (
            <input key={k} className="field" placeholder={k.toUpperCase()} value={state.pies[k]} onChange={(e) => patch({ pies: { ...state.pies, [k]: e.target.value } })} />
          ))}
        </Plate>
      )}

      {id === "topics" && (
        <Plate theme={theme} shape="panel" className="panel">
          <p>One big conversation at a time.</p>
          {TOPICS.map((t) => (
            <Press
              key={t.id}
              {...press}
              shape="row"
              className="row"
              onClick={() => {
                setTopicId(t.id);
                onCouple(t.id);
              }}
            >
              <span className="grow">{t.name}</span>
            </Press>
          ))}
        </Plate>
      )}

      {id === "meeting" && (
        <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={() => onCouple()}>
          Open Couple Meeting
        </Press>
      )}

      {!state.rhythmHidden.includes("daily") && id === "checkin" && (
        <Plate theme={theme} shape="panel" className="panel">
          <Example text="Daily check-in: where am I emotionally, do I have a need or need to be seen, and what is our energy tonight?" onHide={() => patch((s) => ({ ...s, rhythmHidden: [...s.rhythmHidden, "daily"] }))} />
        </Plate>
      )}
    </div>
  );
}

function Settings({
  state,
  theme,
  press,
  patch,
  onPrivacy,
  onTerms,
  onDownload,
  onDelete,
}: {
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  patch: (p: Partial<AppState> | ((s: AppState) => AppState)) => void;
  trayBg: string;
  onPrivacy: () => void;
  onTerms: () => void;
  onDownload: () => void;
  onDelete: () => void;
}) {
  return (
    <div>
      <div className="h1">
        Settings
      </div>
      <Plate theme={theme} shape="panel" className="panel">
        <h3>Your starting point</h3>
        <p className="muted">These answers only change what is shown first. Nothing is locked.</p>
        <select className="field" value={state.stage} onChange={(e) => patch({ stage: e.target.value as Stage, onboardingDone: true })}>
          <option value="">Not set</option>
          {STAGE_OPTS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <select className="field" value={state.brought} onChange={(e) => patch({ brought: e.target.value as Brought })}>
          <option value="">What brought you here</option>
          {BROUGHT_OPTS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </Plate>
      <Plate theme={theme} shape="panel" className="panel">
        <h3>Your portrait</h3>
        <p className="muted">Shown beside your messages. Your partner uses the other portrait.</p>
        <div className="portraits">
          {PORTRAITS.map((p) => (
            <button key={p.id} type="button" className={state.portrait === p.id ? "on" : ""} aria-label={p.label} aria-pressed={state.portrait === p.id} onClick={() => patch({ portrait: p.id })}>
              <img src={p.src} alt="" />
            </button>
          ))}
        </div>
      </Plate>
      <LookPicker state={state} theme={theme} press={press} patch={patch} />
      <Plate theme={theme} shape="panel" className="panel">
        <h3>Language</h3>
        <select className="field" value={state.lang} onChange={(e) => patch({ lang: e.target.value })}>
          {LANGS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <p className="muted">All 39 languages are listed. This prototype keeps English copy; layouts flip for right-to-left languages.</p>
      </Plate>
      <Plate theme={theme} shape="panel" className="panel">
        <h3>Privacy and consent</h3>
        <p className="placeholder">Placeholder legal copy. Final Privacy Policy and Terms stay with the owners.</p>
        <p>Sensitive-data consent: {state.consentSensitive ? "On" : "Off"}</p>
        <Press {...press} shape="small" className="sm" onClick={() => patch({ consentSensitive: false })}>
          Withdraw consent
        </Press>
        <div className="list fl mat-felt" style={{ background: theme.chrome[0], color: theme.ink }}>
          <button type="button" onClick={onDownload}>Download my data <span className="chev">›</span></button>
          <button type="button" className="danger" onClick={onDelete}>Delete account and data <span className="chev">›</span></button>
          <button type="button" onClick={onPrivacy}>Privacy <span className="chev">›</span></button>
          <button type="button" onClick={onTerms}>Terms <span className="chev">›</span></button>
        </div>
        <div className="check">
          <span>Press sounds</span>
          <button type="button" className={`sw ${state.sound ? "on" : ""}`} aria-pressed={state.sound} aria-label="Press sounds" onClick={() => patch({ sound: !state.sound })}>
            <i />
          </button>
        </div>
        <Press {...press} shape="small" className="sm" onClick={() => patch({ signedIn: !state.signedIn })}>
          {state.signedIn ? "Signed in (demo)" : "Continue as guest"}
        </Press>
      </Plate>
    </div>
  );
}

function LookPicker({
  state,
  theme,
  press,
  patch,
  onDone,
}: {
  state: AppState;
  theme: PressBits["theme"];
  press: PressBits;
  patch: (p: Partial<AppState> | ((s: AppState) => AppState)) => void;
  onDone?: () => void;
}) {
  return (
    <Plate theme={theme} shape="panel" className="panel">
      <h3>Color theme</h3>
      <p className="muted">A visual style choice. Any theme can sit with any icon set.</p>
      <div className="seg">
        {(["light", "dark"] as Mode[]).map((m) => (
          <Press key={m} {...press} shape="small" slot={state.mode === m ? theme.cta : theme.chrome} className="sm" onClick={() => patch({ mode: m })}>
            {m === "light" ? "Light" : "Dark"}
          </Press>
        ))}
      </div>
      <div className="swatches">
        {COLOR_THEMES.map((t) => {
          const pair = swatchPair(t.id);
          return (
            <button key={t.id} type="button" className={`swatch press ${state.themeId === t.id ? "on" : ""}`} onClick={() => patch({ themeId: t.id })}>
              <i style={{ background: `linear-gradient(135deg, ${pair.light} 50%, ${pair.dark} 50%)` }} />
              {t.name}
            </button>
          );
        })}
      </div>
      <h3>Icon set</h3>
      <div className="seg3">
        {(
          [
            ["charms", "Charms"],
            ["watch", "Watch"],
            ["cufflinks", "Cufflinks"],
          ] as [IconSet, string][]
        ).map(([id, label]) => (
          <Press key={id} {...press} shape="small" slot={state.iconSet === id ? theme.cta : theme.chrome} className="sm" onClick={() => patch({ iconSet: id })}>
            {label}
          </Press>
        ))}
      </div>
      {state.iconSet === "charms" && (
        <div className="seg">
          {(["silver", "gold"] as Metal[]).map((m) => (
            <Press key={m} {...press} shape="small" slot={state.metal === m ? theme.cta : theme.chrome} className="sm" onClick={() => patch({ metal: m })}>
              {m === "silver" ? "Silver" : "Gold"}
            </Press>
          ))}
        </div>
      )}
      {onDone && (
        <Press {...press} shape="cta" slot={theme.cta} className="cta" onClick={onDone}>
          Use this look
        </Press>
      )}
    </Plate>
  );
}

function Legal({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div>
      <button type="button" className="back" onClick={onBack}>
        ← Settings
      </button>
      <div className="h1">{title}</div>
      <Plate theme={resolveTheme("sand", "light").theme} shape="panel" className="panel">
        <p className="placeholder">Placeholder. Final {title} copy stays with the owners and is not written in this prototype.</p>
        <p>Love Line is an AI reflection tool, not therapy, medical care, or emergency help.</p>
      </Plate>
    </div>
  );
}
