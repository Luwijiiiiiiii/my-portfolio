import { languages } from "@/data/portfolio";
import { places, type PlaceId } from "@/data/places";
import {
  DOG_H,
  DOG_W,
  HERO_H,
  HERO_W,
  paintCartridge,
  paintDog,
  paintFlag,
  paintHero,
} from "./actors";
import {
  GROUND_W,
  LAYER_W,
  paintClouds,
  paintFarRidge,
  paintFog,
  paintGround,
  paintSky,
  paintTown,
  paintWoods,
} from "./backdrop";
import {
  DOORS,
  FLAG,
  JEEP,
  LAMPS,
  SCREENS,
  SMOKE,
  STREET_H,
  STREET_PAD,
  WORLD_W,
  paintJeep,
  paintStreet,
} from "./street";

export type Mode = "title" | "play";

export type EngineEvents = {
  onNear(id: PlaceId | null): void;
  onOpen(id: PlaceId): void;
  onPickup(index: number): void;
  onJump(): void;
  onBark(): void;
};

export type Engine = ReturnType<typeof createEngine>;

const TICK = 1000 / 30;
const WALK = 3;
const RUN = 6;
const HOME = DOORS.about.x - 24;

/** Cartridges float in the gaps between buildings. */
const PICKUPS = languages.map((l, i) => ({
  ...l,
  x: [182, 374, 570, 750, 962, 1162, 1342][i],
  lift: [40, 34, 44, 34, 48, 40, 36][i],
}));

type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };

