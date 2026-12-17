import type { PlaceId } from "@/data/places";
import { pine } from "./backdrop";
import { Pixels, rng, textWidth } from "./pixels";

/** The street: buildings, lamps and props, painted into one wide canvas whose
 *  bottom edge is the kerb. */

export const STREET_H = 112;
export const WORLD_W = 1410;
/** The painted canvas starts this far left of world x = 0. */
export const STREET_PAD = 60;

/** x is where Luigi stands to open the place; top is where its marker floats. */
export const DOORS: Record<PlaceId, { x: number; top: number; from: number; to: number }> = {
  about: { x: 112, top: 82, from: 62, to: 146 },
  experience: { x: 241, top: 80, from: 196, to: 286 },
  projects: { x: 450, top: 74, from: 400, to: 500 },
  skills: { x: 640, top: 62, from: 605, to: 677 },
  training: { x: 840, top: 78, from: 790, to: 890 },
  education: { x: 1060, top: 82, from: 996, to: 1124 },
  contact: { x: 1270, top: 56, from: 1230, to: 1316 },
};

export const LAMPS = [168, 346, 552, 735, 940, 1180, 1366];
export const FLAG = { x: 1150, y: 78 };
export const SMOKE = { x: 84, y: 84 };
export const JEEP = { x: 1234, w: 76, h: 44 };

const INK = "#16282b";
const WARM = "#ffd27a";
const WARM_HI = "#fff0bd";

function sign(p: Pixels, s: string, cx: number, y: number, bg: string, fg: string) {
  const w = textWidth(s) + 8;
  const x = Math.round(cx - w / 2);
  p.rect(x, y, w, 11, INK);
  p.rect(x + 1, y + 1, w - 2, 9, bg);
  p.centerText(s, cx, y + 3, fg);
}

function litWindow(p: Pixels, x: number, y: number, w: number, h: number, frame: string) {
  p.rect(x - 1, y - 1, w + 2, h + 2, frame);
  p.rect(x, y, w, h, WARM);
  p.rect(x, y, w, Math.ceil(h / 3), WARM_HI);
  p.rect(x + (w >> 1), y, 1, h, frame);
  p.rect(x, y + (h >> 1), w, 1, frame);
  p.rect(x - 1, y + h + 1, w + 2, 1, INK);
}

/** Corrugated iron roof: ribs every 4 px, lit along the top. */
function ironRoof(p: Pixels, x: number, y: number, w: number, h: number, c: [string, string, string]) {
  for (let j = 0; j < h; j++) {
    const inset = Math.round((h - 1 - j) * 1.1);
    for (let i = inset; i < w - inset; i++)
      p.dot(x + i, y + j, j === 0 ? c[2] : i % 4 === 0 ? c[0] : i % 4 === 1 ? c[2] : c[1]);
  }
  p.rect(x, y + h, w, 1, INK);
}

function house(p: Pixels, x: number, b: number) {
  // Upper floor in timber boards over a plastered ground floor.
  p.rect(x + 4, b - 30, 76, 30, "#b7a988");
  p.rect(x + 4, b - 30, 76, 3, "#8d8169");
  p.rect(x + 4, b - 5, 76, 5, "#7d8378");
  p.rect(x, b - 56, 84, 26, "#8a5a44");
  for (let y = b - 55; y < b - 30; y += 4) {
    p.rect(x, y, 84, 1, "#a87155");
    p.rect(x, y + 3, 84, 1, "#6b4437");
  }
  p.rect(x, b - 31, 84, 2, "#513530");
  p.rect(x + 18, b - 84, 7, 14, "#7d766c");
  p.rect(x + 17, b - 85, 9, 2, "#a39a88");
  ironRoof(p, x - 6, b - 73, 96, 17, ["#7c3533", "#a84a40", "#cf6a51"]);
  litWindow(p, x + 9, b - 50, 14, 13, "#4a302b");
  litWindow(p, x + 60, b - 50, 14, 13, "#4a302b");
  sign(p, "ABOUT", x + 42, b - 48, "#f1ecd9", "#16282b");
  // Balcony rail.
  p.rect(x - 2, b - 37, 88, 1, "#d9b98a");
  for (let i = x; i < x + 84; i += 4) p.rect(i, b - 36, 1, 5, "#c49f74");
  litWindow(p, x + 11, b - 23, 16, 11, "#54604f");
  p.rect(x + 42, b - 25, 16, 25, "#3d2a2a");
  p.rect(x + 44, b - 23, 12, 23, "#6b8f6a");
  p.rect(x + 46, b - 21, 8, 7, WARM);
  p.rect(x + 46, b - 12, 8, 9, "#557555");
  p.dot(x + 54, b - 11, WARM_HI);
  // Potted plants by the step.
  for (const px of [x + 33, x + 63, x + 71]) {
    p.blob(px - 1, b - 11, 8, 7, "#3f7a4c");
    p.rect(px + 1, b - 12, 3, 2, "#68a35a");
    p.dot(px, b - 8, "#f2855c");
    p.dot(px + 4, b - 10, "#f2855c");
    p.rect(px, b - 5, 6, 5, "#a3563f");
    p.rect(px, b - 5, 6, 1, "#c97653");
  }
}

