import { THEME_MAP, inkFor, lum } from "./fleece";
import { liftHex, napTexture, shadeHex } from "./texture";
import type { Slot, Theme } from "./types";

export type ColorThemeId =
  | "rose"
  | "blush"
  | "flamingo"
  | "periwinkle"
  | "apricot"
  | "aqua"
  | "sand"
  | "cobalt"
  | "green";
export type Mode = "light" | "dark";
export type IconSet = "charms" | "watch" | "cufflinks";
export type Metal = "silver" | "gold";

export const COLOR_THEMES: {
  id: ColorThemeId;
  name: string;
  light: string;
  dark?: string;
  gem: string;
}[] = [
  { id: "rose", name: "Rose coral", light: "rose", dark: "plum", gem: "#c43b55" },
  { id: "blush", name: "Chantilly blush", light: "chan", gem: "#b23a4c" },
  { id: "flamingo", name: "Flamingo lemon", light: "flam", gem: "#c0304e" },
  { id: "periwinkle", name: "Periwinkle", light: "peri", gem: "#6a64b0" },
  { id: "apricot", name: "Apricot pistachio", light: "apri", gem: "#c24a32" },
  { id: "aqua", name: "Aqua mint", light: "aqua", gem: "#2c8d84" },
  { id: "sand", name: "Sand", light: "sand", dark: "esp", gem: "#b0602c" },
  { id: "cobalt", name: "Cobalt", light: "cobalt", gem: "#1e4ea0" },
  { id: "green", name: "Racing green", light: "green", gem: "#1a6a40" },
];

const ICON_MAP: Record<IconSet, Record<string, string>> = {
  charms: {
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
  },
  watch: {
    logo: "emblem-him",
    pulse: "him-logo",
    spark: "him-gear",
    fuel: "him-fuel",
    locket: "him-locket",
    clasp: "him-clasp",
    c1: "him-movement",
    c2: "him-dial",
    c3: "him-chrono",
    c4: "him-bronze",
    d1: "him-d1",
    d2: "him-d2",
    d3: "him-d3",
    d4: "him-d4",
    cal: "him-pocket",
    key: "him-key",
  },
  cufflinks: {
    logo: "emblem-him",
    pulse: "him-logo",
    spark: "him-clasp",
    fuel: "him-fuel",
    locket: "him-locket",
    clasp: "him-clasp",
    c1: "him-locket",
    c2: "him-key",
    c3: "him-clasp",
    c4: "him-logo",
    d1: "him-logo",
    d2: "him-key",
    d3: "him-clasp",
    d4: "him-locket",
    cal: "him-pocket",
    key: "him-key",
  },
};

const trayCache: Record<string, string> = {};
const iconCache: Record<string, string> = {};

function hex(h: string) {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });
}

function darkTokens(base: Theme, gem: string): Theme {
  const tray = shadeHex(base.tray, lum(base.tray) > 0.45 ? 0.28 : 0.62);
  const chrome: Slot = [liftHex(tray, 0.16), "felt"];
  return {
    ...base,
    dark: true,
    tray,
    ink: "#f0d2b4",
    onTray: "#f0d2b4",
    titleTray: "#f0d2b4",
    acc: gem,
    chrome,
    pulse: chrome,
    homePulse: chrome,
    chip: chrome,
    hero: [chrome[0], "quilt"],
    cta: [gem, base.cta[1] === "cu" ? "cu" : "gloss"],
    inv: [gem, base.inv[1] === "cu" ? "cu" : "gloss"],
    act: [chrome[0], "felt"],
    cards: [chrome, chrome, [chrome[0], "quilt"], chrome],
    pills: [chrome, chrome, chrome, chrome],
    ta: "#f0b0a0",
    icons: undefined,
  };
}

export async function trayUrl(themeKey: string, darken: boolean) {
  const key = themeKey + (darken ? "-dark" : "") + "-v2";
  if (trayCache[key]) return trayCache[key];
  const theme = THEME_MAP[themeKey];
  const color = darken ? shadeHex(theme.tray, lum(theme.tray) > 0.45 ? 0.28 : 0.55) : theme.tray;
  return (trayCache[key] = color);
}

export function swatchPair(themeId: string) {
  const family = COLOR_THEMES.find((t) => t.id === themeId) || COLOR_THEMES[0];
  const light = THEME_MAP[family.light].tray;
  const dark = family.dark ? THEME_MAP[family.dark].tray : shadeHex(light, lum(light) > 0.45 ? 0.32 : 0.62);
  return { light, dark: lum(dark) < 0.12 ? shadeHex(family.gem, 0.45) : dark };
}

