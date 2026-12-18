#!/usr/bin/env node
// Slices the stone Asur obstacle sheet (scripts/game/source/asur-sheet.png: two
// rows of four idle frames on white), mirrored so it faces the oncoming skater,
// into public/game/asur.webp and components/site/kathmandu-dash/asur-data.ts.
// Run: node scripts/game/slice-asur.mjs

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sliceSheet } from "./slice-sheet.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

console.log(
  await sliceSheet({
    src: join(ROOT, "scripts/game/source/asur-sheet.png"),
    out: join(ROOT, "public/game/asur.webp"),
    ts: join(ROOT, "components/site/kathmandu-dash/asur-data.ts"),
    script: "slice-asur.mjs",
    name: "ASUR",
    url: "/game/asur.webp",
    // Both rows are one idle loop, below the "Asur (idle animation)" label.
    rows: [
      { clip: "idle", y0: 70, y1: 490 },
      { clip: "idle", y0: 540, y1: 975 },
    ],
    cellH: 200,
    flip: true,
    anchor: "base",
    // Grey stone: anything clearly darker than the page and its pale drop shadow.
    ink: (r, g, b) => Math.min(r, g, b) < 190,
    alpha: (r, g, b) => Math.round(Math.min(1, Math.max(0, (232 - Math.min(r, g, b)) / 34)) * 255),
  }),
);