export function createEngine(canvas: HTMLCanvasElement, events: EngineEvents) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");

  const farRidge = paintFarRidge();
  const town = paintTown();
  const woods = paintWoods();
  const fog = paintFog();
  const clouds = paintClouds();
  const ground = paintGround();
  const street = paintStreet();
  const jeep = paintJeep();
  const heroArt = paintHero();
  const dogArt = paintDog();
  const flagArt = paintFlag();
  const cartridges = languages.map((l) => paintCartridge(l.tile, l.color));

  let W = 0;
  let H = 0;
  let cssPerPx = 1;
  let sky: HTMLCanvasElement | null = null;

  let mode: Mode = "title";
  let paused = false;
  let raf = 0;
  let last = 0;
  let t = 0; // ambient clock, frozen for reduced motion
  let steps = 0;

  const hero = { x: HOME, y: 0, vy: 0, dir: 1, walking: false };
  const dog = { x: HOME - 26, dir: 1, running: false, bark: 0 };
  let target: { x: number; speed: number; open: PlaceId | null } | null = null;
  const keys = { left: false, right: false };
  let camX = 0;
  let camY = 0;
  let snapCamera = true;
  let near: PlaceId | null = null;
  const visited = new Set<PlaceId>();
  const taken = new Set<number>();
  let sparks: Spark[] = [];

  const portrait = () => W < H;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    // Whole device pixels per art pixel, so every pixel is the same size.
    const want = Math.max(2, Math.min(h / 185, w / 128));
    const scale = Math.max(1, Math.round(want * dpr));
    cssPerPx = scale / dpr;
    W = Math.ceil((w * dpr) / scale);
    H = Math.ceil((h * dpr) / scale);
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;
    sky = paintSky(W, H, H - 62);
    snapCamera = true;
    if (paused) draw();
  }

  function cameraGoal() {
    if (mode === "title") {
      // Leave room for the menu: beside it when wide, under it when tall.
      return [hero.x - W * (portrait() ? 0.5 : 0.68), 0];
    }
    const x = hero.x - W * 0.5 + hero.dir * Math.min(24, W * 0.08);
    const lift = coarse.matches ? (portrait() ? 46 : 14) : 6;
    return [Math.max(-30, Math.min(WORLD_W + 30 - W, x)), lift];
  }

  function burst(x: number, y: number, color: string, n = 14) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * 1.6,
        vy: Math.sin(a) * 1.6 - 1,
        life: 14 + (i % 4) * 3,
        color: i % 3 ? color : "#fff6d8",
      });
    }
  }

  function step() {
    steps++;
    if (!reduced.matches) t++;

    let dx = 0;
    if (mode === "play" && (keys.left || keys.right)) {
      target = null;
      dx = (keys.right ? WALK : 0) - (keys.left ? WALK : 0);
    } else if (target) {
      const gap = target.x - hero.x;
      if (Math.abs(gap) <= target.speed) {
        hero.x = target.x;
        const open = target.open;
        target = null;
        if (open) events.onOpen(open);
      } else dx = Math.sign(gap) * target.speed;
    }
    hero.walking = dx !== 0;
    if (dx) hero.dir = Math.sign(dx);
    hero.x = Math.max(4, Math.min(WORLD_W - 20, hero.x + dx));

    if (hero.vy || hero.y) {
      hero.y += hero.vy;
      hero.vy += 0.7;
      if (hero.y >= 0) {
        hero.y = 0;
        hero.vy = 0;
      }
    }

    const gap = hero.x - hero.dir * 26 - dog.x;
    dog.running = Math.abs(gap) > (dog.running ? 3 : 14);
    if (dog.running) {
      const v = Math.min(Math.abs(gap), Math.abs(gap) > 60 ? RUN + 1 : WALK + 1);
      dog.x += Math.sign(gap) * v;
      dog.dir = Math.sign(gap);
    } else dog.dir = hero.x > dog.x ? 1 : -1;
    if (dog.bark) dog.bark--;

    if (mode === "play") {
      PICKUPS.forEach((c, i) => {
        if (
          !taken.has(i) &&
          Math.abs(hero.x - c.x) < 13 &&
          Math.abs(hero.y - HERO_H / 2 + c.lift) < 20
        ) {
          taken.add(i);
          burst(c.x, -c.lift, c.color);
          events.onPickup(i);
        }
      });
    }

    const now =
      places.find((p) => hero.x >= DOORS[p.id].from && hero.x <= DOORS[p.id].to)?.id ?? null;
    if (now !== near) {
      near = now;
      events.onNear(near);
    }

    for (const s of sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.15;
      s.life--;
    }
    sparks = sparks.filter((s) => s.life > 0);

    const [gx, gy] = cameraGoal();
    if (snapCamera || reduced.matches) {
      camX = gx;
      camY = gy;
      snapCamera = false;
    } else {
      camX += (gx - camX) * 0.14;
      camY += (gy - camY) * 0.14;
    }
  }

  function tile(img: HTMLCanvasElement, w: number, offset: number, y: number) {
    let x = -(((Math.round(offset) % w) + w) % w);
    for (; x < W; x += w) ctx.drawImage(img, x, Math.round(y));
  }

  function rect(x: number, y: number, w: number, h: number, c: string) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function glow(x: number, y: number, radius: number, alpha: number) {
    // Three flat rings read as pixel art; a gradient would not.
    ctx.globalCompositeOperation = "lighter";
    for (const [k, a] of [[1, 0.35], [0.66, 0.5], [0.36, 0.8]]) {
      ctx.fillStyle = `rgba(255,178,84,${alpha * a})`;
      const R = Math.round(radius * k);
      for (let j = -R; j < R; j += 2) {
        const half = Math.round(Math.sqrt(R * R - j * j) / 2) * 2;
        ctx.fillRect(x - half, y + j, half * 2, 2);
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function draw() {
    if (!sky) return;
    const cx = Math.round(camX);
    const cy = Math.round(camY);
    const base = H - 34 - cy; // kerb line on screen
    const horizon = H - 62;
    ctx.drawImage(sky, 0, 0);

    tile(clouds, LAYER_W, cx * 0.04 + (t >> 4), horizon - 96 - cy * 0.1);
    // A small flock crossing the dusk.
    for (let i = 0; i < 4; i++) {
      const bx = ((t * 0.5) % (W + 160)) - 40 - i * 9;
      const by = horizon - 88 + Math.abs(i - 1) * 4 - cy * 0.1;
      const up = ((t >> 2) + i) % 3;
      rect(bx - 2, by - (up ? 1 : 0), 2, 1, "#2c4a55");
      rect(bx, by, 1, 1, "#2c4a55");
      rect(bx + 1, by - (up ? 1 : 0), 2, 1, "#2c4a55");
    }
    tile(farRidge, LAYER_W, cx * 0.08, horizon - 66 - cy * 0.25);

    const townX = cx * 0.2;
    const townY = Math.round(horizon - 70 - cy * 0.45);
    tile(town.canvas, LAYER_W, townX, townY);
    for (const l of town.lights) {
      if ((Math.floor(t / 40 + l.seed * 97) * 7) % 11 > 2) continue;
      const x = (((l.x - Math.round(townX)) % LAYER_W) + LAYER_W) % LAYER_W;
      if (x < W) rect(x, townY + l.y, 2, 2, "#6a6f5f");
    }
    ctx.globalAlpha = 0.4;
    tile(fog, LAYER_W, cx * 0.28 + t * 0.12, base - 88 + cy * 0.4);
    ctx.globalAlpha = 1;
    tile(woods, LAYER_W, cx * 0.5, base - 124 + cy * 0.15);
    ctx.globalAlpha = 0.18;
    tile(fog, LAYER_W, cx * 0.6 - t * 0.2 + 300, base - 52);
    ctx.globalAlpha = 1;

    // The street itself.
    const sx = (x: number) => Math.round(x) - cx;
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.4 + i * 9) % 45;
      const size = 2 + Math.floor(k / 12);
      ctx.globalAlpha = Math.max(0, 0.5 - k / 95);
      rect(
        sx(SMOKE.x) + Math.floor(k / 4) + (Math.floor(k / 9) % 2),
        base - SMOKE.y - 3 - Math.floor(k * 0.7),
        size,
        size,
        "#d8dcc6",
      );
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(flagArt[(t >> 3) % 3], sx(FLAG.x) + 2, base - FLAG.y);
    ctx.drawImage(street, -STREET_PAD - cx, base - STREET_H);
    tile(ground, GROUND_W, cx, base);

    SCREENS.forEach((s, i) => {
      const k = (t >> 2) + i * 5;
      const x = sx(s.x);
      const y = base - s.y;
      rect(x, y, s.w, s.h, ["#234b6b", "#2f6b54", "#5a3468", "#6b3a34"][i]);
      rect(x + (k % 8), y + 4, 2, 2, "#ffe9a8");
      rect(x + 8 - ((k >> 1) % 7), y + 1 + (k % 2), 2, 2, "#7fe0d0");
    });
    // Marquee bulbs chase around the arcade sign.
    for (let i = 0; i < 14; i++) {
      const on = (i + (t >> 2)) % 3 === 0;
      rect(sx(423) + i * 4, base - 64, 2, 1, on ? "#fff6d8" : "#8a5a30");
      rect(sx(423) + i * 4, base - 46, 2, 1, on ? "#fff6d8" : "#8a5a30");
    }

    const shake = (t >> 2) % 5 === 0 ? 1 : 0;
    ctx.drawImage(jeep, sx(JEEP.x), base - JEEP.h + shake - 1);
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.6 + i * 7) % 21;
      ctx.globalAlpha = Math.max(0, 0.4 - k / 55);
      rect(sx(JEEP.x) - 3 - k * 0.6, base - 9 - k * 0.25, 3, 2, "#d8dcc6");
    }
    ctx.globalAlpha = 1;

    LAMPS.forEach((x, i) => {
      const s = sx(x) + 1;
      if (s < -30 || s > W + 30) return;
      const dim = i === 2 && (t >> 1) % 47 < 2 ? 0.1 : 0.34;
      glow(s, base - 48, 24, dim);
    });
    glow(sx(JEEP.x + JEEP.w + 2), base - 15, 14, 0.25);

    // Markers over every place.
    for (const p of mode === "play" ? places : []) {
      const d = DOORS[p.id];
      const x = sx(d.x);
      if (x < -10 || x > W + 10) continue;
      const bob = (t >> 3) % 4 === 1 ? 1 : (t >> 3) % 4 === 3 ? -1 : 0;
      const y = base - d.top - 16 + bob;
      if (near === p.id) {
        rect(x - 6, y, 12, 11, "#16282b");
        rect(x - 5, y + 1, 10, 9, "#ffc95c");
        rect(x - 2, y + 11, 4, 2, "#16282b");
        rect(x - 1, y + 2, 2, 4, "#16282b");
        rect(x - 1, y + 7, 2, 2, "#16282b");
      } else if (!visited.has(p.id)) {
        for (let k = 0; k < 4; k++) {
          rect(x - 4 + k, y + 3 + k, 8 - k * 2, 2, "#16282b");
        }
        for (let k = 0; k < 3; k++) rect(x - 3 + k, y + 3 + k, 6 - k * 2, 1, "#ffc95c");
      }
    }

    if (mode === "play")
      PICKUPS.forEach((c, i) => {
        if (taken.has(i)) return;
        const bob = [0, 1, 2, 1][((t >> 3) + i) % 4];
        ctx.drawImage(cartridges[i], sx(c.x) - 6, base - c.lift - 6 + bob);
      });

    const dogFrames = dog.running ? dogArt.run : dogArt.sit;
    const df = dogFrames[dog.running ? (steps >> 2) % 2 : (t >> 3) % 2];
    const face = dog.dir > 0 ? "right" : "left";
    const hop = dog.bark > 8 ? 3 : 0;
    ctx.drawImage(df[face], sx(dog.x) - DOG_W / 2, base - DOG_H + 2 - hop);
    if (dog.bark) {
      const x = sx(dog.x) + dog.dir * 12;
      rect(x, base - 20, 2, 3, "#fff6d8");
      rect(x + dog.dir * 4, base - 18, 3, 2, "#fff6d8");
    }

    const f = hero.y
      ? heroArt.jump
      : hero.walking
        ? heroArt.walk[(steps >> (target && target.speed > WALK ? 1 : 2)) % 4]
        : t % 110 < 4
          ? heroArt.blink
          : heroArt.idle[(t >> 4) % 2];
    const hx = sx(hero.x);
    rect(hx - 6, base + 1, 12, 1, "#6f6a60");
    ctx.drawImage(
      f[hero.dir > 0 ? "right" : "left"],
      hx - HERO_W / 2,
      base - HERO_H + 2 + Math.round(hero.y),
    );

    for (const s of sparks) rect(sx(s.x), base + s.y, 2, 2, s.color);

    // Fireflies over the street, in front of everything.
    for (let i = 0; i < 10; i++) {
      const span = W + 60;
      const wx = i * 71 + Math.sin(t / 50 + i * 2) * 14 - cx * 1.15;
      const x = (((wx % span) + span) % span) - 30;
      const y = base - 12 - ((i * 23) % 52) + Math.sin(t / 37 + i) * 7;
      const pulse = (t + i * 31) % 96;
      if (pulse < 60) rect(x, y, pulse > 8 && pulse < 50 ? 2 : 1, 1, "#ffe9a8");
    }
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const elapsed = now - last;
    if (elapsed < TICK - 1) return;
    // Catch up at most three ticks after a slow frame.
    const n = Math.min(3, Math.max(1, Math.round(elapsed / TICK)));
    last = now;
    for (let i = 0; i < n; i++) step();
    draw();
  }

  function sync() {
    cancelAnimationFrame(raf);
    if (paused || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  resize();
  step();
  draw();
  sync();

  return {
    setMode(next: Mode) {
      mode = next;
      keys.left = keys.right = false;
      target = null;
    },
    setPaused(next: boolean) {
      paused = next;
      keys.left = keys.right = false;
      sync();
    },
    hold(dir: "left" | "right", down: boolean) {
      keys[dir] = down;
    },
    jump() {
      if (hero.y === 0 && mode === "play") {
        hero.vy = -6.6;
        hero.y = -1;
        events.onJump();
      }
    },
    /** Run to a place, used while browsing the title menu. */
    visit(id: PlaceId) {
      target = { x: DOORS[id].x, speed: RUN, open: null };
    },
    markVisited(id: PlaceId) {
      visited.add(id);
    },
    /** Tap or click on the scene: walk there, and go in if it is a building. */
    tap(clientX: number, clientY: number) {
      const box = canvas.getBoundingClientRect();
      const x = (clientX - box.left) / cssPerPx + Math.round(camX);
      const up = H - 34 - Math.round(camY) - (clientY - box.top) / cssPerPx;
      if (Math.abs(x - dog.x) < 12 && up > -4 && up < 18) {
        dog.bark = 14;
        events.onBark();
        return;
      }
      if (mode !== "play") return;
      const hit = places.find(
        (p) =>
          x >= DOORS[p.id].from && x <= DOORS[p.id].to && up > 0 && up < DOORS[p.id].top + 18,
      );
      target = hit
        ? { x: DOORS[hit.id].x, speed: WALK, open: hit.id }
        : { x: Math.round(x), speed: WALK, open: null };
    },
    destroy() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    },
  };
}
