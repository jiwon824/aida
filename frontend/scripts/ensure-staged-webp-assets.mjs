import { execFileSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import {
  normalizeConvertiblePngPaths,
  toWebpPathFromPng,
} from "../../backend/scripts/convert_frontend_assets_to_webp.mjs";

const scriptFilePath = fileURLToPath(import.meta.url);
const scriptDirPath = path.dirname(scriptFilePath);
const frontendRootPath = path.resolve(scriptDirPath, "..");
const repoRootPath = path.resolve(frontendRootPath, "..");
const convertScriptPath = path.resolve(
  repoRootPath,
  "backend",
  "scripts",
  "convert_frontend_assets_to_webp.mjs",
);

export function parseConvertiblePngPaths(stdout) {
  const stagedPaths = stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return normalizeConvertiblePngPaths(stagedPaths);
}

function getStagedPngPaths() {
  const stdout = execFileSync(
    "git",
    ["diff", "--cached", "--name-only", "--diff-filter=ACMR"],
    {
      cwd: repoRootPath,
      encoding: "utf8",
    },
  );

  return parseConvertiblePngPaths(stdout);
}

function stageWebpFiles(webpPaths) {
  if (webpPaths.length === 0) {
    return;
  }

  execFileSync("git", ["add", "--", ...webpPaths], {
    cwd: repoRootPath,
    stdio: "inherit",
  });
}

export function buildWebpPathsFromPngPaths(pngPaths) {
  return pngPaths.map((pngPath) => toWebpPathFromPng(pngPath));
}

export function main() {
  const stagedPngPaths = getStagedPngPaths();

  if (stagedPngPaths.length === 0) {
    console.log("No staged lowercase PNG assets found. Skipping WebP generation.");
    return;
  }

  execFileSync(process.execPath, [convertScriptPath, ...stagedPngPaths], {
    cwd: repoRootPath,
    stdio: "inherit",
  });

  const stagedWebpPaths = buildWebpPathsFromPngPaths(stagedPngPaths);
  stageWebpFiles(stagedWebpPaths);

  console.log(
    `Generated and staged ${stagedWebpPaths.length} WebP asset(s) from staged PNG files.`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptFilePath) {
  main();
}
