import { Pixels, dither, rng } from "./pixels";

/** Everything behind (and below) the street: dusk sky, ridges, the hillside
 *  town, pine woods, fog and the stone wall. Layers repeat horizontally. */

export const LAYER_W = 640;

const SKY = ["#1b3049", "#27485f", "#3f6c78", "#6f9488", "#b9b483", "#f0bd78", "#f5965f"];

export function paintSky(w: number, h: number, horizon: number) {
  const p = new Pixels(w, h);
  const sunX = Math.round(w * (w < h ? 0.2 : 0.57));
  const sunY = horizon - 44;
  const r = rng(7);
  for (let y = 0; y < h; y++) {
    const t = Math.min(0.999, Math.max(0, y / horizon)) * (SKY.length - 1);
    const i = Math.floor(t);
    // Keep each band mostly flat and dither only where two bands meet.
    const f = Math.max(0, (t - i - 0.5) * 2);
    for (let x = 0; x < w; x++) p.dot(x, y, SKY[dither(x, y, f) ? i + 1 : i]);
  }
  for (let y = -30; y <= 30; y++)
    for (let x = -30; x <= 30; x++) {
      const d = Math.hypot(x, y);
      if (d < 13) p.dot(sunX + x, sunY + y, y < -3 ? "#fff1c2" : "#ffdf9a");
      else if (d < 30 && dither(sunX + x, sunY + y, 0.5 - (d - 13) / 20))
        p.dot(sunX + x, sunY + y, "#f7cf8c");
    }
  for (let i = 0; i < w / 9; i++) {
    const x = Math.floor(r() * w);
    const y = Math.floor(r() * horizon * 0.34);
    p.dot(x, y, r() > 0.6 ? "#e9e2c8" : "#8fb0ad");
  }
  return p.toCanvas();
}

/** Ridge line made only of whole waves per tile, so it repeats without a seam. */
function ridge(x: number, waves: [number, number, number][]) {
  const a = (x / LAYER_W) * Math.PI * 2;
  return waves.reduce((s, [n, amp, ph]) => s + Math.sin(a * n + ph) * amp, 0);
}

function paintRidge(
  h: number,
  mid: number,
  waves: [number, number, number][],
  fill: string,
  lit: string,
  haze: string,
) {
  const p = new Pixels(LAYER_W, h);
  let prev = 0;
  for (let x = 0; x < LAYER_W; x++) {
    const top = Math.round(mid + ridge(x, waves));
    for (let y = top; y < h; y++) {
      const depth = (y - top) / (h - top);
      p.dot(x, y, dither(x, y, depth * 1.3 - 0.25) ? haze : fill);
    }
    // Slopes that fall away toward the low sun catch its light.
    const lean = top - prev;
    for (let y = top; y < top + (lean >= 0 ? 2 : 1); y++) p.dot(x, y, lit);
    prev = top;
  }
  return p;
}

export function paintFarRidge() {
  return paintRidge(
    90,
    30,
    [[2, 12, 0.5], [5, 6, 2], [13, 2.5, 1], [31, 1.2, 4]],
    "#7f9d90",
    "#d8bd88",
    "#b3b68c",
  ).toCanvas();
}

type PineColors = { trunk: string; dark: string; mid: string; lit: string };

/** Benguet pine: bare lower trunk and a layered, open crown. */
export function pine(
  p: Pixels,
  x: number,
  base: number,
  h: number,
  c: PineColors,
  r: () => number,
) {
  const crown = Math.round(h * 0.78);
  const half = Math.max(2, Math.round(h * 0.2));
  const tier = Math.max(3, Math.round(h / 9));
  const thick = h > 44 ? 3 : h > 22 ? 2 : 1;
  p.wrapRect(x, base - h + 3, thick, h - 3, c.trunk);
  for (let y = 0; y < crown; y++) {
    const inTier = (y % tier) / tier;
    const grow = 0.18 + 0.82 * Math.sin((y / crown) * Math.PI * 0.62);
    const w = Math.max(0, Math.round(half * grow * (0.45 + 0.6 * inTier)));
    const l = w + (r() > 0.6 ? 1 : 0);
    const ri = w + (r() > 0.6 ? 1 : 0);
    const yy = base - h + y;
    for (let i = -l; i <= ri; i++) {
      const edge = i > ri - Math.max(1, w * 0.45);
      const low = inTier > 0.7 && i < w * 0.3;
      p.wrap(x + i, yy, low ? c.dark : edge && inTier < 0.75 ? c.lit : c.mid);
    }
  }
}

