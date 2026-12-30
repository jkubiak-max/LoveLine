import themesJson from "./themes.json";
import type { Slot, Theme } from "./types";

export const THEMES = themesJson as Theme[];
export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t]));

const PLATE_FILES = [
  "bar",
  "bubble",
  "bubbleq",
  "card",
  "cardcu",
  "cardq",
  "chip",
  "chipq",
  "cta",
  "ctacu",
  "ctagloss",
  "dock",
  "gloss",
  "hero",
  "heroq",
  "panel",
  "panelq",
  "pill",
  "pillcu",
  "round",
  "roundcu",
  "row",
  "sheet",
  "small",
  "smallcu",
  "smallgloss",
  "strip",
  "stripq",
  "tab",
  "tabcu",
  "toggle",
];

const SHAPES: Record<string, Record<string, string>> = {
  bar: { felt: "bar" },
  hero: { felt: "hero", quilt: "heroq" },
  strip: { felt: "strip", quilt: "stripq" },
  chip: { felt: "chip", quilt: "chipq" },
  card: { felt: "card", quilt: "cardq", cu: "cardcu" },
  pill: { felt: "pill", cu: "pillcu", gloss: "gloss" },
  cta: { felt: "cta", cu: "ctacu", gloss: "ctagloss" },
  dock: { felt: "dock" },
  tab: { felt: "tab", cu: "tabcu" },
  round: { felt: "round", cu: "roundcu" },
  small: { felt: "small", cu: "smallcu", gloss: "smallgloss" },
  toggle: { felt: "toggle" },
  row: { felt: "row" },
  bubble: { felt: "bubble", quilt: "bubbleq" },
  panel: { felt: "panel", quilt: "panelq" },
  sheet: { felt: "sheet" },
};

const plateData: Record<string, ImageData> = {};
const cache: Record<string, string> = {};
let ready = false;

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });
}

export async function prepareFleece() {
  if (ready) return;
  ready = true;
  return;
  if (ready) return;
  await Promise.all(
    PLATE_FILES.map(async (k) => {
      const i = await loadImg(`/assets/plates/${k}.webp`);
      const c = document.createElement("canvas");
      c.width = i.width;
      c.height = i.height;
      const x = c.getContext("2d")!;
      x.drawImage(i, 0, 0);
      plateData[k] = x.getImageData(0, 0, i.width, i.height);
    }),
  );
  ready = true;
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const lum = (h: string) => {
  const [r, g, b] = hex(h);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

export function tinted(shape: string, color: string, kind: string) {
  const key = shape + color + kind;
  if (cache[key]) return cache[key];
  const src = plateData[shape];
  if (!src) return "";
  const c = document.createElement("canvas");
  c.width = src.width;
  c.height = src.height;
  const x = c.getContext("2d")!;
  const out = x.createImageData(src.width, src.height);
  const d = src.data;
  const o = out.data;
  const [R, G, B] = hex(color);
  const L = lum(color);
  const con = kind === "gloss" ? 1.0 : kind === "cu" ? 0.9 : L < 0.3 ? 1.5 : 1.3;
  const lift = L < 0.3 ? 16 : 10;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (!a) continue;
    const s = 1 + (d[i] / 128 - 1) * con;
    const hi = s > 1 ? (s - 1) * lift : 0;
    if (kind === "cu") {
      o[i] = R * s + hi * 3;
      o[i + 1] = G * s + hi * 1.6;
      o[i + 2] = B * s + hi * 0.8;
    } else {
      o[i] = R * s + hi;
      o[i + 1] = G * s + hi;
      o[i + 2] = B * s + hi;
    }
    o[i + 3] = a;
  }
  x.putImageData(out, 0, 0);
  return (cache[key] = c.toDataURL("image/webp", 0.9));
}

export function inkFor(theme: Theme, slot: Slot) {
  const [c, k] = slot;
  const L = lum(c);
  if (k === "gloss") return "#fff8f2";
  if (k === "cu") return L > 0.5 ? "#2a160a" : "#fff3e4";
  if (L < 0.5) return theme.dark ? theme.ink : "#f6e6d2";
  return theme.dark ? "#2a1a18" : theme.ink;
}

export function plateStyle(theme: Theme, shape: string, slot?: Slot) {
  const use = slot || theme.chrome;
  void shape;
  return {
    backgroundColor: use[0],
    color: inkFor(theme, use),
    ["--mat" as string]: use[1],
  };
}

export function materialClass(theme: Theme, slot?: Slot) {
  const use = slot || theme.chrome;
  return `mat-${use[1]}`;
}

export function iconSrc(theme: Theme, key: string) {
  const charm = theme.who !== "him";
  const base: Record<string, string> = charm
    ? {
        logo: "emblem-her",
        pulse: "her-beads",
        spark: "her-star",
        fuel: "her-blush",
        locket: "her-locket",
        clasp: "her-clasp",
        c1: "her-wings",
        c2: "her-speech",
        c3: "her-cobalt",
        c4: "her-rubybow",
        d1: "her-beads",
        d2: "her-blush",
        d3: "her-twin",
        d4: "her-turtle",
        cal: "her-cal",
        key: "her-red",
      }
    : {
        logo: "emblem-him",
        pulse: "him-logo",
        spark: "him-gear",
        fuel: "him-fuel",
        locket: "him-locket",
        clasp: "him-clasp",
        c1: "him-movement",
        c2: "him-dial",
        c3: "him-malachite",
        c4: "him-chrono",
        d1: "him-d1",
        d2: "him-d2",
        d3: "him-d3",
        d4: "him-d4",
        cal: "him-pocket",
        key: "him-key",
      };
  const name = theme.icons?.[key] || base[key] || key;
  return `/assets/icons/${name}.webp`;
}

export function applyThemeVars(el: HTMLElement, theme: Theme) {
  const dk = lum(theme.tray) < 0.3;
  el.style.backgroundImage = `url(/assets/trays/${theme.id}.webp)`;
  el.style.setProperty("--ink", theme.ink);
  el.style.setProperty("--acc", theme.acc);
  el.style.setProperty("--ot", theme.onTray);
  el.style.setProperty("--tt", theme.titleTray);
  el.style.setProperty("--sh", dk ? "rgba(0,0,0,.55)" : "rgba(60,20,20,.32)");
  el.style.setProperty("--sh2", dk ? "rgba(0,0,0,.5)" : "rgba(60,20,20,.25)");
  el.style.setProperty("--tsh", lum(theme.titleTray) > 0.6 ? "0 2px 3px rgba(0,0,0,.45)" : "0 1px 0 rgba(255,255,255,.25)");
  el.style.setProperty("--osh", lum(theme.onTray) > 0.6 ? "0 1px 3px rgba(0,0,0,.4)" : "none");
  el.style.setProperty("--ta", theme.ta || theme.acc);
  el.style.setProperty("--rs", dk ? "rgba(0,0,0,.6)" : "rgba(50,15,20,.35)");
  el.classList.toggle("dark", !!theme.dark);
  el.classList.toggle("deepray", dk);
  el.classList.toggle("charm", theme.who !== "him");
  el.classList.toggle("cuff", theme.who === "him");
}
