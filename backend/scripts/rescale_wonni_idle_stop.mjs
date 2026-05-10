import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const SRC = "frontend/src/assets/sprites/characters/wonni/wonni-idle-stop.webp";
const DST_PNG = "frontend/src/assets/sprites/characters/wonni/wonni-idle-stop.png";
const DST_WEBP = "frontend/src/assets/sprites/characters/wonni/wonni-idle-stop.webp";
const SRC_BUFFER = readFileSync(SRC);

const TARGET_CANVAS_W = 186;
const TARGET_CANVAS_H = 275;
const TARGET_BODY_H = 240;
const TARGET_BODY_BOTTOM_Y = 263;
const TARGET_BODY_CENTER_X = 92;

async function getOpaqueBboxFromBuffer(buffer) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const channels = info.channels;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * channels + 3];
      if (a > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { canvasW: w, canvasH: h, minX, minY, maxX, maxY };
}

async function main() {
  const bbox = await getOpaqueBboxFromBuffer(SRC_BUFFER);
  const bodyW = bbox.maxX - bbox.minX + 1;
  const bodyH = bbox.maxY - bbox.minY + 1;
  console.log(`Source: canvas ${bbox.canvasW}x${bbox.canvasH}, body ${bodyW}x${bodyH} at x:${bbox.minX}..${bbox.maxX} y:${bbox.minY}..${bbox.maxY}`);

  const scale = TARGET_BODY_H / bodyH;
  const newBodyW = Math.round(bodyW * scale);
  const newBodyH = TARGET_BODY_H;
  console.log(`Scale ${scale.toFixed(4)} → new body ${newBodyW}x${newBodyH}`);

  // 1) crop to bbox, 2) resize body — operate on buffer, not file
  const croppedAndResized = await sharp(SRC_BUFFER)
    .extract({ left: bbox.minX, top: bbox.minY, width: bodyW, height: bodyH })
    .resize(newBodyW, newBodyH, { kernel: "nearest" })
    .png()
    .toBuffer();

  // 3) composite onto transparent 186x275 canvas at target body position
  const offsetX = Math.round(TARGET_BODY_CENTER_X - newBodyW / 2);
  const offsetY = TARGET_BODY_BOTTOM_Y - (newBodyH - 1);
  console.log(`Place at offset x=${offsetX} y=${offsetY}`);

  const composited = await sharp({
    create: {
      width: TARGET_CANVAS_W,
      height: TARGET_CANVAS_H,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: croppedAndResized, left: offsetX, top: offsetY }])
    .png()
    .toBuffer();

  await sharp(composited).toFile(DST_PNG);
  await sharp(composited).webp({ lossless: true, effort: 6 }).toFile(DST_WEBP);
  console.log(`Wrote ${DST_PNG}`);
  console.log(`Wrote ${DST_WEBP}`);

  // verify
  const verifyBuffer = readFileSync(DST_WEBP);
  const verifyBbox = await getOpaqueBboxFromBuffer(verifyBuffer);
  const vW = verifyBbox.maxX - verifyBbox.minX + 1;
  const vH = verifyBbox.maxY - verifyBbox.minY + 1;
  console.log(`Verify: canvas ${verifyBbox.canvasW}x${verifyBbox.canvasH}, body ${vW}x${vH} at x:${verifyBbox.minX}..${verifyBbox.maxX} y:${verifyBbox.minY}..${verifyBbox.maxY}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