function office(p: Pixels, x: number, b: number) {
  // Concrete studio: desks behind a ribbon window, a glass lobby below.
  p.rect(x, b - 66, 90, 66, "#9aaea6");
  p.rect(x, b - 66, 2, 66, "#71877f");
  p.rect(x + 88, b - 66, 2, 66, "#c3d0c0");
  p.rect(x - 2, b - 70, 94, 4, "#5c726d");
  p.rect(x - 2, b - 70, 94, 1, "#c3d0c0");
  // Water tank and antenna on the roof.
  p.rect(x + 64, b - 79, 14, 9, "#4f7f93");
  p.rect(x + 64, b - 79, 14, 2, "#86b3bd");
  p.rect(x + 66, b - 71, 2, 1, INK);
  p.rect(x + 74, b - 71, 2, 1, INK);
  p.rect(x + 12, b - 80, 1, 10, INK);
  for (const [k, w] of [[80, 9], [78, 7], [76, 5]]) p.rect(x + 12 - (w >> 1), b - k, w, 1, INK);
  sign(p, "EXPERIENCE", x + 45, b - 64, "#27434f", WARM_HI);
  p.rect(x + 5, b - 50, 80, 19, INK);
  p.rect(x + 6, b - 49, 78, 17, WARM);
  p.rect(x + 6, b - 49, 78, 5, WARM_HI);
  const people: [string, string][] = [["#3f7a8a", "#241b22"], ["#c23f3c", "#5b4438"], ["#4f8069", "#241b22"]];
  people.forEach(([shirt, hair], i) => {
    const dx = x + 8 + i * 26;
    p.rect(dx + 4, b - 45, 5, 3, hair);
    p.rect(dx + 5, b - 43, 4, 3, "#c98f6b");
    p.rect(dx + 3, b - 40, 7, 5, shirt);
    p.rect(dx + 12, b - 43, 8, 6, INK);
    p.rect(dx + 13, b - 42, 6, 4, "#7fe0d0");
    p.rect(dx + 15, b - 37, 2, 2, INK);
    p.rect(dx, b - 35, 22, 1, "#6b4437");
    p.rect(dx, b - 34, 22, 2, "#a87155");
  });
  for (const k of [31, 57]) p.rect(x + k, b - 49, 1, 17, INK);
  p.rect(x, b - 29, 90, 2, "#71877f");
  for (const wx of [x + 7, x + 63]) {
    p.rect(wx - 1, b - 24, 22, 17, INK);
    p.rect(wx, b - 23, 20, 15, "#7fc4c0");
    p.rect(wx, b - 23, 20, 4, "#b8e3d4");
    p.rect(wx + 10, b - 23, 1, 15, INK);
    p.rect(wx - 1, b - 5, 22, 5, "#6b4437");
    for (let i = 0; i < 5; i++) p.blob(wx - 1 + i * 4, b - 9 + (i % 2), 5, 5, i % 2 ? "#68a35a" : "#3f7a4c");
  }
  p.rect(x + 31, b - 27, 28, 3, "#c23f3c");
  p.rect(x + 31, b - 27, 28, 1, "#e8684f");
  p.rect(x + 35, b - 24, 20, 24, INK);
  for (const dx of [x + 37, x + 46]) {
    p.rect(dx, b - 22, 7, 22, WARM);
    p.rect(dx, b - 22, 7, 6, WARM_HI);
  }
  p.rect(x + 42, b - 13, 1, 4, INK);
  p.rect(x + 47, b - 13, 1, 4, INK);
  p.rect(x + 32, b - 2, 26, 2, "#8f8676");
}

