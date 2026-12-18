#!/usr/bin/env node
// Kathmandu Dash sprite generator.
// Draws every sprite from code (original pixel art), packs them into
// transparent PNG sheets in public/game/, and writes:
//   public/game/manifest.json                      (human-readable frame map)
//   components/site/kathmandu-dash/sprite-data.ts  (typed frame map used by the engine)
// Run: node scripts/game/generate-sprites.mjs

import { writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Img, rng } from "./png.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "public", "game");
const TS_OUT = join(ROOT, "components", "site", "kathmandu-dash", "sprite-data.ts");

// ---------------------------------------------------------------- palette
const C = {
  outline: "#2b1a12",
  terracotta: "#b4533a", terracottaDark: "#86372a", terracottaLight: "#d2714f", roofDark: "#6e2c22",
  brick: "#c4683f", brickB: "#b65c37", brickC: "#a75031", brickLight: "#dd8656", mortar: "#7d3a27",
  sand: "#d8c09a", sandLight: "#ecdcbc", sandDark: "#b39a75", sandDeep: "#8e7a5d",
  stone: "#a09484", stoneLight: "#bfb4a4", stoneDark: "#7a6e61", stoneDeep: "#5a5048",
  moss: "#6e7f45", mossLight: "#93a35b",
  walnut: "#5a3522", walnutLight: "#7f5135", walnutDark: "#3b2213", walnutDeep: "#25150b",
  gold: "#d9a53a", goldLight: "#f5d36c", goldDark: "#9d6e1f",
  blue: "#6f8fae", blueLight: "#a9c1d6", blueDark: "#4b6684", blueDeep: "#34495f",
  sunset: "#f4c45a", cream: "#f4ecdc", white: "#fbf7ee", shadowWhite: "#d8cfc0",
  skin: "#c48a5c", skinDark: "#97613c", hair: "#24160f",
  trouser: "#3d4f68", trouserDark: "#2c3a4e",
  flagBlue: "#3f6fb5", flagWhite: "#f3efe4", flagRed: "#c9443b", flagGreen: "#3f9150", flagYellow: "#e9c23d",
  marigold: "#f08a24", marigoldY: "#f6b733",
  water: "#7fb0d0", waterLight: "#c4e3f2",
  hill: "#7f93a6", hillDark: "#6a7f94",
};
const FLAGS = [C.flagBlue, C.flagWhite, C.flagRed, C.flagGreen, C.flagYellow];

// ---------------------------------------------------------------- packing
/** Fixed-cell sheet: frames laid out left to right, wrapping after `cols`. */
function gridSheet(name, cell, frames, cols = frames.length) {
  const [cw, ch] = cell;
  const rows = Math.ceil(frames.length / cols);
  const img = new Img(cw * Math.min(cols, frames.length), ch * rows);
  const out = {};
  frames.forEach((f, i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
    img.blit(f.img, x, y);
    out[f.name] = { x, y, w: cw, h: ch, ...(f.hit ? { hit: f.hit } : {}) };
  });
  return { name, img, frames: out, cell: { w: cw, h: ch } };
}

/** Shelf packer for variable-size sprites. */
function shelfSheet(name, frames, maxW = 512) {
  const sorted = [...frames].sort((a, b) => b.img.h - a.img.h);
  let x = 0, y = 0, shelfH = 0, width = 0;
  const placed = [];
  for (const f of sorted) {
    if (x + f.img.w > maxW) { x = 0; y += shelfH + 1; shelfH = 0; }
    placed.push({ f, x, y });
    x += f.img.w + 1;
    shelfH = Math.max(shelfH, f.img.h);
    width = Math.max(width, x);
  }
  const img = new Img(width, y + shelfH);
  const out = {};
  for (const { f, x, y } of placed) {
    img.blit(f.img, x, y);
    out[f.name] = { x, y, w: f.img.w, h: f.img.h, ...(f.hit ? { hit: f.hit } : {}) };
  }
  return { name, img, frames: out };
}

/** Hitbox = opaque bounds shrunk by an inset, relative to the frame. */
function hitFrom(img, inset = { l: 2, r: 2, t: 2, b: 0 }) {
  const b = img.bbox();
  return { x: b.x + inset.l, y: b.y + inset.t, w: b.w - inset.l - inset.r, h: b.h - inset.t - inset.b };
}

// ---------------------------------------------------------------- helpers
function bricks(img, x0, y0, w, h, seed, opts = {}) {
  const bw = opts.bw ?? 8, bh = opts.bh ?? 4;
  const shades = opts.shades ?? [C.brick, C.brickB, C.brickC, C.brick];
  const r = rng(seed);
  for (let row = 0; row * bh < h; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let bx = -off; bx < w; bx += bw) {
      // Bricks that straddle the tile edge use a fixed colour so tiles join seamlessly.
      const straddles = bx < 0 || bx + bw > w;
      const col = straddles ? C.brickB : shades[Math.floor(r() * shades.length)];
      for (let j = 0; j < bh; j++)
        for (let i = 0; i < bw; i++) {
          const x = bx + i, y = row * bh + j;
          if (x < 0 || x >= w || y >= h) continue;
          let c = col;
          if (j === bh - 1 || i === bw - 1) c = C.mortar;
          else if (j === 0 && i < 2 && !straddles) c = C.brickLight;
          img.px(x0 + x, y0 + y, c);
        }
    }
  }
}

function plaster(img, x0, y0, w, h, seed) {
  const r = rng(seed);
  img.rect(x0, y0, w, h, C.white);
  for (let i = 0; i < w * h * 0.06; i++) img.px(x0 + Math.floor(r() * w), y0 + Math.floor(r() * h), C.cream);
  img.rect(x0, y0 + h - 2, w, 2, C.shadowWhite);
}

/** Diagonal ankhi-jhyal lattice inside a rect. */
function lattice(img, x0, y0, w, h, a = C.walnutDark, b = C.walnutLight) {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) img.px(x0 + x, y0 + y, (x + y) % 3 === 0 || (x - y + 99) % 3 === 0 ? b : a);
}

/** Row of clay roof tiles (jhingati) with a scalloped lower edge. */
function roofTiles(img, x0, y0, w, h, base = C.terracottaDark) {
  img.rect(x0, y0, w, h, base);
  for (let y = 0; y < h; y += 3) for (let x = (y / 3) % 2 ? 2 : 0; x < w; x += 4) img.px(x0 + x, y0 + y, C.terracotta);
  img.rect(x0, y0, w, 1, C.terracottaLight);
  for (let x = 0; x < w; x += 4) { img.px(x0 + x + 1, y0 + h, base); img.px(x0 + x + 2, y0 + h, base); }
}

// ---------------------------------------------------------------- character
function rot(p, c, a) {
  const s = Math.sin(a), co = Math.cos(a);
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * co - dy * s, c[1] + dx * s + dy * co];
}

