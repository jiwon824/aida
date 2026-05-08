import { describe, expect, it } from "vitest";

import {
  normalizeConvertiblePngPaths,
  toWebpPathFromPng,
} from "../../backend/scripts/convert_frontend_assets_to_webp.mjs";
import { parseConvertiblePngPaths } from "./ensure-staged-webp-assets.mjs";

describe("normalizeConvertiblePngPaths", () => {
  it("keeps only asset png files under images and sprites", () => {
    expect(
      normalizeConvertiblePngPaths([
        "frontend/src/assets/sprites/story/rag/a.png",
        "frontend/src/assets/images/common/b.png",
        "frontend/src/assets/fonts/x.png",
        "backend/src/main/resources/logo.png",
      ]),
    ).toEqual([
      "frontend/src/assets/images/common/b.png",
      "frontend/src/assets/sprites/story/rag/a.png",
    ]);
  });

  it("normalizes Windows separators", () => {
    expect(
      normalizeConvertiblePngPaths([
        "frontend\\src\\assets\\sprites\\story\\rag\\a.png",
      ]),
    ).toEqual(["frontend/src/assets/sprites/story/rag/a.png"]);
  });

  it("deduplicates and sorts paths", () => {
    expect(
      normalizeConvertiblePngPaths([
        "frontend/src/assets/sprites/story/rag/b.png",
        "frontend/src/assets/images/common/a.png",
        "frontend/src/assets/images/common/a.png",
      ]),
    ).toEqual([
      "frontend/src/assets/images/common/a.png",
      "frontend/src/assets/sprites/story/rag/b.png",
    ]);
  });

  it("excludes non-target files", () => {
    expect(
      normalizeConvertiblePngPaths([
        "frontend/src/assets/fonts/a.png",
        "frontend/src/assets/images/common/a.webp",
        "backend/src/main/resources/logo.png",
      ]),
    ).toEqual([]);
  });

  it("allows only lowercase .png extensions", () => {
    expect(
      normalizeConvertiblePngPaths([
        "frontend/src/assets/images/common/A.PNG",
        "frontend/src/assets/images/common/b.png",
      ]),
    ).toEqual(["frontend/src/assets/images/common/b.png"]);
  });
});

describe("parseConvertiblePngPaths", () => {
  it("parses only staged asset png files", () => {
    const stdout = [
      "frontend/src/assets/sprites/story/rag/new_idle_1.png",
      "frontend/src/assets/sprites/story/rag/new_idle_1.webp",
      "frontend/src/assets/images/common/panel.png",
      "frontend/src/features/story/rag/components/RagStoryVisual.tsx",
    ].join("\n");

    expect(parseConvertiblePngPaths(stdout)).toEqual([
      "frontend/src/assets/images/common/panel.png",
      "frontend/src/assets/sprites/story/rag/new_idle_1.png",
    ]);
  });

  it("returns an empty array for empty git diff output", () => {
    expect(parseConvertiblePngPaths("")).toEqual([]);
  });

  it("handles a trailing newline", () => {
    expect(
      parseConvertiblePngPaths("frontend/src/assets/images/common/a.png\n"),
    ).toEqual(["frontend/src/assets/images/common/a.png"]);
  });

  it("excludes webp files", () => {
    expect(
      parseConvertiblePngPaths(
        [
          "frontend/src/assets/images/common/a.webp",
          "frontend/src/assets/images/common/a.png",
        ].join("\n"),
      ),
    ).toEqual(["frontend/src/assets/images/common/a.png"]);
  });

  it("excludes uppercase .PNG files", () => {
    expect(
      parseConvertiblePngPaths(
        [
          "frontend/src/assets/images/common/a.PNG",
          "frontend/src/assets/images/common/b.png",
        ].join("\n"),
      ),
    ).toEqual(["frontend/src/assets/images/common/b.png"]);
  });
});

describe("toWebpPathFromPng", () => {
  it("derives the webp path directly from a png path", () => {
    expect(
      toWebpPathFromPng("frontend/src/assets/sprites/story/rag/a.png"),
    ).toBe("frontend/src/assets/sprites/story/rag/a.webp");
  });
});
