/**
 * Kathmandu Dash: canvas engine.
 * A bronze four-armed dancer skates past a carved stone arcade.
 * Two looping images (backdrop, mosaic floor) and one sprite strip for the
 * dancer (kathak idle, skate, jump), one for the stone Asur obstacle.
 * 960x320 virtual resolution, fixed-timestep simulation.
 */
import { Sfx } from "./audio";
import { DANCER } from "./dancer-data";
import { ASUR } from "./asur-data";

export type GameState = "idle" | "intro" | "playing" | "paused" | "over";
export type GameInfo = { score: number; best: number; newBest: boolean };
export type GameOptions = {
  reducedMotion: boolean;
  muted: boolean;
  onState?: (state: GameState, info: GameInfo) => void;
  /** Called as each image finishes downloading: (loaded, total). */
  onProgress?: (loaded: number, total: number) => void;
};
export type GameHandle = {
  play(): void;
  press(): boolean;
  release(): void;
  setMuted(m: boolean): void;
  getState(): GameState;
  /** Whether the canvas is in view; the idle dance only animates while it is. */
  setOnScreen(v: boolean): void;
  destroy(): void;
};

// ------------------------------------------------------------- constants
const W = 960;
const H = 320;
const STEP = 1 / 120;
const FLOOR_Y = 262; // top of the floor; wheels and obstacle bases touch here
const PLAYER_X = 150;
const GRAVITY = 2700;
const JUMP_V = 800;
const AIR_TIME = (2 * JUMP_V) / GRAVITY;
const COOLDOWN = 0.08;
const BEST_KEY = "kd-best";

const PAR_WALL = 0.45; // backdrop scrolls slower than the floor
const ART = { backdrop: "/game/arcade.webp", floor: "/game/mosaic.webp" } as const;
// The dancer stands about a third of the frame tall, like a statue in the arcade.
const DANCER_H = 130;


// One obstacle: a stone Asur statue on its pedestal, planted on the floor.
type ObstacleKind = "asur";
const ASUR_H = 74; // drawn height of a sprite cell (tallest pose, pedestal included)
// w is the pedestal footprint; hit covers pedestal and body, not the raised claws,
// so a clean jump never clips a fingertip.
const OBSTACLE: Record<ObstacleKind, { w: number; hit: { x: number; y: number; w: number; h: number } }> = {
  asur: { w: 52, hit: { x: 6, y: -50, w: 40, h: 50 } },
};

// ------------------------------------------------------------- helpers
function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`failed to load ${src}`));
    img.src = src;
  });
}
type G = CanvasRenderingContext2D;
type Box = { x: number; y: number; w: number; h: number };
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const overlap = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
/** Deterministic bay variant from its index. */
const variantOf = (i: number) => (((i * 2654435761) >>> 0) % 7) % 3;

const ellipse = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => {
  g.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
};

// ------------------------------------------------------------- game
type Obstacle = { active: boolean; kind: ObstacleKind; x: number };

