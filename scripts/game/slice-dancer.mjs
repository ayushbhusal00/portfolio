#!/usr/bin/env node
// Slices the bronze dancer sheet (scripts/game/source/dancer-sheet.png: three
// rows on white: skate, jump, kathak idle) into public/game/dancer.webp and
// components/site/kathmandu-dash/dancer-data.ts.
// Run: node scripts/game/slice-dancer.mjs

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sliceSheet } from "./slice-sheet.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

console.log(
  await sliceSheet({
    src: join(ROOT, "scripts/game/source/dancer-sheet.png"),
    out: join(ROOT, "public/game/dancer.webp"),
    ts: join(ROOT, "components/site/kathmandu-dash/dancer-data.ts"),
    script: "slice-dancer.mjs",
    name: "DANCER",
    url: "/game/dancer.webp",
    // Row bands, below each row's label and rule.
    rows: [
      { clip: "skate", y0: 52, y1: 330 },
      { clip: "jump", y0: 362, y1: 645 },
      { clip: "idle", y0: 680, y1: 1000 },
    ],
    cellH: 220,
    // Bronze or dark is figure; the white page and grey drop shadows are not.
    ink: (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) > 38 || Math.max(r, g, b) < 150,
    alpha: (r, g, b) => {
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const a = Math.max((sat - 14) / 40, (225 - Math.min(r, g, b)) / 45);
      return Math.round(Math.min(1, Math.max(0, a)) * 255);
    },
  }),
);