function drawBoard(img, { tilt = 0, phase = 0, dx = 0, dy = 0, flip = false }) {
  const c = [31.5 + dx, 56 + dy];
  const P = (x, y) => rot([x + dx, y + dy], c, tilt);
  const deckY = flip ? 58 : 55;
  const a = P(17, deckY), b = P(46, deckY);
  img.line(a[0], a[1], b[0], b[1], C.walnutDeep);
  const a2 = P(17, deckY + 1), b2 = P(46, deckY + 1);
  img.line(a2[0], a2[1], b2[0], b2[1], C.gold);
  const t1 = P(16, deckY - 1), t2 = P(47, deckY - 1);
  img.px(t1[0], t1[1], C.gold); img.px(t2[0], t2[1], C.gold);
  const wy = flip ? 54 : 59;
  for (const wx of [22, 41]) {
    const tr = P(wx, flip ? 56 : 57);
    img.rect(Math.round(tr[0]) - 1, Math.round(tr[1]), 3, 1, C.stoneDark);
    const w = P(wx, wy);
    img.ellipse(w[0], w[1], 2.2, 2.2, C.cream);
    const hubs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const h = hubs[phase % 4];
    img.px(Math.round(w[0] - 0.5) + h[0], Math.round(w[1] - 0.5) + h[1], C.stoneDark);
  }
}

function drawPerson(img, p) {
  const { hip, bf, ff, bk, fk, sh, head, bh, fh, be, fe } = p;
  // legs (suruwal-style trousers)
  img.line(bf[0], bf[1] - 2, bk[0], bk[1], C.trouserDark, 3);
  img.line(bk[0], bk[1], hip[0] - 1, hip[1], C.trouserDark, 3);
  img.line(ff[0], ff[1] - 2, fk[0], fk[1], C.trouser, 3);
  img.line(fk[0], fk[1], hip[0] + 1, hip[1], C.trouser, 3);
  // shoes
  img.rect(bf[0] - 3, bf[1] - 1, 6, 2, C.walnutDeep); img.rect(bf[0] - 3, bf[1], 6, 1, C.cream);
  img.rect(ff[0] - 2, ff[1] - 1, 6, 2, C.walnutDeep); img.rect(ff[0] - 2, ff[1], 6, 1, C.cream);
  // back arm behind torso
  img.line(sh[0] - 2, sh[1] + 1, be[0], be[1], C.terracottaDark, 2);
  img.line(be[0], be[1], bh[0], bh[1], C.skinDark, 2);
  // torso: kurta + patuka sash
  img.poly([[hip[0] - 4, hip[1] + 1], [hip[0] + 4, hip[1] + 1], [sh[0] + 3, sh[1]], [sh[0] - 3, sh[1]]], C.terracotta);
  img.line(sh[0] + 2, sh[1] + 1, hip[0] + 3, hip[1], C.terracottaLight);
  img.rect(hip[0] - 4, hip[1] - 2, 8, 2, C.cream);
  img.px(hip[0] + 2, hip[1] - 2, C.gold);
  // head
  const [hx, hy] = head;
  img.rect(hx - 1, hy + 3, 3, 3, C.skin);
  img.ellipse(hx, hy, 4.2, 4.4, C.skin);
  img.rect(hx - 4, hy - 1, 2, 4, C.hair);
  img.px(hx + 2, hy - 1, C.outline);
  img.px(hx - 1, hy + 1, C.skinDark);
  img.px(hx + 4, hy + 1, C.skin);
  // dhaka topi: tilted cap with woven multi-colour pattern
  const capCols = [C.flagRed, C.outline, C.cream, C.flagGreen, C.marigold];
  for (let y = 0; y < 5; y++) {
    const from = y === 0 ? hx - 1 : y === 1 ? hx - 3 : hx - 4;
    for (let x = from; x <= hx + 4; x++) img.px(x, hy - 8 + y, capCols[(x * 2 + y * 3 + 50) % 5]);
  }
  // front arm
  img.line(sh[0] + 2, sh[1] + 1, fe[0], fe[1], C.terracotta, 2);
  img.line(fe[0], fe[1], fh[0], fh[1], C.skin, 2);
}

function pose(o = {}) {
  const dy = o.dy ?? 0, c = o.crouch ?? 0;
  const hip = [31, 40 + c + dy];
  const sh = [33 + (o.lean ?? 0), 29 + c * 1.2 + dy];
  return {
    hip, sh,
    bf: o.bf ?? [24, 54], ff: o.ff ?? [39, 54],
    bk: o.bk ?? [26 - c * 0.6, 47 + c * 0.4], fk: o.fk ?? [38 + c * 0.4, 47 + c * 0.4],
    head: [sh[0] + 1, sh[1] - 7],
    be: o.be ?? [sh[0] - 4, sh[1] + 5], bh: o.bh ?? [sh[0] - 7, sh[1] + 8],
    fe: o.fe ?? [sh[0] + 5, sh[1] + 4], fh: o.fh ?? [sh[0] + 8, sh[1] + 7],
  };
}

function frameImg(draw) {
  const img = new Img(64, 64);
  draw(img);
  img.outline(C.outline);
  return img;
}

function character() {
  const frames = [];
  const roll = (bob, swing, phase) =>
    frameImg((img) => {
      drawBoard(img, { phase });
      drawPerson(img, pose({ dy: bob, crouch: 1, be: [30, 36 + bob], bh: [26 + swing, 38 + bob], fe: [39, 33 + bob], fh: [42 - swing, 36 + bob] }));
    });
  frames.push({ name: "idle", img: frameImg((img) => { drawBoard(img, {}); drawPerson(img, pose({ dy: -1, crouch: 0, be: [31, 35], bh: [30, 39], fe: [36, 34], fh: [37, 38] })); }) });
  [[0, 0], [1, 1], [0, 0], [1, -1]].forEach(([b, s], i) => frames.push({ name: `roll${i}`, img: roll(b, s, i) }));
  const tilt = -0.18;
  frames.push({
    name: "jump",
    img: frameImg((img) => {
      drawBoard(img, { tilt, phase: 1 });
      const c = [31.5, 56];
      drawPerson(img, pose({ crouch: 3, bf: rot([24, 54], c, tilt), ff: rot([39, 54], c, tilt), bk: [27, 45], fk: [40, 43], be: [27, 30], bh: [22, 28], fe: [41, 31], fh: [46, 29] }));
    }),
  });
  frames.push({ name: "land", img: frameImg((img) => { drawBoard(img, { phase: 2 }); drawPerson(img, pose({ crouch: 5, lean: 2, bk: [24, 49], fk: [40, 49], be: [32, 41], bh: [37, 44], fe: [41, 38], fh: [45, 41] })); }) });
  frames.push({ name: "fall", img: frameImg((img) => { drawBoard(img, { tilt: 0.06, phase: 3 }); drawPerson(img, pose({ crouch: 0, dy: -1, be: [28, 25], bh: [25, 21], fe: [39, 25], fh: [42, 20] })); }) });
  // crash: rider topples forward, board skids away
  const crash = (angle, boardDx, boardFlip) =>
    frameImg((img) => {
      const body = new Img(128, 128);
      const big = new Img(64, 64);
      drawPerson(big, pose({ crouch: 2, be: [38, 30], bh: [42, 33], fe: [41, 28], fh: [46, 30] }));
      body.blit(big, 32, 32);
      const r = body.rotated(angle, 64, 86);
      const bb = r.bbox();
      const dx = Math.round(32 - (bb.x + bb.w / 2)) + (boardFlip ? -4 : 0);
      const dy = 60 - (bb.y + bb.h);
      drawBoard(img, { dx: boardDx, tilt: boardFlip ? 0 : 0.25, flip: boardFlip, dy: boardFlip ? 0 : -1 });
      img.blit(r, dx, dy);
      // dizzy stars
      img.px(20, 14 + (boardFlip ? 18 : 0), C.goldLight);
      img.px(26, 10 + (boardFlip ? 18 : 0), C.goldLight);
    });
  frames.push({ name: "crash0", img: crash(0.7, 6, false) });
  frames.push({ name: "crash1", img: crash(1.45, 12, true) });

  // One consistent hitbox for the rider (union of rolling frames), inset for fairness.
  const u = new Img(64, 64);
  frames.filter((f) => f.name.startsWith("roll")).forEach((f) => u.blit(f.img, 0, 0));
  const hit = hitFrom(u, { l: 6, r: 6, t: 3, b: 2 });
  const sheet = gridSheet("character", [64, 64], frames);
  sheet.hit = hit;
  return sheet;
}