export async function createGame(canvas: HTMLCanvasElement, opts: GameOptions): Promise<GameHandle> {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const sfx = new Sfx(opts.muted);
  const reduced = opts.reducedMotion;

  let state: GameState = "idle";
  let scale = 1;
  let raf = 0;
  let last = 0;
  let acc = 0;
  let time = 0;
  let destroyed = false;

  // All four images load before the first frame; together about 560 KB.
  const srcs = [ART.backdrop, ART.floor, DANCER.src, ASUR.src];
  let loaded = 0;
  opts.onProgress?.(0, srcs.length);
  const [backdrop, floor, dancer, asur] = await Promise.all(
    srcs.map((src) =>
      loadImage(src).then((img) => {
        opts.onProgress?.(++loaded, srcs.length);
        return img;
      }),
    ),
  );
  const BG_W = (FLOOR_Y * backdrop.naturalWidth) / backdrop.naturalHeight;
  const FLOOR_W = ((H - FLOOR_Y) * floor.naturalWidth) / floor.naturalHeight;
  let onScreen = true;
  let lastIdleDraw = 0;

  // run state
  let distance = 0;
  let runStart = 0;
  let speed = 0;
  let best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  let newBest = false;
  let py = 0;
  let vy = 0;
  let grounded = true;
  let cooldown = 0;
  let jumpBuffer = 0;
  let landTimer = 0;
  let crashTimer = 0;
  let nextObstacleAt = Infinity;
  const obstacles: Obstacle[] = [];

  const difficulty = () => Math.min(1, distance / 40000);

  function obstacle(kind: ObstacleKind, x: number) {
    const o = obstacles.find((o) => !o.active) ?? (obstacles.push({ active: false, kind, x }), obstacles[obstacles.length - 1]);
    Object.assign(o, { active: true, kind, x });
  }

  /** Spawns one cluster and schedules the next with a gap that can always be jumped. */
  function spawnCluster(x: number) {
    const p = difficulty();
    // One statue per cluster: a pair would be wider than a jump can clear.
    obstacle("asur", x);
    const width = OBSTACLE.asur.w;
    const react = 0.55 - 0.3 * p;
    const minGap = speed * (AIR_TIME + COOLDOWN + react) + width + 32;
    nextObstacleAt = x + minGap + speed * rand(0.15, 1.1 - p * 0.5);
  }

  function resetWorld() {
    distance = 0;
    runStart = 0;
    newBest = false;
    py = 0; vy = 0; grounded = true; cooldown = 0; jumpBuffer = 0; landTimer = 0; crashTimer = 0;
    nextObstacleAt = Infinity;
    obstacles.forEach((o) => (o.active = false));
  }

  const score = () => (state === "intro" || state === "idle" ? 0 : Math.max(0, Math.floor((distance - runStart) / 10)));
  const emit = () => opts.onState?.(state, { score: score(), best, newBest });
  const setState = (s: GameState) => {
    state = s;
    emit();
  };

  function doJump() {
    if (grounded && cooldown <= 0) {
      vy = JUMP_V;
      grounded = false;
      jumpBuffer = 0;
      sfx.jump();
    } else jumpBuffer = 0.12;
  }

  function crash() {
    crashTimer = 0.0001;
    sfx.crash();
    sfx.roll(0);
    const s = score();
    if (s > best) {
      best = s;
      newBest = true;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch {}
    }
    setState("over");
  }

  // ----------------------------------------------------------- update
  function update(dt: number) {
    time += dt;
    if (state === "playing") speed = 300 + 330 * (1 - Math.exp(-distance / 26000));
    else if (state === "intro") speed = reduced ? 0 : 80;
    else if (state === "over") speed = Math.max(0, speed - 900 * dt);
    distance += speed * dt;

    cooldown -= dt;
    jumpBuffer -= dt;
    landTimer -= dt;
    if (!grounded) {
      vy -= GRAVITY * dt;
      py += vy * dt;
      if (py <= 0) {
        py = 0; vy = 0; grounded = true; cooldown = COOLDOWN; landTimer = 0.12;
        if (jumpBuffer > 0 && state === "playing") { cooldown = 0; doJump(); }
      }
    }
    if (state === "over") crashTimer += dt;

    if (state === "playing" && distance + W + 40 > nextObstacleAt) spawnCluster(nextObstacleAt);

    if (state === "playing") {
      const rider: Box = { x: distance + PLAYER_X - 11, y: FLOOR_Y - py - 76, w: 26, h: 70 };
      for (const o of obstacles) {
        if (!o.active) continue;
        if (o.x + 48 < distance) { o.active = false; continue; }
        const hb = OBSTACLE[o.kind].hit;
        if (overlap(rider, { x: o.x + hb.x, y: FLOOR_Y + hb.y, w: hb.w, h: hb.h })) { crash(); break; }
      }
      sfx.roll(grounded ? 0.5 + speed / 1200 : 0);
    }
  }

  // ----------------------------------------------------------- obstacles
  /** A statue planted on the floor, looping its idle snarl. It never moves. */
  function drawAsur(c: G, o: Obstacle, sx: number, now: number) {
    const frames = ASUR.clips.idle;
    // Each statue starts on its own frame so a row of them does not move in step.
    const phase = Math.floor(o.x / 97);
    const cell = reduced ? frames[0] : frames[(Math.floor(now * 6) + phase) % frames.length];
    const k = ASUR_H / ASUR.cellH;
    const dw = ASUR.cellW * k;
    const cx = sx + OBSTACLE.asur.w / 2;
    c.fillStyle = "rgba(60,45,30,0.22)";
    c.beginPath();
    ellipse(c, cx, FLOOR_Y + 1, OBSTACLE.asur.w / 2 + 4, 3);
    c.fill();
    c.drawImage(asur, cell * ASUR.cellW, 0, ASUR.cellW, ASUR.cellH, cx - dw / 2, FLOOR_Y + 1 - ASUR_H, dw, ASUR_H);
  }

  // ----------------------------------------------------------- dancer
  /** Picks the sprite cell: kathak while idle, skate while rolling, jump in the air. */
  function dancerCell(now: number) {
    const { idle, skate, jump } = DANCER.clips;
    if (state === "idle" || state === "paused") {
      return reduced ? idle[0] : idle[Math.floor(now * 7) % idle.length];
    }
    if (state === "over") return skate[0];
    if (!grounded) {
      // Take-off (vy = JUMP_V) through the peak to the fall: jump cells 1 to 5.
      const p = clamp((JUMP_V - vy) / (2 * JUMP_V), 0, 0.999);
      return jump[1 + Math.floor(p * 5)];
    }
    if (landTimer > 0) return jump[6];
    if (state === "intro" && reduced) return skate[0];
    return skate[Math.floor(time * (7 + speed / 70)) % skate.length];
  }

  function drawDancer(c: G, ox: number, oy: number, now: number) {
    const cell = dancerCell(now);
    const k = DANCER_H / DANCER.cellH;
    const dw = DANCER.cellW * k;
    c.save();
    c.translate(ox, oy);
    if (state === "over") {
      // Tip over backwards as the board shoots away.
      c.translate(-12, -10);
      c.rotate(-1.15 * easeOut(Math.min(1, crashTimer / 0.4)));
      c.translate(12, 10);
    }
    c.drawImage(dancer, cell * DANCER.cellW, 0, DANCER.cellW, DANCER.cellH, -dw / 2, -DANCER_H, dw, DANCER_H);
    c.restore();
  }

  // ----------------------------------------------------------- render
  const snap = (x: number) => Math.round(x * scale) / scale;

  function render() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // backdrop: one looping image
    const wo = (distance * PAR_WALL) % BG_W;
    for (let x = -wo; x < W; x += BG_W) ctx.drawImage(backdrop, snap(x), 0, BG_W + 0.5, FLOOR_Y);

    // floor: mosaic strip
    const flo = distance % FLOOR_W;
    for (let x = -flo; x < W; x += FLOOR_W) ctx.drawImage(floor, snap(x), FLOOR_Y, FLOOR_W + 0.5, H - FLOOR_Y);
    // a soft line where the wall meets the floor
    ctx.fillStyle = "rgba(90,70,45,0.18)";
    ctx.fillRect(0, FLOOR_Y, W, 2);

    const now = performance.now() / 1000;
    for (const o of obstacles) if (o.active) drawAsur(ctx, o, o.x - distance, now);

    // rider shadow, rider
    const sh = Math.max(0.2, 1 - py / 150);
    ctx.fillStyle = `rgba(60,40,20,${0.22 * sh})`;
    ctx.beginPath();
    ellipse(ctx, PLAYER_X, FLOOR_Y + 1, 30 * sh, 3 * sh);
    ctx.fill();
    drawDancer(ctx, PLAYER_X, FLOOR_Y - py, now);

    // HUD
    if (state !== "idle") {
      const label = `Score: ${score()}`;
      ctx.font = "600 15px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.textBaseline = "middle";
      const tw = Math.ceil(ctx.measureText(label).width);
      const x = W - tw - 40;
      ctx.fillStyle = "rgba(40,33,26,0.42)";
      ctx.beginPath();
      ctx.roundRect(x, 14, tw + 28, 30, 15);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(label, x + 14, 29.5);
      if (best > 0) {
        const bl = `Best ${best}`;
        ctx.font = "500 11px ui-sans-serif, system-ui, -apple-system, sans-serif";
        ctx.fillStyle = "rgba(60,48,36,0.7)";
        ctx.fillText(bl, W - Math.ceil(ctx.measureText(bl).width) - 26, 54);
      }
    }
  }

  // ----------------------------------------------------------- loop
  const dancing = () => state === "idle" && onScreen && !reduced && !document.hidden;
  const running = () =>
    dancing() || state === "playing" || (state === "intro" && !reduced) || (state === "over" && crashTimer < 1.2);

  function frame(ts: number) {
    raf = 0;
    if (destroyed) return;
    if (state === "idle") {
      // Nothing moves but the dancer: skip the simulation, redraw ~14 times a second.
      if (ts - lastIdleDraw > 70) {
        lastIdleDraw = ts;
        render();
      }
      last = ts;
      if (running()) raf = requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.1, (ts - last) / 1000);
    last = ts;
    acc += dt;
    while (acc >= STEP) {
      update(STEP);
      acc -= STEP;
    }
    render();
    if (running()) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (raf || destroyed) return;
    last = performance.now();
    acc = 0;
    if (running()) raf = requestAnimationFrame(frame);
    else render();
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth || W;
    // Quarter steps keep every cached tile a whole number of device pixels wide (no seams).
    const next = clamp(Math.round(((cssW * dpr) / W) * 4) / 4, 1, 3);
    if (next !== scale || canvas.width !== Math.round(W * next)) {
      scale = next;
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
    }
    if (!raf) render();
  }

  const onVisibility = () => {
    if (document.hidden) {
      if (state === "playing") {
        sfx.roll(0);
        setState("paused");
      }
      cancelAnimationFrame(raf);
      raf = 0;
    } else kick();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", onVisibility);

  resetWorld();
  resize();
  render();
  emit();

  return {
    play() {
      sfx.unlock();
      if (state === "idle") {
        setState("intro");
        kick();
      }
    },
    press() {
      sfx.unlock();
      switch (state) {
        case "idle":
          setState("intro");
          kick();
          return true;
        case "intro":
          runStart = distance;
          nextObstacleAt = distance + W + 260;
          setState("playing");
          doJump();
          kick();
          return true;
        case "playing":
          doJump();
          return true;
        case "paused":
          setState("playing");
          kick();
          return true;
        case "over":
          if (crashTimer < 0.45) return true; // avoid instant restarts from a held key
          resetWorld();
          speed = 300;
          nextObstacleAt = distance + W + 260;
          setState("playing");
          kick();
          return true;
      }
    },
    release() {
      // Releasing early cuts the jump short for finer control.
      if (state === "playing" && !grounded && vy > JUMP_V * 0.45) vy = JUMP_V * 0.45;
    },
    setMuted(m: boolean) {
      sfx.setMuted(m);
    },
    getState: () => state,
    setOnScreen(v: boolean) {
      onScreen = v;
      if (v) kick();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      sfx.destroy();
    },
  };
}