export type Light = { x: number; y: number; seed: number };

/** The hillside town: houses stacked up a ridge, half their windows lit. */
export function paintTown() {
  const h = 120;
  const p = paintRidge(
    h,
    34,
    [[1, 9, 2.4], [3, 10, 0.2], [7, 3, 3], [23, 1, 1]],
    "#44706f",
    "#8fa27c",
    "#5c8580",
  );
  const r = rng(21);
  const lights: Light[] = [];
  const walls = ["#7f9c8f", "#95a78f", "#6d8f8a", "#a9a985", "#87a0a0"];
  const roofs = ["#8f5f55", "#5a6f72", "#a06a55", "#4f6a5c", "#7a5560"];
  const trees = { trunk: "#34585a", dark: "#2c5254", mid: "#386362", lit: "#5f8671" };
  const topAt = (x: number) =>
    Math.round(34 + ridge(x, [[1, 9, 2.4], [3, 10, 0.2], [7, 3, 3]]));

  for (let row = 0; row < 8; row++) {
    let x = Math.floor(r() * 14);
    while (x < LAYER_W - 14) {
      const y = topAt(x) + 10 + row * 8 + Math.floor(r() * 4);
      if (r() < 0.62) {
        const w = 7 + Math.floor(r() * 7);
        const bh = 6 + Math.floor(r() * 4);
        const wall = walls[Math.floor(r() * walls.length)];
        const roof = roofs[Math.floor(r() * roofs.length)];
        p.rect(x, y - bh, w, bh, wall);
        p.rect(x, y - bh, 1, bh, "#57797a");
        p.rect(x - 1, y - bh - 2, w + 2, 2, roof);
        p.rect(x + 1, y - bh - 3, w - 2, 1, roof);
        for (let wx = x + 2; wx < x + w - 2; wx += 4) {
          const on = r() < 0.6;
          p.rect(wx, y - bh + 2, 2, 2, on ? "#ffd27a" : "#48696c");
          if (on && r() < 0.35) lights.push({ x: wx, y: y - bh + 2, seed: r() });
        }
        x += w + 1 + Math.floor(r() * 7);
      } else {
        pine(p, x + 3, y, 11 + Math.floor(r() * 10), trees, r);
        x += 6 + Math.floor(r() * 6);
      }
    }
  }
  return { canvas: p.toCanvas(), lights };
}

/** Dark pine woods directly behind the street. */
export function paintWoods() {
  const h = 130;
  const p = new Pixels(LAYER_W, h);
  const r = rng(5);
  const back = { trunk: "#1d4145", dark: "#1a3d42", mid: "#234b4e", lit: "#33605b" };
  const front = { trunk: "#12292f", dark: "#10272d", mid: "#173539", lit: "#264d49" };
  for (let x = 0; x < LAYER_W; x += 15 + Math.floor(r() * 15))
    pine(p, x, h - 14, 34 + Math.floor(r() * 26), back, r);
  for (let x = 6; x < LAYER_W; ) {
    // Clearings let the town show through.
    if (r() < 0.2) x += 55 + Math.floor(r() * 35);
    pine(p, x, h - 6, 50 + Math.floor(r() * 46), front, r);
    x += 22 + Math.floor(r() * 30);
  }
  for (let x = 0; x < LAYER_W; x++) {
    const top = Math.round(h - 17 + ridge(x, [[9, 2, 0], [27, 1.6, 2], [61, 1, 1]]));
    p.rect(x, top, 1, h - top, "#173539");
    if (x % 5 < 2) p.dot(x, top, "#264d49");
  }
  return p.toCanvas();
}

