import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

import { createImageDailyCap, IMAGE_DAILY_CAP } from "./image-daily-cap.ts";

it("has no daily limit when the cap is zero", () => {
  const dir = mkdtempSync(join(tmpdir(), "odb-image-cap-"));
  try {
    const cap = createImageDailyCap(dir);
    expect(IMAGE_DAILY_CAP).toBe(0);
    for (let i = 0; i < 110; i += 1) {
      expect(cap.full()).toBe(false);
      expect(cap.reserve()).toBe(true);
      cap.settle(true);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it("counts reservations and releases unsuccessful ones when a cap is set", () => {
  const dir = mkdtempSync(join(tmpdir(), "odb-image-cap-"));
  try {
    const cap = createImageDailyCap(dir, { cap: 2 });
    expect([cap.reserve(), cap.reserve(), cap.reserve()]).toEqual([true, true, false]);
    expect(cap.full()).toBe(true);
    cap.settle(false);
    expect(cap.full()).toBe(false);
    expect(cap.reserve()).toBe(true);
    cap.settle(true);
    cap.settle(true);
    expect(createImageDailyCap(dir, { cap: 2 }).full()).toBe(true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
