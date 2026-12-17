import { Pixels } from "./pixels";

/** Luigi and the street dog. Frames face right; a mirrored copy faces left. */

export type Frame = { right: HTMLCanvasElement; left: HTMLCanvasElement };

const both = (p: Pixels): Frame => ({ right: p.toCanvas(), left: p.toCanvas(true) });

export const HERO_W = 18;
export const HERO_H = 28;

const C = {
  h: "#241b22", // hair
  H: "#49373c",
  s: "#c98a5e", // skin
  S: "#9c5f45",
  g: "#4a2f2c", // glasses
  l: "#e3b48a", // lens tint
  w: "#f4f1e2",
  k: "#1a1418",
  b: "#2c333d", // blazer
  B: "#4b5563",
  d: "#1d222a",
  c: "#a3b394", // shirt
  p: "#3f4a5e", // trousers
  P: "#2d3646",
  o: "#5a3a2e", // shoes
};

const HEAD = [
  ".....hhhhhh.....",
  "...hhhHHHHhhh...",
  "..hhHHHhhhhHhh..",
  "..hhhhhhhhhhhh..",
  ".hhhhhshhhsshh..",
  ".hhhsssssssssh..",
  ".hhsggggsgggg...",
  ".sSsgwkglgwkg...",
  ".sSsslllsslll...",
  "..Sssssssssss...",
  "..Sssskwwwkss...",
  "...SSsssssss....",
];

const BLINK = ".sSsgSSglgSSg...";

type Pose = { legs: [number, number, number, number]; arm: number; bob: number };

/** legs: back x, back lift, front x, front lift. arm: swing in px. */
function hero(pose: Pose, blink = false, jump = false) {
  const p = new Pixels(HERO_W, HERO_H);
  const y = pose.bob;
  const [bx, bl, fx, fl] = pose.legs;
  // Back arm and leg sit behind the body.
  p.rect(12 - pose.arm, y + 14, 3, 6, C.d);
  p.rect(12 - pose.arm, y + (jump ? 12 : 20), 3, 2, C.S);
  p.rect(bx, 21 + y, 4, 5 - bl - y, C.P);
  p.rect(bx, 26 - bl, 5, 2, "#3f2923");
  p.rect(fx, 21 + y, 4, 5 - fl - y, C.p);
  p.rect(fx, 26 - fl, 5, 2, C.o);
  // Blazer over shirt.
  p.blob(4, 12 + y, 10, 10, C.b);
  p.rect(8, 12 + y, 4, 4, C.c);
  p.rect(9, 16 + y, 2, 2, C.c);
  p.rect(9, 12 + y, 2, 1, C.S);
  p.rect(7, 13 + y, 1, 4, C.B);
  p.rect(12, 13 + y, 1, 3, C.B);
  p.dot(10, 19 + y, C.B);
  p.rect(4, 21 + y, 10, 1, C.d);
  // Front arm.
  p.rect(4 + pose.arm, y + 13, 3, 7, C.B);
  p.rect(4 + pose.arm, y + 13, 1, 7, C.b);
  p.rect(4 + pose.arm, y + (jump ? 11 : 20), 3, 2, C.s);
  p.sprite(blink ? [...HEAD.slice(0, 7), BLINK, ...HEAD.slice(8)] : HEAD, 1, y, C);
  return both(p);
}

export function paintHero() {
  const stand: Pose["legs"] = [5, 0, 10, 0];
  return {
    idle: [
      hero({ legs: stand, arm: 0, bob: 0 }),
      hero({ legs: stand, arm: 0, bob: 1 }),
    ],
    blink: hero({ legs: stand, arm: 0, bob: 0 }, true),
    walk: [
      hero({ legs: [3, 1, 11, 0], arm: 2, bob: 1 }),
      hero({ legs: [6, 2, 9, 0], arm: 0, bob: 0 }),
      hero({ legs: [11, 0, 3, 1], arm: -2, bob: 1 }),
      hero({ legs: [9, 0, 6, 2], arm: 0, bob: 0 }),
    ],
    jump: hero({ legs: [4, 2, 11, 1], arm: -1, bob: 0 }, false, true),
  };
}

export const DOG_W = 20;
export const DOG_H = 14;

function dog(legs: number[], tail: number, sit = false) {
  const p = new Pixels(DOG_W, DOG_H);
  const m = "#c98f55";
  const l = "#e6bd83";
  const d = "#8a5a3c";
  if (sit) {
    p.rect(1, 11 - tail, 2, 2 + tail, d);
    p.blob(3, 7, 8, 7, m);
    p.rect(7, 5, 5, 7, m);
    p.rect(10, 7, 2, 7, l);
    p.rect(4, 12, 6, 2, d);
  } else {
    p.rect(1, 4 - tail, 2, 4 + tail, d);
    p.blob(2, 6, 12, 5, m);
    p.rect(4, 10, 8, 1, l);
    legs.forEach((x, i) => p.rect(x, 10, 2, 4, i % 2 ? d : m));
  }
  p.blob(10, 1, 8, 7, m);
  p.rect(16, 4, 3, 3, l);
  p.dot(18, 4, "#1a1418");
  p.rect(14, 3, 1, 2, "#1a1418");
  p.rect(10, 1, 2, 4, d);
  p.rect(10, 7, 4, 1, "#c23f3c");
  return both(p);
}

export function paintDog() {
  return {
    sit: [dog([], 0, true), dog([], 2, true)],
    run: [dog([2, 5, 10, 12], 0), dog([4, 4, 9, 11], 1)],
  };
}

/** Collectible language cartridge. */
export function paintCartridge(glyph: string, color: string) {
  const p = new Pixels(13, 13);
  p.blob(0, 0, 13, 13, "#16282b");
  p.rect(1, 1, 11, 10, color);
  p.rect(1, 1, 11, 1, "#fff6d8");
  p.rect(2, 3, 9, 7, "#16282b");
  p.text(glyph, 3, 4, color);
  p.rect(3, 11, 7, 1, "#8fa8a0");
  return p.toCanvas();
}

/** Three-frame waving Philippine flag, 18×11. */
export function paintFlag() {
  return [0, 1, 2].map((f) => {
    const p = new Pixels(18, 13);
    for (let x = 0; x < 18; x++) {
      const dy = x < 3 ? 1 : [0, 1, 2, 1][(Math.floor(x / 4) + f) % 4];
      for (let y = 0; y < 10; y++) {
        const tri = x < 7 - Math.abs(y - 4.5) * 1.3;
        const c = tri ? "#f1ecd9" : y < 5 ? "#2f5fa0" : "#c23f3c";
        p.dot(x, y + dy, tri && x === 2 && (y === 4 || y === 5) ? "#ffc95c" : c);
      }
    }
    return p.toCanvas();
  });
}
