/** A tiny software pixel buffer. All art is painted once into these, then
 *  blitted as plain canvases, so a frame costs only a handful of drawImage calls. */

const cache = new Map<string, number>();

function toABGR(hex: string): number {
  let v = cache.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.slice(1), 16);
    v =
      (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
    cache.set(hex, v);
  }
  return v;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Ordered dither: true for roughly `amount` (0–1) of the pixels. */
export const dither = (x: number, y: number, amount: number) =>
  amount > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

export function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 3×5 sign lettering, one number per row (3 bits). N needs a fourth column. */
const FONT: Record<string, number[]> = {
  A: [2, 5, 7, 5, 5],
  B: [6, 5, 6, 5, 6],
  C: [3, 4, 4, 4, 3],
  D: [6, 5, 5, 5, 6],
  E: [7, 4, 6, 4, 7],
  G: [3, 4, 5, 5, 3],
  I: [7, 2, 2, 2, 7],
  J: [1, 1, 1, 5, 2],
  K: [5, 5, 6, 5, 5],
  L: [4, 4, 4, 4, 7],
  N: [9, 13, 11, 9, 9],
  O: [2, 5, 5, 5, 2],
  P: [6, 5, 6, 4, 4],
  R: [6, 5, 6, 5, 5],
  S: [3, 4, 2, 1, 6],
  T: [7, 2, 2, 2, 2],
  U: [5, 5, 5, 5, 7],
  V: [5, 5, 5, 5, 2],
  X: [5, 5, 2, 5, 5],
  Y: [5, 5, 2, 2, 2],
  "+": [0, 2, 7, 2, 0],
  "#": [5, 7, 5, 7, 5],
  "!": [2, 2, 2, 0, 2],
};

const glyphWidth = (ch: string) => (ch === "N" ? 4 : 3);

export const textWidth = (s: string) =>
  [...s].reduce((w, ch) => w + glyphWidth(ch) + 1, -1);

export class Pixels {
  readonly data: Uint32Array;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Uint32Array(w * h);
  }

  dot(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h)
      this.data[y * this.w + x] = toABGR(c);
  }

  /** Like dot, but wraps horizontally: used by the repeating parallax layers. */
  wrap(x: number, y: number, c: string) {
    this.dot(((x % this.w) + this.w) % this.w, y, c);
  }

  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) this.dot(i, j, c);
  }

  wrapRect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) this.wrap(i, j, c);
  }

  /** Rectangle with the four corner pixels left out. */
  blob(x: number, y: number, w: number, h: number, c: string) {
    this.rect(x + 1, y, w - 2, h, c);
    this.rect(x, y + 1, w, h - 2, c);
  }

  text(s: string, x: number, y: number, c: string) {
    for (const ch of s) {
      const w = glyphWidth(ch);
      FONT[ch]?.forEach((row, j) => {
        for (let b = 0; b < w; b++)
          if (row & (1 << (w - 1 - b))) this.dot(x + b, y + j, c);
      });
      x += w + 1;
    }
  }

  centerText(s: string, cx: number, y: number, c: string) {
    this.text(s, Math.round(cx - textWidth(s) / 2), y, c);
  }

  sprite(rows: string[], x: number, y: number, colors: Record<string, string>) {
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (colors[ch]) this.dot(x + i, y + j, colors[ch]);
      }),
    );
  }

  toCanvas(flip = false): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = this.w;
    c.height = this.h;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(this.w, this.h);
    const out = new Uint32Array(img.data.buffer);
    if (flip) {
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++)
          out[y * this.w + x] = this.data[y * this.w + (this.w - 1 - x)];
    } else out.set(this.data);
    ctx.putImageData(img, 0, 0);
    return c;
  }
}