function arcade(p: Pixels, x: number, b: number) {
  p.rect(x, b - 62, 100, 62, "#27434f");
  for (let y = b - 60; y < b; y += 5)
    for (let i = 0; i < 100; i += 10) {
      p.rect(x + i + ((y >> 0) % 2 ? 5 : 0), y, 1, 4, "#1f3843");
    }
  for (let y = b - 56; y < b; y += 5) p.rect(x, y, 100, 1, "#1f3843");
  p.rect(x - 3, b - 66, 106, 5, "#3c6270");
  p.rect(x - 3, b - 66, 106, 1, "#7fa7a6");
  // Marquee.
  p.rect(x + 22, b - 64, 56, 19, INK);
  p.rect(x + 24, b - 62, 52, 15, "#c23f3c");
  p.rect(x + 24, b - 62, 52, 2, "#e8684f");
  p.centerText("PROJECTS", x + 50, b - 56, WARM_HI);
  // Wide shop window with two cabinets playing.
  const wy = b - 36;
  for (const wx of [x + 7, x + 63]) {
    p.rect(wx - 2, wy - 2, 34, 28, "#162a33");
    p.rect(wx, wy, 30, 24, "#3b2d4a");
    p.rect(wx, wy, 30, 4, "#564069");
    for (const k of [2, 16]) {
      const c = k === 2 ? "#e0a13f" : "#4fa3a0";
      p.rect(wx + k, wy + 3, 12, 21, c);
      p.rect(wx + k, wy + 3, 12, 4, "#f1ecd9");
      p.rect(wx + k + 1, wy + 8, 10, 7, INK);
      p.rect(wx + k, wy + 16, 12, 2, "#16282b");
      p.dot(wx + k + 3, wy + 15, "#e8684f");
      p.rect(wx + k + 7, wy + 15, 2, 1, WARM);
      p.rect(wx + k, wy + 18, 2, 6, "#16282b");
    }
  }
  p.rect(x + 41, b - 31, 18, 31, INK);
  p.rect(x + 43, b - 29, 14, 29, "#7fc4c0");
  p.rect(x + 43, b - 29, 14, 8, "#b8e3d4");
  p.rect(x + 50, b - 29, 1, 29, INK);
  p.rect(x + 47, b - 15, 2, 5, WARM_HI);
  p.rect(x + 52, b - 15, 2, 5, WARM_HI);
  p.rect(x + 38, b - 2, 24, 2, "#8f8676");
}

/** Arcade screens, relative to the street: animated by the engine. */
export const SCREENS = [410, 424, 466, 480].map((x) => ({ x, y: 28, w: 10, h: 7 }));