export function resolveTheme(themeId: string, mode: Mode): { theme: Theme; trayKey: string; darkenTray: boolean; gem: string; family: (typeof COLOR_THEMES)[number] } {
  const family = COLOR_THEMES.find((t) => t.id === themeId) || COLOR_THEMES.find((t) => t.id === "sand")!;
  if (mode === "light") {
    const theme = { ...THEME_MAP[family.light], icons: undefined };
    return { theme, trayKey: family.light, darkenTray: false, gem: family.gem, family };
  }
  if (family.dark) {
    const theme = { ...THEME_MAP[family.dark], icons: undefined };
    return { theme, trayKey: family.dark, darkenTray: false, gem: family.gem, family };
  }
  const base = THEME_MAP[family.light];
  return { theme: darkTokens(base, family.gem), trayKey: family.light, darkenTray: true, gem: family.gem, family };
}

function recolorIcon(img: HTMLImageElement, iconSet: IconSet, metal: Metal, gem: string) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext("2d")!;
  x.drawImage(img, 0, 0);
  const data = x.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  const [gr, gg, gb] = hex(gem);
  const metalTarget = metal === "gold" ? [212, 164, 74] : [196, 202, 210];
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a < 12) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lumv = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const isGem = sat > 0.38 && lumv > 0.12 && lumv < 0.92;
    if (isGem && iconSet === "charms") {
      const shade = 0.45 + lumv * 0.7;
      d[i] = Math.min(255, gr * shade);
      d[i + 1] = Math.min(255, gg * shade);
      d[i + 2] = Math.min(255, gb * shade);
    } else if (iconSet === "charms" || metal) {
      const shade = 0.35 + lumv * 0.85;
      const mix = iconSet === "charms" ? 0.72 : 0.45;
      d[i] = r * (1 - mix) + metalTarget[0] * shade * mix;
      d[i + 1] = g * (1 - mix) + metalTarget[1] * shade * mix;
      d[i + 2] = b * (1 - mix) + metalTarget[2] * shade * mix;
    }
  }
  x.putImageData(data, 0, 0);
  return c.toDataURL("image/webp", 0.92);
}

export async function iconUrl(iconSet: IconSet, metal: Metal, gem: string, key: string) {
  const file = ICON_MAP[iconSet][key] || ICON_MAP[iconSet].logo;
  const cacheKey = `${iconSet}|${metal}|${gem}|${file}`;
  if (iconCache[cacheKey]) return iconCache[cacheKey];
  const img = await loadImg(`/assets/icons/${file}.webp`);
  const url = recolorIcon(img, iconSet, metal, gem);
  iconCache[cacheKey] = url;
  return url;
}

export function iconFile(iconSet: IconSet, key: string) {
  return ICON_MAP[iconSet][key] || ICON_MAP[iconSet].logo;
}

export function applyLookVars(el: HTMLElement, theme: Theme, tray: string, iconSet: IconSet) {
  const dk = !!theme.dark || lum(theme.tray) < 0.3;
  el.style.backgroundColor = tray.startsWith("#") ? tray : theme.tray;
  el.style.backgroundImage = `linear-gradient(145deg, rgba(255,255,255,.10), rgba(255,255,255,0) 38%, rgba(0,0,0,.10)), url(${napTexture()})`;
  el.style.backgroundSize = "auto, 128px 128px";
  el.style.backgroundBlendMode = "soft-light, overlay";
  el.style.setProperty("--ink", theme.ink);
  el.style.setProperty("--acc", theme.acc);
  el.style.setProperty("--ot", theme.onTray);
  el.style.setProperty("--tt", theme.titleTray);
  el.style.setProperty("--sh", dk ? "rgba(0,0,0,.55)" : "rgba(60,20,20,.32)");
  el.style.setProperty("--sh2", dk ? "rgba(0,0,0,.5)" : "rgba(60,20,20,.25)");
  el.style.setProperty("--tsh", lum(theme.titleTray) > 0.6 ? "0 2px 3px rgba(0,0,0,.45)" : "0 1px 0 rgba(255,255,255,.25)");
  el.style.setProperty("--osh", lum(theme.onTray) > 0.6 ? "0 1px 3px rgba(0,0,0,.4)" : "none");
  el.style.setProperty("--ta", theme.ta || theme.acc);
  el.style.setProperty("--dock-ink", inkFor(theme, theme.chrome));
  el.style.setProperty("--rs", dk ? "rgba(0,0,0,.6)" : "rgba(50,15,20,.35)");
  el.classList.toggle("dark", !!theme.dark);
  el.classList.toggle("deepray", dk);
  el.classList.toggle("charms", iconSet === "charms");
  el.classList.toggle("watch", iconSet === "watch");
  el.classList.toggle("cufflinks", iconSet === "cufflinks");
}
