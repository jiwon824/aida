#!/usr/bin/env node
/**
 * Round1 coco-ssd batch preprocessor.
 *
 * What it does:
 * - Detects cat/dog bbox with coco-ssd
 * - Crops around detected bbox (fallback: center square)
 * - Resizes to square (default 224)
 * - Writes WebP image + bbox metadata JSON
 *
 * Install deps (example):
 *   npm i @tensorflow/tfjs @tensorflow-models/coco-ssd sharp
 *
 * Usage (from repo root):
 *   node backend/scripts/prepare_pet_round1_cocossd_batch.mjs \
 *     --input-root eunji/s3_pet \
 *     --output-image-root eunji/s3_pet_r1_cocossd_crop_224_webp \
 *     --output-meta-root eunji/s3_pet_r1_cocossd_bbox \
 *     --size 224 \
 *     --quality 90
 */

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import * as tf from "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import sharp from "sharp";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".bmp", ".webp"]);
const ALLOWED_SPLITS = new Set(["train_stage1", "train_stage2", "test"]);
const ALLOWED_GROUPS = new Set([
  "black_cat",
  "white_cat",
  "other_cat",
  "black_dog",
  "white_dog",
  "other_dog",
]);

function parseArgs(argv) {
  const args = {
    size: 224,
    quality: 90,
    minScore: 0.2,
    overwrite: false,
    dryRun: false,
    policyVersion: "r1-cocossd-v1",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    const value = argv[i + 1];

    if (key === "--input-root") args.inputRoot = value;
    else if (key === "--output-image-root") args.outputImageRoot = value;
    else if (key === "--output-meta-root") args.outputMetaRoot = value;
    else if (key === "--size") args.size = Number(value);
    else if (key === "--quality") args.quality = Number(value);
    else if (key === "--min-score") args.minScore = Number(value);
    else if (key === "--policy-version") args.policyVersion = value;
    else if (key === "--overwrite") args.overwrite = true;
    else if (key === "--dry-run") args.dryRun = true;
  }

  const required = ["inputRoot", "outputImageRoot", "outputMetaRoot"];
  for (const key of required) {
    if (!args[key]) {
      throw new Error(`Missing required argument: --${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`);
    }
  }

  if (!Number.isInteger(args.size) || args.size <= 0) {
    throw new Error("--size must be a positive integer.");
  }
  if (!Number.isFinite(args.quality) || args.quality < 0 || args.quality > 100) {
    throw new Error("--quality must be between 0 and 100.");
  }

  return args;
}