// ---------------------------------------------------------------- ground (32x32)
function groundTop(img) {
  img.rect(0, 0, 32, 1, C.sandLight);
  img.rect(0, 1, 32, 2, C.sand);
  img.rect(0, 3, 32, 1, C.sandDeep);
}

function flagstones(img, x0 = 0, w = 32) {
  const rows = [[4, 10, 0], [14, 10, 8], [24, 8, 0]];
  const tones = [[C.stone, C.stoneLight], [C.stoneLight, C.stone], [C.stone, C.stoneDark]];
  rows.forEach(([y, h, off], ri) => {
    for (let x = 0; x < 32; x++) {
      if (x < x0 || x >= x0 + w) continue;
      const k = Math.floor(((x - off + 32) % 32) / 16);
      const joint = (x - off + 32) % 16 === 0;
      for (let j = 0; j < h; j++) {
        let c = tones[ri][k];
        if (joint || j === h - 1) c = C.stoneDeep;
        else if (j === 0) c = C.stoneLight;
        img.px(x, y + j, c);
      }
    }
  });
}

function brickPaving(img, x0 = 0, w = 32) {
  const shades = [C.terracotta, C.brickB, C.brickC, C.terracotta];
  for (let row = 0; row < 7; row++) {
    const y = 4 + row * 4;
    const off = row % 2 ? 4 : 0;
    for (let x = 0; x < 32; x++) {
      if (x < x0 || x >= x0 + w) continue;
      const col = Math.floor(((x - off + 32) % 32) / 8);
      for (let j = 0; j < 4 && y + j < 32; j++) {
        let c = shades[(col + row) % 4];
        if ((x - off + 32) % 8 === 7 || j === 3) c = C.mortar;
        img.px(x, y + j, c);
      }
    }
  }
}

function groundTiles() {
  const t = (name, draw) => { const img = new Img(32, 32); draw(img); return { name, img }; };
  const stone = (img) => { groundTop(img); flagstones(img); };
  const tiles = [
    t("stone", stone),
    t("cracked", (img) => { stone(img); img.line(5, 6, 9, 10, C.stoneDeep); img.line(9, 10, 8, 13, C.stoneDeep); img.line(20, 16, 25, 21, C.stoneDeep); img.px(26, 21, C.stoneDeep); }),
    t("brick", (img) => { groundTop(img); brickPaving(img); }),
    t("decorative", (img) => {
      stone(img);
      img.ellipse(16, 19, 6, 4.5, C.sandDark);
      img.ellipse(16, 19, 4.5, 3, C.sand);
      for (let a = 0; a < 8; a++) img.px(16 + Math.round(Math.cos((a * Math.PI) / 4) * 5), 19 + Math.round(Math.sin((a * Math.PI) / 4) * 3.5), C.sandLight);
      img.px(16, 19, C.goldDark); img.px(15, 19, C.goldDark);
    }),
    t("mossy", (img) => {
      stone(img);
      const r = rng(7);
      for (let i = 0; i < 26; i++) {
        const x = Math.floor(r() * 32), y = [13, 23, 14, 24][i % 4];
        img.px(x, y - (r() > 0.6 ? 1 : 0), r() > 0.5 ? C.moss : C.mossLight);
      }
      img.px(8, 13, C.mossLight); img.px(8, 12, C.moss);
    }),
    t("edge", (img) => {
      img.rect(0, 0, 32, 2, C.stoneDeep);
      img.rect(0, 2, 32, 30, C.walnutDark);
      for (let y = 4; y < 32; y += 5) for (let x = (y % 2) * 4; x < 32; x += 9) img.rect(x, y, 5, 2, C.walnut);
    }),
    t("stoneToBrick", (img) => { groundTop(img); flagstones(img, 0, 15); brickPaving(img, 15, 17); img.rect(15, 4, 1, 28, C.sandDark); }),
    t("brickToStone", (img) => { groundTop(img); brickPaving(img, 0, 17); flagstones(img, 17, 15); img.rect(16, 4, 1, 28, C.sandDark); }),
    // transparent ground decorations, drawn over the surface
    t("detailPebbles", (img) => { [[6, 5], [7, 5], [12, 6], [22, 5], [23, 6], [27, 5]].forEach(([x, y]) => img.px(x, y, C.stoneLight)); img.px(7, 6, C.stoneDark); img.px(23, 7, C.stoneDark); }),
    t("detailPetals", (img) => { [[5, 6, C.marigold], [9, 5, C.marigoldY], [14, 7, C.marigold], [19, 6, C.flagRed], [24, 5, C.marigoldY], [28, 7, C.marigold]].forEach(([x, y, c]) => img.px(x, y, c)); }),
    t("detailGrass", (img) => { img.px(10, 13, C.mossLight); img.px(11, 12, C.moss); img.px(12, 13, C.mossLight); img.px(26, 23, C.moss); img.px(27, 22, C.mossLight); }),
    t("detailDiyo", (img) => {
      img.rect(13, 6, 7, 2, C.terracotta); img.rect(14, 8, 5, 1, C.terracottaDark);
      img.px(16, 5, C.goldLight); img.px(16, 4, C.marigoldY); img.px(16, 3, C.marigold);
      img.outline(C.outline, 0, 0, 32, 10);
    }),
  ];
  return gridSheet("ground", [32, 32], tiles, 6);
}

