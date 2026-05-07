import { describe, expect, it } from "vitest";

describe("convert_frontend_assets_to_webp module loading", () => {
  it("loads path utilities without requiring sharp at import time", async () => {
    const module = await import(
      "../../backend/scripts/convert_frontend_assets_to_webp.mjs"
    );

    expect(module.normalizeConvertiblePngPaths).toBeTypeOf("function");
    expect(module.toWebpPathFromPng).toBeTypeOf("function");
  });
});