function store(p: Pixels, x: number, b: number) {
  // Sari-sari store: counter, grille and sachets hanging in strips.
  p.rect(x, b - 46, 72, 46, "#5f8f86");
  for (let i = 0; i < 72; i += 6) p.rect(x + i, b - 46, 1, 46, "#4b766f");
  p.rect(x + 2, b - 46, 1, 46, "#86b3a3");
  p.rect(x + 7, b - 36, 46, 22, INK);
  p.rect(x + 8, b - 35, 44, 20, "#e2ab58");
  p.rect(x + 8, b - 35, 44, 5, WARM_HI);
  const goods = ["#c23f3c", "#3f7a8a", "#f1ecd9", "#4f8f4d", "#f2855c", "#7a4f86"];
  for (let s = 0; s < 2; s++) {
    p.rect(x + 8, b - 24 + s * 8, 44, 1, "#7b4a32");
    for (let i = 0; i < 9; i++) {
      const c = goods[(i * 5 + s * 3) % goods.length];
      const h = 3 + ((i * 7 + s) % 3);
      p.rect(x + 10 + i * 5 - (i % 2), b - 24 + s * 8 - h, 3, h, c);
    }
  }
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 3; j++)
      p.rect(x + 9 + i * 6, b - 35 + j * 4, 3, 3, goods[(i + j) % goods.length]);
  p.rect(x + 5, b - 15, 50, 3, "#c49f74");
  p.rect(x + 5, b - 12, 50, 1, "#6b4437");
  p.rect(x + 5, b - 11, 50, 11, "#8a5a44");
  for (let i = 0; i < 50; i += 10) p.rect(x + 5 + i, b - 11, 1, 11, "#6b4437");
  p.rect(x + 57, b - 33, 12, 33, "#3d2a2a");
  p.rect(x + 58, b - 32, 10, 32, "#a3563f");
  p.rect(x + 60, b - 29, 6, 10, "#c97653");
  p.dot(x + 66, b - 15, WARM);
  // Striped awning with a scalloped edge.
  for (let i = -4; i < 76; i++) {
    const c = Math.floor((i + 4) / 5) % 2 ? "#f1ecd9" : "#c23f3c";
    const d = Math.floor((i + 4) / 5) % 2 ? "#cfc7ad" : "#943033";
    p.rect(x + i, b - 47, 1, 8, c);
    p.rect(x + i, b - 39, 1, (i + 4) % 5 === 0 || (i + 4) % 5 === 4 ? 1 : 3, d);
  }
  sign(p, "SKILLS", x + 36, b - 58, WARM, INK);
  // Crates of soft drinks.
  p.rect(x + 76, b - 9, 13, 9, "#c23f3c");
  p.rect(x + 76, b - 5, 13, 1, "#943033");
  for (let i = 0; i < 4; i++) p.rect(x + 77 + i * 3, b - 12, 2, 4, "#5c8f6a");
}

function hall(p: Pixels, x: number, b: number) {
  // Open-sided hall with a projector running.
  p.rect(x + 4, b - 44, 92, 44, "#3a5a55");
  p.rect(x + 4, b - 10, 92, 10, "#2f4a48");
  p.rect(x + 22, b - 41, 56, 27, INK);
  p.rect(x + 24, b - 39, 52, 23, "#e8f0dd");
  p.rect(x + 28, b - 22, 44, 1, "#8fa8a0");
  [5, 8, 7, 12, 15].forEach((h, i) =>
    p.rect(x + 31 + i * 8, b - 22 - h, 5, h, ["#7fc4c0", "#5d9fa3", "#f2855c", "#5d9fa3", "#c23f3c"][i]),
  );
  for (let i = 0; i < 6; i++) {
    const cx = x + 13 + i * 14;
    p.rect(cx, b - 10, 7, 4, "#c49f74");
    p.rect(cx, b - 10, 7, 1, "#e6c796");
    p.rect(cx, b - 6, 1, 6, "#8a6a50");
    p.rect(cx + 6, b - 6, 1, 6, "#8a6a50");
  }
  for (const cx of [x + 2, x + 94]) {
    p.rect(cx, b - 46, 5, 46, "#d8cfae");
    p.rect(cx, b - 46, 1, 46, "#9c9a82");
    p.rect(cx - 1, b - 4, 7, 4, "#8f8c78");
  }
  // Gable.
  for (let j = 0; j < 18; j++) {
    const half = 16 + Math.round(j * 2.3);
    p.rect(x + 50 - half, b - 62 + j, half * 2, 1, "#49756b");
    p.rect(x + 50 - half, b - 62 + j, 4, 1, "#8fb596");
    p.rect(x + 46 + half, b - 62 + j, 4, 1, "#b5cf9f");
  }
  p.rect(x + 34, b - 63, 32, 1, "#b5cf9f");
  p.rect(x - 8, b - 44, 116, 2, INK);
  sign(p, "TRAINING", x + 50, b - 58, "#f1ecd9", "#943033");
}