// ---------------------------------------------------------------- walls (32x32)
function wallTiles() {
  const t = (name, draw) => { const img = new Img(32, 32); draw(img); return { name, img }; };
  const brick = (s) => (img) => bricks(img, 0, 0, 32, 32, s);
  const woodWindow = (img) => {
    bricks(img, 0, 0, 32, 32, 21);
    img.rect(8, 7, 16, 19, C.walnutDark);
    lattice(img, 10, 9, 12, 15);
    img.rect(4, 5, 24, 3, C.walnut); img.rect(4, 5, 24, 1, C.walnutLight); // lintel with extended "ears"
    img.rect(6, 26, 20, 2, C.walnut);
    img.px(4, 8, C.walnutDark); img.px(27, 8, C.walnutDark);
  };
  const carvedWindow = (img) => {
    bricks(img, 0, 0, 32, 32, 33);
    img.rect(5, 6, 22, 21, C.walnut);
    // scalloped carved arch
    for (let x = 0; x < 18; x++) img.px(7 + x, 9 + Math.round(Math.abs(Math.sin((x / 18) * Math.PI * 3)) * 2), C.walnutLight);
    img.rect(7, 12, 18, 12, C.walnutDeep);
    for (const x of [12, 19]) { img.rect(x, 12, 2, 12, C.walnutLight); img.px(x, 13, C.gold); img.px(x + 1, 22, C.gold); }
    lattice(img, 7, 12, 5, 12, C.walnutDeep, C.walnut);
    lattice(img, 21, 12, 4, 12, C.walnutDeep, C.walnut);
    img.rect(3, 5, 26, 2, C.walnutDark);
    for (let x = 4; x < 28; x += 3) img.px(x, 4, C.gold);
    img.rect(5, 26, 22, 2, C.walnutDark);
  };
  const doorBottom = (img) => {
    bricks(img, 0, 0, 32, 32, 41);
    img.rect(6, 0, 20, 30, C.walnutDark);
    img.rect(8, 0, 7, 29, C.walnutLight); img.rect(17, 0, 7, 29, C.walnutLight);
    for (let y = 4; y < 28; y += 6) { img.px(10, y, C.goldDark); img.px(13, y, C.goldDark); img.px(19, y, C.goldDark); img.px(22, y, C.goldDark); }
    img.px(15, 14, C.gold); img.px(16, 14, C.gold);
    img.rect(3, 29, 26, 3, C.sand); img.rect(3, 29, 26, 1, C.sandLight);
  };
  const doorTop = (img) => {
    bricks(img, 0, 0, 32, 32, 43);
    // torana: semicircular carved tympanum above the door
    img.ellipse(16, 23, 11, 13, C.walnut);
    img.ellipse(16, 23, 8.5, 10, C.goldDark);
    img.ellipse(16, 23, 6, 7.5, C.gold);
    img.ellipse(16, 21, 2, 2.5, C.goldLight);
    img.rect(0, 23, 32, 9, null);
    bricks(img, 0, 23, 32, 9, 44);
    img.rect(2, 23, 28, 3, C.walnut); img.rect(2, 23, 28, 1, C.walnutLight);
    img.rect(6, 26, 20, 6, C.walnutDark);
    img.rect(8, 26, 7, 6, C.walnutLight); img.rect(17, 26, 7, 6, C.walnutLight);
  };
  const corner = (img) => {
    bricks(img, 0, 0, 32, 32, 51);
    for (let y = 0; y < 32; y += 8) {
      const w = (y / 8) % 2 ? 6 : 9;
      img.rect(0, y, w, 7, C.sand); img.rect(0, y, w, 1, C.sandLight); img.rect(0, y + 7, w, 1, C.sandDeep);
    }
  };
  const wallTop = (img) => {
    roofTiles(img, 0, 3, 32, 9);
    img.rect(0, 13, 32, 2, C.walnutDeep);
    img.rect(0, 15, 32, 5, C.walnut);
    for (let x = 1; x < 32; x += 4) { img.px(x, 17, C.gold); img.px(x + 2, 16, C.walnutLight); img.px(x + 2, 18, C.walnutLight); }
    img.rect(0, 19, 32, 1, C.walnutDark);
    bricks(img, 0, 20, 32, 12, 61);
  };
  const wallBottom = (img) => {
    bricks(img, 0, 0, 32, 16, 71);
    img.rect(0, 16, 32, 3, C.walnut); img.rect(0, 16, 32, 1, C.walnutLight);
    for (let y = 19; y < 32; y += 7) {
      const off = ((y - 19) / 7) % 2 ? 8 : 0;
      for (let x = 0; x < 32; x++) {
        for (let j = 0; j < 7 && y + j < 32; j++) {
          let c = C.sand;
          if ((x - off + 32) % 16 === 15 || j === 6) c = C.sandDeep;
          else if (j === 0) c = C.sandLight;
          img.px(x, y + j, c);
        }
      }
    }
  };
  const beam = (img) => {
    bricks(img, 0, 0, 32, 32, 81);
    img.rect(0, 11, 32, 10, C.walnut);
    img.rect(0, 11, 32, 1, C.walnutLight); img.rect(0, 20, 32, 1, C.walnutDeep);
    for (let x = 0; x < 32; x += 8) {
      img.px(x + 4, 15, C.gold); img.px(x + 4, 16, C.goldDark);
      img.px(x + 3, 15, C.walnutLight); img.px(x + 5, 16, C.walnutLight); img.px(x + 4, 13, C.walnutLight); img.px(x + 4, 18, C.walnutLight);
      img.px(x, 13, C.walnutDark); img.px(x, 18, C.walnutDark);
    }
  };
  const transition = (flip) => (img) => {
    const tmp = new Img(32, 32);
    bricks(tmp, 0, 0, 14, 32, 91);
    plaster(tmp, 18, 0, 14, 32, 92);
    tmp.rect(14, 0, 4, 32, C.walnut); tmp.rect(14, 0, 1, 32, C.walnutLight);
    for (let y = 3; y < 32; y += 8) tmp.px(16, y, C.gold);
    img.blit(tmp, 0, 0, 0, 0, 32, 32, flip);
  };
  const whiteWindow = (img) => {
    plaster(img, 0, 0, 32, 32, 101);
    img.rect(8, 8, 16, 18, C.blueDeep);
    img.rect(8, 8, 16, 2, C.walnut); img.rect(8, 24, 16, 2, C.walnut);
    img.rect(8, 8, 2, 18, C.walnut); img.rect(22, 8, 2, 18, C.walnut); img.rect(15, 10, 2, 14, C.walnut);
    // shyambu valance cloth
    for (let x = 6; x < 26; x++) { img.px(x, 6, C.flagRed); img.px(x, 7, x % 4 < 2 ? C.flagBlue : C.flagYellow); }
    img.rect(6, 26, 20, 1, C.walnutDark);
  };
  const tiles = [
    t("brick", brick(11)), t("brickAlt", brick(12)), t("brickWorn", (img) => { bricks(img, 0, 0, 32, 32, 13); img.px(9, 6, C.mortar); img.px(22, 18, C.moss); img.px(23, 18, C.mossLight); img.px(4, 27, C.stoneDark); }),
    t("woodWindow", woodWindow), t("carvedWindow", carvedWindow),
    t("doorTop", doorTop), t("doorBottom", doorBottom),
    t("cornerL", corner), t("cornerR", (img) => { const tmp = new Img(32, 32); corner(tmp); img.blit(tmp, 0, 0, 0, 0, 32, 32, true); }),
    t("wallTop", wallTop), t("wallBottom", wallBottom), t("beam", beam),
    t("toPlaster", transition(false)), t("fromPlaster", transition(true)),
    t("plaster", (img) => plaster(img, 0, 0, 32, 32, 111)), t("plasterWindow", whiteWindow),
  ];
  return gridSheet("walls", [32, 32], tiles, 8);
}

