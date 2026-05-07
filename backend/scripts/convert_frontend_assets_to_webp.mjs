import fs from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptFilePath = fileURLToPath(import.meta.url);
const scriptDirPath = path.dirname(scriptFilePath);
const repoRootPath = path.resolve(scriptDirPath, "..", "..");
const require = createRequire(import.meta.url);
const assetRootPrefixes = [
  "frontend/src/assets/images/",
  "frontend/src/assets/sprites/",
];
const assetRootPaths = assetRootPrefixes.map((root) =>
  path.join(repoRootPath, ...root.split("/")),
);

function normalizeToPosixPath(inputPath) {
  return inputPath.replaceAll("\\", "/");
}

function resolveRelativeToRepo(inputPath) {
  const normalizedInput = normalizeToPosixPath(inputPath);
  const absolutePath = path.isAbsolute(normalizedInput)
    ? path.normalize(normalizedInput)
    : path.resolve(repoRootPath, normalizedInput);

  return normalizeToPosixPath(path.relative(repoRootPath, absolutePath));
}

export function isConvertibleAssetPng(inputPath) {
  const relativePath = resolveRelativeToRepo(inputPath);
  return (
    relativePath.endsWith(".png") &&
    assetRootPrefixes.some((prefix) => relativePath.startsWith(prefix))
  );
}

export function normalizeConvertiblePngPaths(inputPaths) {
  return [...new Set(inputPaths.map((inputPath) => resolveRelativeToRepo(inputPath)))]
    .filter((inputPath) => isConvertibleAssetPng(inputPath))
    .sort();
}

export function toWebpPathFromPng(pngPath) {
  if (!pngPath.endsWith(".png")) {
    throw new Error(`Expected a lowercase .png path, received: ${pngPath}`);
  }

  return `${pngPath.slice(0, -4)}.webp`;
}

async function collectPngFiles(rootPath) {
  const entries = await fs.readdir(rootPath, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const entryPath = path.join(rootPath, entry.name);

    if (entry.isDirectory()) {
      results.push(...(await collectPngFiles(entryPath)));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".png")) {
      results.push(
        normalizeToPosixPath(path.relative(repoRootPath, entryPath)),
      );
    }
  }

  return results;
}

let sharpModulePromise;

async function loadSharp() {
  if (!sharpModulePromise) {
    sharpModulePromise = Promise.resolve().then(() => {
      try {
        return require("sharp");
      } catch (error) {
        throw new Error(
          "sharp is required to convert frontend assets to WebP. Install backend/scripts dependencies first.",
          { cause: error },
        );
      }
    });
  }

  return sharpModulePromise;
}

async function convertSinglePngPath(pngPath) {
  const sharp = await loadSharp();
  const absolutePngPath = path.resolve(repoRootPath, pngPath);
  const webpPath = toWebpPathFromPng(pngPath);
  const absoluteWebpPath = path.resolve(repoRootPath, webpPath);

  await sharp(absolutePngPath).webp({ lossless: true, effort: 6 }).toFile(absoluteWebpPath);

  return webpPath;
}

export async function convertPngPathsToWebp(inputPaths) {
  const pngPaths = normalizeConvertiblePngPaths(inputPaths);
  const failures = [];
  const convertedWebpPaths = [];

  for (const pngPath of pngPaths) {
    try {
      convertedWebpPaths.push(await convertSinglePngPath(pngPath));
    } catch (error) {
      failures.push({
        pngPath,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return {
    pngPaths,
    convertedWebpPaths,
    failures,
  };
}

async function collectAllConvertiblePngPaths() {
  const pngPaths = [];

  for (const assetRootPath of assetRootPaths) {
    pngPaths.push(...(await collectPngFiles(assetRootPath)));
  }

  return normalizeConvertiblePngPaths(pngPaths);
}

export async function main(argv = process.argv.slice(2)) {
  const pngPaths =
    argv.length > 0 ? normalizeConvertiblePngPaths(argv) : await collectAllConvertiblePngPaths();
  const { convertedWebpPaths, failures } = await convertPngPathsToWebp(pngPaths);

  console.log(
    `Converted ${convertedWebpPaths.length}/${pngPaths.length} PNG files to WebP.`,
  );

  if (failures.length > 0) {
    console.error("Failed files:");
    for (const failure of failures) {
      console.error(`- ${failure.pngPath}: ${failure.message}`);
    }
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptFilePath) {
  await main();
}
