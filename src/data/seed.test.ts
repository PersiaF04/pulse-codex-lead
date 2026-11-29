import { describe, expect, it } from "vitest";
import { dayString } from "../contracts";
import { seed } from "./seed";

const days = (now: Date) => [...new Set(seed(now).map((c) => c.day))].sort();

describe("seed", () => {
  it("covers seven consecutive local dates ending today", () => {
    const now = new Date(2026, 10, 29, 9, 30);
    expect(days(now)).toEqual(["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"]);
  });

  it("has realistic records with varied moods and open and helped blockers", () => {
    const items = seed(new Date(2026, 10, 29));
    expect(new Set(items.map((c) => c.person)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(items.map((c) => c.mood)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(items.map((c) => c.id)).size).toBe(items.length);
    expect(items.some((c) => c.blocked && c.helpers.length === 0)).toBe(true);
    expect(items.some((c) => c.blocked && c.helpers.length > 0)).toBe(true);
    expect(items.every((c) => c.did && c.next && c.person)).toBe(true);
  });

  it("crosses month and year boundaries", () => {
    expect(days(new Date(2026, 2, 3))[0]).toBe("2026-02-25");
    expect(days(new Date(2026, 0, 3))).toContain("2025-12-31");
    expect(days(new Date(2024, 2, 2))).toContain("2024-02-29");
  });

  it("uses local dates near midnight, not UTC slices, and is deterministic", () => {
    const late = new Date(2026, 5, 15, 23, 59, 59);
    const early = new Date(2026, 5, 15, 0, 0, 1);
    expect(days(late).at(-1)).toBe(dayString(late));
    expect(seed(late)).toEqual(seed(early));
    expect(seed(late)).toEqual(seed(new Date(late)));
  });
});
