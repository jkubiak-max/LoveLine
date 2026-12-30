let AC: AudioContext | null = null;
let BUS: AudioNode | null = null;
const NB: Record<string, AudioBuffer> = {};

function audioInit() {
  AC = AC || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (AC.state === "suspended") void AC.resume();
  if (!BUS) {
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.12;
    const master = AC.createGain();
    master.gain.value = 0.62;
    comp.connect(master).connect(AC.destination);
    BUS = comp;
    const sr = AC.sampleRate;
    const len = sr * 2;
    const mk = () => {
      const b = AC!.createBuffer(1, len, sr);
      return [b, b.getChannelData(0)] as const;
    };
    const [w, wd] = mk();
    for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;
    NB.white = w;
    const [p, pd] = mk();
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < len; i++) {
      const x = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + x * 0.099046;
      b1 = 0.963 * b1 + x * 0.2965164;
      b2 = 0.57 * b2 + x * 1.0526913;
      pd[i] = (b0 + b1 + b2 + x * 0.1848) * 0.22;
    }
    NB.pink = p;
    const [br, bd] = mk();
    let last = 0;
    for (let i = 0; i < len; i++) {
      const x = Math.random() * 2 - 1;
      last = (last + 0.02 * x) / 1.02;
      bd[i] = last * 3.5;
    }
    NB.brown = br;
  }
}

function noise(kind: string, t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, gain: number, q = 0.8, attack = 0.004) {
  if (!AC || !BUS) return;
  const s = AC.createBufferSource();
  s.buffer = NB[kind];
  s.loop = true;
  const f = AC.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(BUS);
  s.start(t, Math.random() * 1.5);
  s.stop(t + dur + 0.02);
}

function tone(t: number, freq: number, dur: number, gain: number, type: OscillatorType = "sine", f1?: number, attack = 0.002) {
  if (!AC || !BUS) return;
  const o = AC.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(BUS);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function modal(t: number, freq: number, dur: number, gain: number, q = 14) {
  if (!AC || !BUS) return;
  const s = AC.createBufferSource();
  s.buffer = NB.white;
  const f = AC.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(BUS);
  s.start(t, Math.random() * 1.5);
  s.stop(t + dur + 0.02);
}

function fleeceDown(t: number, k = 1) {
  noise("pink", t, 0.13 * k, "lowpass", 320, 120, 0.34 * k, 0.7, 0.006);
  noise("brown", t, 0.11, "lowpass", 220, 90, 0.3 * k, 0.7, 0.005);
  tone(t, 68, 0.075, 0.16 * k, "sine", 54, 0.004);
}
function fleeceUp(t: number) {
  noise("white", t, 0.035, "bandpass", 1900, 2300, 0.035, 1.1, 0.003);
}
function jewelClink(t: number) {
  noise("white", t, 0.004, "highpass", 5000, 0, 0.05, 0.7, 0.0006);
  modal(t + 0.001, 3400, 0.03, 0.16, 22);
  modal(t + 0.001, 5100, 0.024, 0.11, 26);
  modal(t + 0.001, 7200, 0.018, 0.06, 30);
}
function watchDetent(t: number) {
  noise("white", t, 0.003, "bandpass", 2600, 0, 0.11, 1.4, 0.0005);
  modal(t + 0.001, 950, 0.022, 0.2, 16);
  modal(t + 0.001, 1850, 0.022, 0.13, 18);
}
function glassDrop(t: number) {
  tone(t, 620, 0.028, 0.11, "sine", 880, 0.002);
  modal(t, 2600, 0.014, 0.05, 10);
  noise("white", t, 0.003, "bandpass", 3200, 0, 0.03, 1.2, 0.0005);
}
function suedeSlide(t: number) {
  noise("pink", t, 0.07, "bandpass", 700, 1500, 0.1, 0.9, 0.018);
  modal(t + 0.05, 1400, 0.012, 0.06, 12);
}

export type Material = "fleece" | "glass" | "slide" | "jewel" | "watch";

export function playMaterial(kind: Material, phase: "down" | "up", enabled: boolean, charm: boolean) {
  if (!enabled) return;
  try {
    audioInit();
    if (!AC) return;
    const t = AC.currentTime + 0.003;
    if (phase === "up") {
      if (kind !== "glass") fleeceUp(t);
      return;
    }
    if (kind === "glass") {
      glassDrop(t);
      return;
    }
    if (kind === "slide") {
      suedeSlide(t);
      return;
    }
    fleeceDown(t, kind === "fleece" ? 1 : 0.8);
    if (kind === "jewel" || (kind === "watch" && charm)) jewelClink(t + 0.012);
    if (kind === "watch" && !charm) watchDetent(t + 0.01);
  } catch {
    /* audio is optional */
  }
}