function school(p: Pixels, x: number, b: number) {
  p.rect(x, b - 58, 128, 58, "#dccfa8");
  p.rect(x, b - 58, 128, 3, "#b5a987");
  p.rect(x, b - 31, 128, 3, "#4f8069");
  p.rect(x, b - 6, 128, 6, "#4f8069");
  ironRoof(p, x - 6, b - 69, 140, 11, ["#2f5d50", "#3f7a66", "#68a383"]);
  for (let i = 0; i < 6; i++) {
    if (i === 2 || i === 3) continue;
    const wx = x + 6 + i * 20 + (i > 3 ? 2 : 0);
    litWindow(p, wx, b - 50, 13, 14, "#3c6656");
    litWindow(p, wx, b - 24, 13, 13, "#3c6656");
  }
  // Entrance bay.
  p.rect(x + 43, b - 74, 42, 74, "#efe4bf");
  p.rect(x + 43, b - 74, 2, 74, "#c2b58f");
  p.rect(x + 83, b - 74, 2, 74, "#fff4d0");
  for (let j = 0; j < 8; j++)
    p.rect(x + 42 + j * 2, b - 75 - j, 44 - j * 4, 1, j === 7 ? "#68a383" : "#3f7a66");
  p.blob(x + 58, b - 72, 12, 12, INK);
  p.blob(x + 59, b - 71, 10, 10, "#f1ecd9");
  p.rect(x + 63, b - 70, 1, 5, INK);
  p.rect(x + 63, b - 66, 4, 1, INK);
  sign(p, "EDUCATION", x + 64, b - 56, "#3f7a66", WARM_HI);
  litWindow(p, x + 50, b - 41, 28, 7, "#3c6656");
  p.rect(x + 53, b - 27, 22, 27, INK);
  p.rect(x + 55, b - 25, 8, 25, "#8a5a44");
  p.rect(x + 65, b - 25, 8, 25, "#8a5a44");
  p.rect(x + 57, b - 22, 4, 8, WARM);
  p.rect(x + 67, b - 22, 4, 8, WARM);
  p.rect(x + 48, b - 3, 32, 1, "#f1ecd9");
  p.rect(x + 46, b - 2, 36, 2, "#a79c86");
}

function waitingShed(p: Pixels, x: number, b: number) {
  p.rect(x, b - 36, 2, 36, "#8fa8a0");
  p.rect(x + 22, b - 36, 2, 36, "#8fa8a0");
  ironRoof(p, x - 5, b - 41, 34, 5, ["#2d5967", "#3f7a8a", "#7fc4c0"]);
  p.rect(x + 2, b - 12, 20, 2, "#c49f74");
  p.rect(x + 4, b - 10, 2, 10, "#6b4437");
  p.rect(x + 18, b - 10, 2, 10, "#6b4437");
  p.rect(x + 5, b - 31, 14, 12, "#f1ecd9");
  p.rect(x + 7, b - 29, 10, 1, "#c23f3c");
  for (const k of [26, 24, 22]) p.rect(x + 7, b - k, 8, 1, "#8fa8a0");
}

export function paintJeep() {
  const p = new Pixels(JEEP.w, JEEP.h);
  const b = JEEP.h;
  const steel = "#b9c9c2";
  // Long cabin, then the bonnet facing right.
  p.rect(2, b - 30, 54, 22, steel);
  p.rect(2, b - 33, 56, 3, "#e5efe0");
  p.rect(4, b - 34, 50, 1, "#8fa8a0");
  p.rect(54, b - 19, 18, 12, steel);
  p.rect(54, b - 20, 17, 1, "#f1f6e8");
  p.rect(5, b - 28, 41, 9, INK);
  for (const i of [5, 16, 27, 38]) {
    p.rect(i, b - 28, 8, 8, "#e2ab58");
    p.rect(i, b - 28, 8, 3, WARM_HI);
  }
  p.rect(49, b - 28, 8, 9, INK);
  p.rect(50, b - 27, 6, 7, "#a8d5d0");
  // Painted bands, the pride of every jeepney.
  p.rect(2, b - 18, 60, 3, "#c23f3c");
  p.rect(2, b - 15, 60, 2, WARM);
  p.rect(2, b - 13, 60, 2, "#3f7a8a");
  for (let i = 5; i < 58; i += 7) p.rect(i, b - 17, 2, 1, WARM_HI);
  p.rect(2, b - 9, 70, 2, "#6f827f");
  p.rect(70, b - 18, 3, 10, "#e5efe0");
  p.blob(67, b - 17, 4, 4, WARM_HI);
  p.rect(72, b - 9, 4, 3, "#8fa8a0");
  p.rect(62, b - 23, 3, 3, "#e5efe0");
  p.rect(0, b - 10, 3, 3, "#6f827f");
  for (const wx of [10, 55]) {
    p.blob(wx, b - 11, 11, 11, "#121d20");
    p.blob(wx + 3, b - 8, 5, 5, "#b9c9c2");
    p.dot(wx + 5, b - 6, "#121d20");
  }
  sign(p, "CONTACT", 29, 0, "#c23f3c", WARM_HI);
  return p.toCanvas();
}

