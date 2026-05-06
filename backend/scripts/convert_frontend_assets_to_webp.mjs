import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");

const assetRoots = [
  path.join(repoRoot, "frontend", "src", "assets", "images"),
  path.join(repoRoot, "frontend", "src", "assets", "sprites"),
];

async function collectPngFiles(rootPath) {
  const entries = await fs.readdir(rootPath, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const entryPath = path.join(rootPath, entry.name);

    if (entry.isDirectory()) {
      results.push(...(await collectPngFiles(entryPath)));
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith(".png")) {
      results.push(entryPath);
    }
  }

  return results;
}

async function convertPngToWebp(pngPath) {
  const webpPath = pngPath.replace(/\.png$/i, ".webp");

  await sharp(pngPath)
    .webp({ lossless: true, effort: 6 })
    .toFile(webpPath);

  return webpPath;
}

async function main() {
  const pngFiles = [];

  for (const assetRoot of assetRoots) {
    pngFiles.push(...(await collectPngFiles(assetRoot)));
  }

  const failures = [];

  for (const pngPath of pngFiles) {
    try {
      await convertPngToWebp(pngPath);
    } catch (error) {
      failures.push({
        pngPath,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  console.log(`Converted ${pngFiles.length - failures.length}/${pngFiles.length} PNG files to WebP.`);

  if (failures.length > 0) {
    console.error("Failed files:");
    for (const failure of failures) {
      console.error(`- ${failure.pngPath}: ${failure.message}`);
    }
    process.exitCode = 1;
  }
}

await main();