// ---------------------------------------------------------------- landmarks
function pagoda(w, h, tiers, steps) {
  const img = new Img(w, h);
  const cx = Math.floor(w / 2);
  let y = h;
  // stepped stone plinth (Nyatapola-style)
  for (let s = 0; s < steps; s++) {
    const sw = w - 8 - s * Math.floor((w * 0.32) / steps);
    const sh = 7;
    y -= sh;
    img.rect(cx - sw / 2, y, sw, sh, C.sand);
    img.rect(cx - sw / 2, y, sw, 1, C.sandLight);
    img.rect(cx - sw / 2, y + sh - 1, sw, 1, C.sandDeep);
    img.rect(cx - 5, y, 10, sh, C.sandDark); // central stair
    for (let k = 0; k < sh; k += 2) img.rect(cx - 5, y + k, 10, 1, C.sandLight);
  }
  // body with doors
  const bw = Math.floor(w * 0.36), bh = Math.floor(h * 0.13);
  y -= bh;
  bricks(img, cx - bw / 2, y, bw, bh, 5);
  img.rect(cx - 4, y + 3, 8, bh - 3, C.walnutDark);
  img.rect(cx - 3, y + 4, 6, bh - 4, C.walnutLight);
  img.rect(cx - bw / 2 - 1, y, 2, bh, C.walnut); img.rect(cx + bw / 2 - 1, y, 2, bh, C.walnut);
  // tiered roofs, bottom to top
  let roofW = Math.floor(w * 0.86);
  const roofH = Math.floor(h * 0.1);
  for (let t = 0; t < tiers; t++) {
    const topW = Math.floor(roofW * 0.42);
    const ry = y - roofH + 2;
    // struts under the eave
    for (let k = 1; k <= 3; k++) {
      img.line(cx - bw / 2 + 1, y + 2 + k, cx - roofW / 2 + 4 + k * 4, ry + roofH, C.walnut);
      img.line(cx + bw / 2 - 2, y + 2 + k, cx + roofW / 2 - 5 - k * 4, ry + roofH, C.walnut);
    }
    img.poly([[cx - roofW / 2, ry + roofH], [cx + roofW / 2, ry + roofH], [cx + topW / 2, ry], [cx - topW / 2, ry]], C.roofDark);
    for (let k = ry + 2; k < ry + roofH; k += 2) {
      const f = (k - ry) / roofH;
      const half = topW / 2 + (roofW / 2 - topW / 2) * f;
      for (let x = Math.ceil(cx - half) + 1; x < cx + half - 1; x += 3) img.px(x, k, C.terracottaDark);
    }
    img.rect(cx - roofW / 2, ry + roofH, roofW, 2, C.gold); // metal eave trim
    for (let x = cx - roofW / 2 + 2; x < cx + roofW / 2; x += 6) img.px(x, ry + roofH + 2, C.goldLight); // tiny bells
    img.px(cx - roofW / 2 - 1, ry + roofH - 1, C.gold); img.px(cx + roofW / 2, ry + roofH - 1, C.gold);
    // upper wall between roofs
    const nbw = Math.floor(topW * 0.86), nbh = Math.floor(h * 0.07);
    y = ry - nbh + 1;
    if (t < tiers - 1) {
      img.rect(cx - nbw / 2, y, nbw, nbh, C.walnut);
      for (let x = cx - nbw / 2 + 2; x < cx + nbw / 2 - 1; x += 4) img.rect(x, y + 2, 2, nbh - 3, C.walnutDark);
    }
    roofW = Math.floor(roofW * 0.7);
  }
  // gajur finial
  const fy = y + Math.floor(h * 0.07) - 2;
  img.ellipse(cx, fy - 2, 4, 3, C.gold);
  img.rect(cx - 1, fy - 10, 3, 8, C.gold);
  img.ellipse(cx, fy - 11, 2.5, 2.5, C.goldLight);
  img.px(cx, fy - 15, C.goldLight); img.px(cx, fy - 14, C.gold);
  // pataka banner hanging down the front
  for (let k = fy; k < fy + Math.floor(h * 0.3); k++) img.px(cx + (Math.floor(k / 5) % 2), k, C.goldDark);
  img.outline(C.outline);
  return img;
}

