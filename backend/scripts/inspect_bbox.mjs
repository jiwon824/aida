import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

async function inspectBbox(filePath) {
  const img = sharp(filePath);
  const meta = await img.metadata();
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const channels = info.channels;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  let centroidX = 0, centroidY = 0, opaqueCount = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * channels;
      const a = data[idx + 3];
      if (a > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        centroidX += x;
        centroidY += y;
        opaqueCount += 1;
      }
    }
  }
  return {
    file: path.basename(filePath),
    canvas: `${w}x${h}`,
    bbox: maxX < 0 ? "empty" : `x:${minX}..${maxX} y:${minY}..${maxY} | ${maxX-minX+1}x${maxY-minY+1}`,
    bboxCenterX: maxX < 0 ? null : (minX + maxX) / 2,
    centroidX: opaqueCount > 0 ? Math.round(centroidX / opaqueCount * 10) / 10 : null,
    centroidY: opaqueCount > 0 ? Math.round(centroidY / opaqueCount * 10) / 10 : null,
  };
}

const files = process.argv.slice(2);
for (const f of files) {
  console.log(JSON.stringify(await inspectBbox(f), null, 2));
}