function fence(p: Pixels, from: number, to: number, b: number) {
  for (let x = from; x < to; x += 9) {
    p.rect(x, b - 15, 2, 15, "#6f5a48");
    p.rect(x + 1, b - 15, 1, 15, "#a38763");
  }
  p.rect(from, b - 13, to - from - 6, 1, "#a38763");
  p.rect(from, b - 8, to - from - 6, 1, "#8a7054");
}

function lamp(p: Pixels, x: number, b: number) {
  p.rect(x, b - 46, 2, 46, "#1b3034");
  p.rect(x + 1, b - 46, 1, 46, "#49676a");
  p.rect(x - 1, b - 4, 4, 4, "#1b3034");
  p.rect(x - 3, b - 52, 8, 1, "#1b3034");
  p.rect(x - 2, b - 51, 6, 5, WARM_HI);
  p.rect(x - 2, b - 47, 6, 1, WARM);
  p.rect(x - 1, b - 54, 4, 2, "#1b3034");
}

export function paintStreet() {
  const p = new Pixels(WORLD_W + STREET_PAD * 2, STREET_H);
  const b = STREET_H;
  const o = STREET_PAD;
  const r = rng(99);
  const tree = { trunk: "#5b4438", dark: "#23514a", mid: "#33705a", lit: "#6a9d62" };
  const treeAt: [number, number][] = [
    [-34, 84], [18, 70], [158, 88], [322, 92], [376, 62], [574, 88], [588, 60],
    [716, 96], [762, 74], [916, 90], [962, 66], [1202, 78], [1346, 96], [1390, 80], [1436, 92],
  ];
  for (const [x, h] of treeAt) pine(p, o + x, b, h, tree, r);
  for (const [f, t] of [[-58, 54], [152, 192], [292, 396], [506, 600], [698, 786], [898, 988], [1160, 1200], [1326, 1468]])
    fence(p, o + f, o + t, b);
  house(p, o + 62, b);
  office(p, o + 196, b);
  arcade(p, o + 400, b);
  store(p, o + 605, b);
  hall(p, o + 790, b);
  school(p, o + 996, b);
  waitingShed(p, o + 1190, b);
  p.rect(o + FLAG.x, b - FLAG.y - 2, 2, FLAG.y + 2, "#d8cfae");
  p.rect(o + FLAG.x - 3, b - 4, 8, 4, "#8f8c78");
  for (const x of LAMPS) lamp(p, o + x, b);
  // Grass and flowers where walls and fences meet the kerb.
  const doors = Object.values(DOORS);
  for (let x = -STREET_PAD; x < WORLD_W + STREET_PAD; x += 2) {
    const wall = doors.some((d) => x > d.from - 4 && x < d.to + 2);
    if (wall) continue;
    const h = 2 + Math.floor(r() * 4);
    p.rect(o + x, b - h, 2, h, r() > 0.5 ? "#4f8a52" : "#38694a");
    if (r() > 0.75) p.dot(o + x, b - h, "#8fb865");
    if (r() > 0.93) p.rect(o + x, b - h - 2, 2, 2, r() > 0.5 ? "#f2855c" : "#f1ecd9");
  }
  return p.toCanvas();
}