function stupa() {
  const w = 176, h = 136, img = new Img(w, h), cx = 88;
  // prayer flag strings from the spire to the ground
  const strings = [[cx, 18, 4, h - 18], [cx, 18, w - 5, h - 18], [cx, 24, 22, h - 30], [cx, 24, w - 23, h - 30]];
  strings.forEach(([x0, y0, x1, y1], si) => {
    for (let s = 0; s <= 1; s += 0.012) {
      const x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s + Math.sin(s * Math.PI) * 6;
      img.px(x, y, C.walnutDark);
      if (Math.round(s * 1000) % 36 < 12 && s > 0.15) img.rect(x - 1, y + 1, 3, 3, FLAGS[(Math.round(s * 83) + si) % 5]);
    }
  });
  // terraces
  const terr = [[w - 6, 8], [w - 30, 8], [w - 52, 7]];
  let y = h;
  terr.forEach(([tw, th]) => {
    y -= th;
    img.rect(cx - tw / 2, y, tw, th, C.white);
    img.rect(cx - tw / 2, y + th - 2, tw, 2, C.shadowWhite);
    img.rect(cx - tw / 2, y, tw, 1, C.cream);
    for (let x = cx - tw / 2 + 4; x < cx + tw / 2 - 4; x += 7) img.rect(x, y + 3, 2, 2, C.goldDark); // prayer-wheel niches
  });
  // dome
  const domeY = y;
  img.poly(Array.from({ length: 33 }, (_, i) => { const a = Math.PI + (i / 32) * Math.PI; return [cx + Math.cos(a) * 54, domeY + Math.sin(a) * 34]; }), C.white);
  for (let y = domeY - 34; y < domeY; y++)
    for (let x = cx; x < cx + 55; x++) {
      const inDome = ((x + 0.5 - cx) / 54) ** 2 + ((y + 0.5 - domeY) / 34) ** 2 <= 1;
      const lit = ((x + 0.5 - cx + 14) / 54) ** 2 + ((y + 0.5 - domeY) / 36) ** 2 <= 1;
      if (inDome && !lit) img.px(x, y, C.shadowWhite);
    }
  // saffron lotus arcs splashed over the dome
  for (let k = -3; k <= 3; k++) {
    const bx = cx + k * 13;
    for (let x = -6; x <= 6; x++) img.px(bx + x, domeY - 30 + Math.round((x * x) / 9) + Math.abs(k) * 1.4, C.marigoldY);
  }
  // harmika with the watchful eyes
  const hw = 26, hh = 18, hy = domeY - 34 - hh;
  img.rect(cx - hw / 2, hy, hw, hh, C.white);
  img.rect(cx - hw / 2 - 2, hy - 2, hw + 4, 2, C.gold);
  img.rect(cx - hw / 2, hy + hh - 1, hw, 1, C.shadowWhite);
  for (const ex of [cx - 7, cx + 4]) {
    img.line(ex - 1, hy + 4, ex + 3, hy + 3, C.outline); // brow
    img.rect(ex - 1, hy + 7, 5, 2, C.outline);
    img.px(ex + 1, hy + 7, C.blueDark); img.px(ex + 2, hy + 7, C.blueDark);
    img.px(ex - 1, hy + 9, C.outline); img.px(ex + 3, hy + 9, C.outline);
  }
  // nose: the "?"-like numeral one
  img.px(cx, hy + 9, C.flagRed); img.px(cx + 1, hy + 10, C.flagRed); img.px(cx, hy + 11, C.flagRed); img.px(cx - 1, hy + 12, C.flagRed); img.px(cx, hy + 13, C.flagRed); img.px(cx + 1, hy + 13, C.flagRed);
  img.px(cx, hy + 5, C.flagRed);
  // 13-step spire
  let sy = hy - 2;
  for (let s = 0; s < 13; s++) {
    const sw = 22 - s * 1.3;
    img.rect(cx - sw / 2, sy - 2, sw, 2, s % 2 ? C.gold : C.goldDark);
    sy -= 2;
  }
  img.poly([[cx - 8, sy], [cx + 8, sy], [cx, sy - 5]], C.gold); // umbrella
  img.rect(cx - 8, sy, 16, 1, C.goldDark);
  img.rect(cx, sy - 10, 1, 6, C.goldLight);
  img.px(cx, sy - 11, C.goldLight);
  img.outline(C.outline);
  return img;
}

function prayerFlags() {
  const img = new Img(160, 44);
  let n = 0;
  for (let x = 0; x < 160; x++) {
    const s = x / 159;
    const y = 3 + Math.sin(s * Math.PI) * 22;
    img.px(x, y, C.walnutDark);
    if (x % 9 === 4 && x > 2 && x < 156) {
      const c = FLAGS[n++ % 5];
      const fh = 9 + ((x * 7) % 3);
      img.rect(x - 2, Math.round(y) + 1, 6, fh, c);
      img.px(x - 2, Math.round(y) + fh, null);
      img.px(x + 1, Math.round(y) + 4, c === C.flagWhite ? C.stoneDark : C.cream); // printed mantra mark
    }
  }
  return img;
}

function belfry() {
  const img = new Img(48, 64);
  img.poly([[2, 16], [46, 16], [36, 5], [12, 5]], C.roofDark);
  for (let y = 7; y < 16; y += 3) for (let x = 6; x < 44; x += 4) img.px(x + (y % 2), y, C.terracottaDark);
  img.rect(2, 16, 44, 2, C.gold);
  img.rect(22, 1, 4, 4, C.gold); img.px(23, 0, C.goldLight);
  for (const x of [5, 38]) {
    img.rect(x, 18, 5, 40, C.sand); img.rect(x, 18, 1, 40, C.sandLight); img.rect(x + 4, 18, 1, 40, C.sandDeep);
  }
  img.rect(3, 18, 42, 3, C.walnut);
  img.rect(2, 58, 44, 6, C.sandDark); img.rect(2, 58, 44, 1, C.sandLight);
  img.rect(23, 21, 2, 4, C.walnutDark);
  img.poly([[18, 25], [30, 25], [33, 44], [15, 44]], C.gold);
  img.ellipse(24, 26, 6, 3, C.gold);
  img.rect(14, 44, 20, 2, C.goldDark);
  img.line(20, 28, 18, 42, C.goldLight);
  img.rect(23, 46, 2, 3, C.goldDark);
  img.outline(C.outline);
  return img;
}

function waterSpout() {
  const img = new Img(96, 64);
  // sunken dhunge dhara: stepped stone walls around a carved spout
  img.rect(0, 0, 96, 64, C.stone);
  for (let y = 0; y < 64; y += 6) for (let x = (y / 6) % 2 ? 6 : 0; x < 96; x += 12) { img.rect(x, y, 11, 5, C.stoneLight); img.rect(x, y + 4, 11, 1, C.stoneDark); }
  img.poly([[0, 0], [22, 0], [36, 64], [0, 64]], C.sandDark);
  img.poly([[96, 0], [74, 0], [60, 64], [96, 64]], C.sandDark);
  for (let s = 0; s < 8; s++) { img.rect(0, s * 8, 22 + s * 2, 1, C.sandLight); img.rect(74 - s * 2, s * 8, 22 + s * 2, 1, C.sandLight); }
  img.rect(30, 14, 36, 22, C.stoneDark);
  img.rect(32, 16, 32, 18, C.stoneDeep);
  // makara spout head
  img.ellipse(48, 30, 7, 5, C.goldDark);
  img.ellipse(48, 29, 5, 3.5, C.gold);
  img.rect(46, 33, 5, 6, C.gold);
  img.px(45, 28, C.outline); img.px(51, 28, C.outline);
  for (let x = 40; x <= 56; x += 4) img.px(x, 22, C.goldLight);
  for (let y = 39; y < 56; y++) { img.px(48 + (y % 3 === 0 ? 1 : 0), y, C.waterLight); img.px(49, y, C.water); }
  img.rect(30, 55, 36, 6, C.water); img.rect(30, 55, 36, 1, C.waterLight);
  img.px(44, 56, C.waterLight); img.px(53, 57, C.waterLight);
  for (const [x, y] of [[5, 40], [6, 41], [88, 20], [89, 21], [30, 37], [65, 50]]) img.px(x, y, C.moss);
  img.outline(C.outline);
  return img;
}

function balcony() {
  const img = new Img(96, 48);
  roofTiles(img, 0, 0, 96, 6);
  img.rect(4, 7, 88, 2, C.walnutDeep);
  img.rect(4, 9, 88, 26, C.walnut);
  for (let b = 0; b < 3; b++) {
    const x = 8 + b * 28;
    img.rect(x, 12, 24, 20, C.walnutDark);
    lattice(img, x + 2, 14, 20, 16);
    img.rect(x, 11, 24, 1, C.walnutLight);
    img.px(x + 12, 12, C.gold);
  }
  img.rect(4, 35, 88, 4, C.walnutDark);
  for (let x = 6; x < 92; x += 4) img.px(x, 37, C.gold);
  for (const x of [10, 46, 82]) img.line(x, 39, x + (x < 48 ? 6 : -6), 47, C.walnut, 2);
  img.outline(C.outline);
  return img;
}

