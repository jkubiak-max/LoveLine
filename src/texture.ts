let napUrl = "";

function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function napTexture() {
  if (napUrl) return napUrl;
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fiber = hash(x * 0.7, y * 1.8) * 0.55 + hash(x * 2.4, y * 0.6) * 0.45;
      const nap = hash(x, y) * 0.35 + fiber * 0.65;
      const v = 118 + nap * 70;
      const i = (y * size + x) * 4;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  napUrl = c.toDataURL("image/png");
  return napUrl;
}

export function shadeHex(hex: string, amount: number) {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const out = n.map((v) => Math.max(0, Math.min(255, Math.round(v * amount))));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function liftHex(hex: string, amount: number) {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const out = n.map((v) => Math.max(0, Math.min(255, Math.round(v + (255 - v) * amount))));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