async function* walkFiles(root) {
  const entries = await fs.readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    const absolute = path.join(root, entry.name);
    if (entry.isDirectory()) {
      yield* walkFiles(absolute);
      continue;
    }
    if (!entry.isFile()) continue;
    if (IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      yield absolute;
    }
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pickDetection(detections, minScore) {
  const candidates = detections
    .filter((d) => (d.class === "cat" || d.class === "dog") && (d.score ?? 0) >= minScore)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  return candidates[0] ?? null;
}

function bboxToCrop(bbox, width, height) {
  const [x, y, w, h] = bbox;
  const left = clamp(Math.floor(x), 0, width - 1);
  const top = clamp(Math.floor(y), 0, height - 1);
  const cropWidth = clamp(Math.ceil(w), 1, width - left);
  const cropHeight = clamp(Math.ceil(h), 1, height - top);
  return { left, top, width: cropWidth, height: cropHeight };
}

function centerSquareCrop(width, height) {
  const side = Math.max(1, Math.min(width, height));
  const left = Math.floor((width - side) / 2);
  const top = Math.floor((height - side) / 2);
  return { left, top, width: side, height: side };
}

async function processOne({
  sourcePath,
  relPath,
  args,
  model,
}) {
  const parsed = path.parse(relPath);
  const outputImagePath = path.join(args.outputImageRoot, parsed.dir, `${parsed.name}.webp`);
  const outputMetaPath = path.join(args.outputMetaRoot, parsed.dir, `${parsed.name}.json`);

  if (!args.overwrite) {
    try {
      await fs.access(outputImagePath);
      await fs.access(outputMetaPath);
      return { skipped: true, reason: "existing-output" };
    } catch {
      // continue
    }
  }

  const parts = relPath.split(path.sep);
  const split = parts[0];
  const group = parts[1];
  if (!ALLOWED_SPLITS.has(split) || !ALLOWED_GROUPS.has(group)) {
    return { skipped: true, reason: "unsupported-path" };
  }

  const sourceBuffer = await fs.readFile(sourcePath);
  const imageInfo = await sharp(sourceBuffer).metadata();
  const width = imageInfo.width ?? 0;
  const height = imageInfo.height ?? 0;
  if (width <= 0 || height <= 0) {
    return { skipped: true, reason: "invalid-image-size" };
  }

  const raw = await sharp(sourceBuffer)
    .toColorspace("srgb")
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const inputTensor = tf.tensor3d(
    new Uint8Array(raw.data),
    [raw.info.height, raw.info.width, raw.info.channels],
    "int32",
  );
  let detection = null;
  try {
    const detections = await model.detect(inputTensor);
    detection = pickDetection(detections, args.minScore);
  } finally {
    inputTensor.dispose();
  }

  const crop = detection ? bboxToCrop(detection.bbox, width, height) : centerSquareCrop(width, height);
  const detected = Boolean(detection);

  const sourceKey = relPath.split(path.sep).join("/");
  const meta = {
    sourceKey,
    split,
    group,
    detected,
    class: detection?.class ?? null,
    score: detection?.score ?? null,
    bbox: detection?.bbox ?? null,
    crop,
    outputImageKey: path
      .join(parsed.dir, `${parsed.name}.webp`)
      .split(path.sep)
      .join("/"),
    policyVersion: args.policyVersion,
  };

  if (args.dryRun) {
    return { converted: true, detected };
  }

  await fs.mkdir(path.dirname(outputImagePath), { recursive: true });
  await fs.mkdir(path.dirname(outputMetaPath), { recursive: true });

  await sharp(sourceBuffer)
    .extract(crop)
    .resize(args.size, args.size, { fit: "fill" })
    .webp({ quality: args.quality })
    .toFile(outputImagePath);

  await fs.writeFile(outputMetaPath, `${JSON.stringify(meta, null, 2)}\n`, "utf-8");

  return { converted: true, detected };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const inputRoot = path.resolve(args.inputRoot);
  args.outputImageRoot = path.resolve(args.outputImageRoot);
  args.outputMetaRoot = path.resolve(args.outputMetaRoot);

  await tf.setBackend("cpu");
  await tf.ready();

  const stat = await fs.stat(inputRoot).catch(() => null);
  if (!stat || !stat.isDirectory()) {
    throw new Error(`Input root does not exist or is not a directory: ${inputRoot}`);
  }

  console.log("[info] Loading coco-ssd model...");
  const model = await cocoSsd.load();
  console.log("[info] Model loaded.");

  let scanned = 0;
  let converted = 0;
  let skipped = 0;
  let detectedCount = 0;
  let fallbackCount = 0;
  const skippedByReason = new Map();

  for await (const absolutePath of walkFiles(inputRoot)) {
    scanned += 1;
    const relPath = path.relative(inputRoot, absolutePath);

    try {
      const result = await processOne({
        sourcePath: absolutePath,
        relPath,
        args,
        model,
      });

      if (result.skipped) {
        skipped += 1;
        const reason = result.reason ?? "unknown-skip";
        skippedByReason.set(reason, (skippedByReason.get(reason) ?? 0) + 1);
        console.warn(`[skip] ${relPath}: ${reason}`);
        continue;
      }
      if (result.converted) {
        converted += 1;
        if (result.detected) detectedCount += 1;
        else fallbackCount += 1;
      }
    } catch (error) {
      skipped += 1;
      console.error(`[error] ${relPath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  console.log("Done.");
  console.log(`- inputRoot: ${inputRoot}`);
  console.log(`- outputImageRoot: ${args.outputImageRoot}`);
  console.log(`- outputMetaRoot: ${args.outputMetaRoot}`);
  console.log(`- size: ${args.size}, quality: ${args.quality}, minScore: ${args.minScore}`);
  console.log(`- scanned: ${scanned}`);
  console.log(`- converted: ${converted}`);
  console.log(`- detected: ${detectedCount}`);
  console.log(`- fallback(center-crop): ${fallbackCount}`);
  console.log(`- skipped: ${skipped}`);
  if (skippedByReason.size > 0) {
    console.log("- skippedByReason:");
    for (const [reason, count] of skippedByReason.entries()) {
      console.log(`  - ${reason}: ${count}`);
    }
  }
}

main().catch((error) => {
  console.error(`[fatal] ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