/** Long flat wisps, dithered at the edges. */
export function paintFog() {
  const h = 44;
  const p = new Pixels(LAYER_W, h);
  const r = rng(11);
  for (let i = 0; i < 22; i++) {
    const cx = r() * LAYER_W;
    const cy = 10 + r() * 24;
    const rx = 40 + r() * 60;
    const ry = 3 + r() * 6;
    for (let y = -Math.ceil(ry); y <= ry; y++)
      for (let x = -Math.ceil(rx); x <= rx; x++) {
        const d = (x / rx) ** 2 + (y / ry) ** 2;
        const X = Math.round(cx + x);
        const Y = Math.round(cy + y);
        if (dither(X, Y, (1 - d) * 2.4)) p.wrap(X, Y, "#c3cdb4");
      }
  }
  return p.toCanvas();
}

export function paintClouds() {
  const h = 60;
  const p = new Pixels(LAYER_W, h);
  const r = rng(40);
  for (let i = 0; i < 9; i++) {
    const cx = Math.round((i + r() * 0.7) * (LAYER_W / 9));
    const cy = 12 + Math.floor(r() * 40);
    const len = 18 + Math.floor(r() * 34);
    for (let k = 0; k < 4; k++) {
      const w = Math.round(len * [0.45, 0.8, 1, 0.6][k]);
      const off = Math.round((r() - 0.5) * len * 0.3);
      p.wrapRect(cx + off - (w >> 1), cy + k * 2, w, 2, k < 2 ? "#e8c79a" : "#a9a893");
    }
  }
  return p.toCanvas();
}

export const GROUND_H = 170;
export const GROUND_W = 320;

/** The street edge, seen in section: kerb, then a riprap wall, then the slope. */
export function paintGround() {
  const p = new Pixels(GROUND_W, GROUND_H);
  const r = rng(3);
  p.rect(0, 0, GROUND_W, 7, "#a79c86");
  p.rect(0, 0, GROUND_W, 1, "#e0cfa6");
  p.rect(0, 1, GROUND_W, 1, "#c4b592");
  p.rect(0, 5, GROUND_W, 2, "#6f6a60");
  for (let x = 12; x < GROUND_W; x += 32) p.rect(x, 1, 1, 5, "#7d7566");
  const wall = 46;
  p.rect(0, 7, GROUND_W, wall, "#2c3a3a");
  const tones = [
    ["#5d6a64", "#7f897a", "#46534f"],
    ["#6b6f66", "#8f8f7c", "#50564f"],
    ["#556460", "#74827a", "#3f4d4b"],
    ["#776f62", "#998c74", "#5a554d"],
  ];
  for (let row = 0, y = 8; y < wall + 4; row++) {
    const rowH = 6 + (row % 3);
    let x = 0;
    while (x < GROUND_W) {
      let w = 8 + Math.floor(r() * 9);
      if (GROUND_W - x - w < 8) w = GROUND_W - x;
      const [mid, lit, dark] = tones[Math.floor(r() * tones.length)];
      const sh = rowH - (r() < 0.3 ? 1 : 0);
      p.blob(x, y, w - 1, sh, mid);
      p.rect(x + 1, y, w - 3, 1, lit);
      p.rect(x + w - 2, y + 1, 1, sh - 3, lit);
      p.rect(x + 1, y + sh - 1, w - 3, 1, dark);
      x += w;
    }
    y += rowH + 1;
  }
  // Moss and ferns growing out of the joints.
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * GROUND_W);
    const y = 7 + Math.floor(r() * wall * 0.8);
    const w = 3 + Math.floor(r() * 6);
    p.wrapRect(x, y, w, 2, "#4f7a4a");
    p.wrapRect(x + 1, y + 2, Math.max(1, w - 3), 2, "#355c40");
  }
  const bottom = 7 + wall;
  p.rect(0, bottom, GROUND_W, GROUND_H - bottom, "#142a2c");
  for (let x = 0; x < GROUND_W; x += 2) {
    const t = Math.floor(r() * 9);
    p.rect(x, bottom - t, 2, t + 4, t > 5 ? "#1f4440" : "#193638");
  }
  for (let i = 0; i < 70; i++)
    p.wrapRect(
      Math.floor(r() * GROUND_W),
      bottom + 6 + Math.floor(r() * 100),
      3 + Math.floor(r() * 5),
      1,
      "#1f3f3f",
    );
  return p.toCanvas();
}
