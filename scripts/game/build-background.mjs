#!/usr/bin/env node
// Builds the two Kathmandu Dash images, each cross-faded at the wrap so it
// loops without a seam:
//   public/game/arcade.webp  backdrop, from source/arcade-bg.png, 640px tall
//                            (drawn 262px tall in a 320px game; room for 2.5x)
//   public/game/mosaic.webp  floor strip, a band of source/mosaic-floor.png,
//                            160px tall (drawn 58px tall)
// Run: node scripts/game/build-background.mjs

import sharp from "sharp";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
async function loop(src, out, { crop, blend, outH, quality }) {
  let img = sharp(src).removeAlpha();
  if (crop) img = img.extract(crop);
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const tw = w - blend;
  const buf = Buffer.alloc(tw * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < tw; x++) {
      const o = (y * tw + x) * 3;
      const a = (y * w + x) * 3;
      // The tile's start fades in from the source's right edge, so its end
      // (source x = tw - 1) meets its start with no jump.
      const t = x < blend ? x / blend : 1;
      const b = (y * w + Math.min(w - 1, tw + x)) * 3;
      for (let c = 0; c < 3; c++) buf[o + c] = Math.round(data[b + c] * (1 - t) + data[a + c] * t);
    }
  const outW = Math.round((tw * outH) / h);
  await sharp(buf, { raw: { width: tw, height: h, channels: 3 } }).resize(outW, outH).webp({ quality }).toFile(out);
  console.log(out.split("/").pop(), { size: [outW, outH], aspect: +(outW / outH).toFixed(4) });
}

// Crop from the middle of the first pillar to the middle of the third, so the
// loop seam lands inside a pillar and every arch keeps its width.
await loop(join(ROOT, "scripts/game/source/arcade-bg.png"), join(ROOT, "public/game/arcade.webp"), {
  crop: { left: 155, top: 0, width: 1340, height: 887 },
  blend: 20,
  outH: 640,
  quality: 78,
});
// The mosaic photo has grey bars above and below; take one swirl row from the middle.
await loop(join(ROOT, "scripts/game/source/mosaic-floor.png"), join(ROOT, "public/game/mosaic.webp"), {
  crop: { left: 0, top: 700, width: 1152, height: 240 },
  blend: 90,
  outH: 160,
  quality: 80,
});