function landmarks() {
  return shelfSheet("landmarks", [
    { name: "pagodaLarge", img: pagoda(152, 196, 3, 5) },
    { name: "pagodaSmall", img: pagoda(96, 132, 2, 2) },
    { name: "stupa", img: stupa() },
    { name: "prayerFlags", img: prayerFlags() },
    { name: "bells", img: belfry() },
    { name: "waterSpout", img: waterSpout() },
    { name: "balcony", img: balcony() },
  ], 512);
}

// ---------------------------------------------------------------- obstacles (32x32)
function obstacles() {
  const f = (name, draw) => {
    const img = new Img(32, 32);
    draw(img);
    img.outline(C.outline);
    return { name, img, hit: hitFrom(img, { l: 3, r: 3, t: 3, b: 0 }) };
  };
  const list = [
    f("pot", (img) => {
      img.ellipse(16, 22, 10, 9, C.terracotta);
      img.ellipse(13, 19, 4, 4, C.terracottaLight);
      img.rect(11, 8, 10, 5, C.terracotta); img.rect(9, 7, 14, 2, C.terracottaDark);
      img.rect(7, 20, 18, 1, C.terracottaDark); img.rect(8, 24, 16, 1, C.cream);
      for (let x = 9; x < 24; x += 3) img.px(x, 22, C.cream);
      img.rect(10, 30, 12, 1, C.terracottaDark);
    }),
    f("crate", (img) => {
      img.rect(4, 7, 24, 24, C.walnutLight);
      for (let y = 7; y < 31; y += 6) img.rect(4, y, 24, 1, C.walnut);
      img.rect(4, 7, 2, 24, C.walnutDark); img.rect(26, 7, 2, 24, C.walnutDark);
      img.line(6, 9, 25, 29, C.walnut, 2);
      for (const [x, y] of [[6, 9], [25, 9], [6, 29], [25, 29]]) img.px(x, y, C.goldDark);
    }),
    f("stone", (img) => {
      img.rect(3, 12, 26, 19, C.stone);
      img.rect(3, 12, 26, 2, C.stoneLight); img.rect(26, 12, 3, 19, C.stoneDark);
      img.rect(3, 29, 26, 2, C.stoneDeep);
      img.ellipse(15, 21, 5, 4, C.stoneDark); img.ellipse(15, 21, 3, 2, C.stoneLight); // carved lotus boss
      img.px(7, 25, C.moss); img.px(8, 25, C.mossLight);
    }),
    f("basket", (img) => {
      // doko: conical bamboo porter's basket
      img.poly([[5, 6], [27, 6], [21, 31], [11, 31]], C.sand);
      for (let y = 7; y < 31; y += 3) for (let x = 0; x < 32; x++) if ((x + y) % 4 < 2 && img.alpha(x, y)) img.px(x, y, C.sandDark);
      img.rect(4, 5, 24, 2, C.walnutLight);
      img.line(10, 5, 16, 1, C.walnutDark); img.line(22, 5, 16, 1, C.walnutDark);
    }),
    f("offering", (img) => {
      // brass puja plate with marigolds and incense
      img.rect(8, 28, 16, 3, C.goldDark); img.rect(13, 25, 6, 3, C.gold);
      img.ellipse(16, 23, 12, 3, C.gold); img.rect(4, 22, 24, 1, C.goldLight);
      for (const [x, y, c] of [[9, 20, C.marigold], [13, 19, C.marigoldY], [17, 20, C.flagRed], [21, 19, C.marigold], [24, 21, C.marigoldY], [11, 21, C.marigoldY]]) img.ellipse(x, y, 2.2, 2, c);
      img.rect(16, 12, 1, 7, C.walnutDark); img.px(16, 11, C.marigold);
      img.px(17, 9, C.shadowWhite); img.px(16, 7, C.shadowWhite);
    }),
  ];
  return gridSheet("obstacles", [32, 32], list);
}

// ---------------------------------------------------------------- collectibles (16x16)
function collectibles() {
  const f = (name, draw) => { const img = new Img(16, 16); draw(img); img.outline(C.outline); return { name, img }; };
  const frames = [];
  [6, 4, 1.4, 4].forEach((rx, i) =>
    frames.push(f(`coin${i}`, (img) => {
      img.ellipse(8, 8, rx, 6, C.goldDark);
      img.ellipse(8 - (rx > 2 ? 1 : 0), 8, Math.max(1, rx - 1.2), 5, C.gold);
      if (rx > 3) { img.rect(7, 7, 2, 2, C.goldDark); img.px(6, 4, C.goldLight); img.px(5, 5, C.goldLight); }
    })),
  );
  [-0.14, 0.14].forEach((a, i) =>
    frames.push(f(`bell${i}`, (img) => {
      const t = new Img(16, 16);
      t.rect(7, 1, 2, 3, C.walnutDark);
      t.poly([[5, 4], [11, 4], [13, 12], [3, 12]], C.gold);
      t.rect(2, 12, 12, 1, C.goldDark);
      t.line(6, 5, 5, 10, C.goldLight);
      t.rect(7, 13, 2, 2, C.goldDark);
      img.blit(t.rotated(a, 8, 2), 0, 0);
    })),
  );
  [0, 1, 2, 3].forEach((i) =>
    frames.push(f(`wheel${i}`, (img) => {
      img.rect(7, 11, 2, 5, C.walnut);
      img.rect(3, 2, 10, 9, C.gold);
      img.rect(3, 2, 10, 1, C.goldLight); img.rect(3, 10, 10, 1, C.goldDark);
      img.rect(3, 5, 10, 3, C.flagRed);
      for (let x = 0; x < 10; x += 3) img.px(3 + ((x + i) % 10), 6, C.goldLight);
      img.px(3 + ((i * 3) % 10), 3, C.goldLight);
      img.rect(12, 4, 2, 1, C.walnutDark); img.px(14, 5, C.goldDark);
    })),
  );
  [0, 1].forEach((i) =>
    frames.push(f(`token${i}`, (img) => {
      // gajur: the golden temple finial
      img.ellipse(8, 12, 5, 2.5, C.goldDark);
      img.ellipse(8, 10, 3.5, 2.5, C.gold);
      img.rect(7, 4, 3, 5, C.gold);
      img.ellipse(8, 4, 2, 2, C.goldLight);
      img.px(8, 1, C.goldLight);
      img.px(i ? 6 : 10, i ? 9 : 5, C.white);
    })),
  );
  return gridSheet("collectibles", [16, 16], frames);
}

// ---------------------------------------------------------------- background
function ridge(w, h, peaks, base, snowLine, col, snow, shade, jitter = 1.2) {
  const img = new Img(w, h);
  const height = (x) => {
    let best = base;
    for (const [px, ph, slope] of peaks) {
      const d = Math.min(Math.abs(x - px), w - Math.abs(x - px));
      best = Math.max(best, ph - d * slope + Math.sin((2 * Math.PI * 37 * x) / w) * jitter);
    }
    // gentle, tile-periodic undulation
    return best + Math.sin((2 * Math.PI * 5 * x) / w) * (jitter ? 0 : 3) + Math.sin((2 * Math.PI * 11 * x) / w) * (jitter ? 0 : 1.5);
  };
  for (let x = 0; x < w; x++) {
    const top = Math.round(h - height(x));
    const rising = height((x + 1) % w) > height(x);
    for (let y = Math.max(0, top); y < h; y++) {
      let c = rising ? shade : col;
      if (snow && y - top < snowLine(height(x))) c = rising ? C.shadowWhite : C.white;
      img.px(x, y, c);
    }
  }
  return img;
}

function background() {
  const frames = [];
  frames.push({
    name: "mountainsFar",
    img: ridge(480, 110, [[40, 100, 1.1], [130, 78, 0.9], [215, 108, 1.25], [300, 84, 1.0], [390, 96, 1.15], [455, 70, 0.8]], 34, (hh) => Math.max(0, (hh - 58) * 0.55), C.blueLight, true, "#93acc4"),
  });
  frames.push({
    name: "hills",
    img: ridge(480, 56, [[60, 40, 0.35], [170, 30, 0.3], [280, 46, 0.4], [400, 34, 0.32]], 16, () => 0, C.hill, false, C.hillDark, 0),
  });
  const roofs = (seed) => {
    const img = new Img(96, 44), r = rng(seed);
    let x = 0;
    while (x < 96) {
      const w = 14 + Math.floor(r() * 14), h = 16 + Math.floor(r() * 18);
      img.rect(x, 44 - h, w, h, C.sandDeep);
      img.poly([[x - 2, 44 - h + 1], [x + w + 2, 44 - h + 1], [x + w - 2, 44 - h - 5], [x + 2, 44 - h - 5]], C.terracottaDark);
      for (let k = 0; k < 3; k++) if (r() > 0.4) img.rect(x + 3 + k * 4, 44 - h + 5 + Math.floor(r() * 4), 2, 2, r() > 0.5 ? C.sunset : C.walnutDark);
      x += w + Math.floor(r() * 3);
    }
    return img;
  };
  frames.push({ name: "roofs0", img: roofs(1) }, { name: "roofs1", img: roofs(2) }, { name: "roofs2", img: roofs(3) });
  frames.push({ name: "pagodaSilhouette", img: pagoda(56, 80, 3, 1).tint("#8e8a97") });
  frames.push({ name: "stupaSilhouette", img: (() => { const s = stupa(); const out = new Img(88, 68); for (let y = 0; y < 68; y++) for (let x = 0; x < 88; x++) { const p = s.get(x * 2, y * 2); if (p[3]) out.px(x, y, p); } return out.tint("#8e8a97"); })() });
  const cloud = (w, h, seed) => {
    const img = new Img(w, h), r = rng(seed);
    for (let i = 0; i < 6; i++) img.ellipse(6 + r() * (w - 12), h - 5 - r() * (h - 10), 4 + r() * 6, 3 + r() * 3, C.white);
    img.rect(3, h - 4, w - 6, 3, C.white);
    for (let x = 3; x < w - 3; x++) img.px(x, h - 2, C.shadowWhite);
    return img;
  };
  frames.push({ name: "cloud0", img: cloud(56, 20, 4) }, { name: "cloud1", img: cloud(72, 24, 5) }, { name: "cloud2", img: cloud(40, 16, 6) });
  const bird = (up) => { const img = new Img(9, 5); if (up) { img.line(0, 0, 4, 3, C.walnutDark); img.line(4, 3, 8, 0, C.walnutDark); } else { img.line(0, 3, 4, 2, C.walnutDark); img.line(4, 2, 8, 3, C.walnutDark); img.px(2, 4, C.walnutDark); img.px(6, 4, C.walnutDark); } return img; };
  frames.push({ name: "bird0", img: bird(true) }, { name: "bird1", img: bird(false) });
  const dust = new Img(3, 3); dust.px(1, 0, C.cream); dust.px(0, 1, C.cream); dust.px(1, 1, C.white); dust.px(2, 1, C.cream); dust.px(1, 2, C.cream);
  frames.push({ name: "dust", img: dust });
  return shelfSheet("background", frames, 512);
}

// ---------------------------------------------------------------- write
mkdirSync(OUT, { recursive: true });
const sheets = [character(), groundTiles(), wallTiles(), landmarks(), obstacles(), collectibles(), background()];
const manifest = {
  generatedBy: "scripts/game/generate-sprites.mjs",
  virtualResolution: { w: 960, h: 320 },
  notes: "Coordinates are in pixels within each sheet. `hit` is the collision box relative to the frame's top-left.",
  sheets: {},
};
let total = 0;
for (const s of sheets) {
  const file = join(OUT, `${s.name}.png`);
  writeFileSync(file, s.img.png());
  const bytes = statSync(file).size;
  total += bytes;
  manifest.sheets[s.name] = {
    file: `/game/${s.name}.png`,
    size: { w: s.img.w, h: s.img.h },
    bytes,
    ...(s.cell ? { cell: s.cell } : {}),
    ...(s.hit ? { riderHitbox: s.hit } : {}),
    frames: s.frames,
  };
  console.log(`${s.name}.png  ${s.img.w}x${s.img.h}  ${(bytes / 1024).toFixed(1)} KB  ${Object.keys(s.frames).length} frames`);
}
console.log(`total ${(total / 1024).toFixed(1)} KB`);
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

const frames = {};
for (const s of sheets) for (const [k, v] of Object.entries(s.frames)) frames[`${s.name}/${k}`] = { sheet: s.name, ...v };
const ts = `// GENERATED by scripts/game/generate-sprites.mjs. Do not edit by hand.
export const SHEETS = ${JSON.stringify(Object.fromEntries(sheets.map((s) => [s.name, `/game/${s.name}.png`])), null, 2)} as const;

export type SheetName = keyof typeof SHEETS;
export type Box = { x: number; y: number; w: number; h: number };
export type Frame = Box & { sheet: SheetName; hit?: Box };

/** Collision box for the rider, relative to a 64x64 character frame. */
export const RIDER_HIT: Box = ${JSON.stringify(sheets[0].hit)};

export const FRAMES = ${JSON.stringify(frames)} as const satisfies Record<string, Frame>;

export type FrameName = keyof typeof FRAMES;
`;
writeFileSync(TS_OUT, ts);
console.log("wrote", TS_OUT.replace(ROOT + "/", ""));
