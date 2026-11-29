import { describe, expect, it } from "vitest";
import type { CheckIn } from "../contracts";
import { fixtures, TODAY } from "../test/fixtures";
import { history, summary, today, weekDays } from "./selectors";

const mk = (id: string, day: string, o: Partial<CheckIn> = {}): CheckIn => ({
  id, day, person: "Ana", did: "d", next: "n", blocked: "", mood: 3, helpers: [], ...o,
});
const ids = (l: CheckIn[]) => l.map((c) => c.id);

describe("today", () => {
  it("sorts blocked first, stable, and ignores helpers", () => {
    const items = [mk("1", TODAY), mk("2", TODAY, { blocked: "x", helpers: ["Zed"] }), mk("3", TODAY), mk("4", TODAY, { blocked: "y" })];
    expect(ids(today(items, TODAY))).toEqual(["2", "4", "1", "3"]);
  });
  it("returns an empty list for an empty day", () => {
    expect(today(fixtures, "2026-01-01")).toEqual([]);
  });
  it("does not mutate input", () => {
    const copy = structuredClone(fixtures);
    today(fixtures, TODAY);
    history(fixtures, TODAY, "ana");
    summary(fixtures, TODAY);
    expect(fixtures).toEqual(copy);
  });
});

describe("history", () => {
  it("includes exactly today plus six prior days (boundary)", () => {
    expect(weekDays("2026-03-02")).toEqual(["2026-03-02", "2026-03-01", "2026-02-28", "2026-02-27", "2026-02-26", "2026-02-25", "2026-02-24"]);
    const items = [mk("in", "2026-01-09"), mk("out", "2026-01-08"), mk("future", "2026-01-16"), mk("now", TODAY)];
    expect(ids(history(items, TODAY))).toEqual(["now", "in"]);
  });
  it("filters by normalized person", () => {
    const items = [mk("1", TODAY, { person: "  ANA " }), mk("2", TODAY, { person: "Ben" })];
    expect(ids(history(items, TODAY, " ana"))).toEqual(["1"]);
  });
  it("sorts newest day first, blocked first within a day", () => {
    const items = [mk("1", "2026-01-14", { blocked: "x" }), mk("2", TODAY), mk("3", TODAY, { blocked: "y" })];
    expect(ids(history(items, TODAY))).toEqual(["3", "2", "1"]);
  });
});

describe("summary", () => {
  it("counts today and blockers; helped blockers stay open", () => {
    const s = summary([mk("1", TODAY, { blocked: "x", helpers: ["Q"] }), mk("2", TODAY)], TODAY);
    expect(s.count).toBe(2);
    expect(s.openBlockers).toBe(1);
  });
  it("gives seven daily means, 0 for missing days", () => {
    const items = [mk("1", TODAY, { mood: 4 }), mk("2", TODAY, { mood: 5 }), mk("3", "2026-01-14", { mood: 2 })];
    expect(summary(items, TODAY).moods).toEqual([0, 0, 0, 0, 0, 2, 4.5]);
  });
  it("handles an empty board", () => {
    expect(summary([], TODAY)).toEqual({ count: 0, openBlockers: 0, moods: [0, 0, 0, 0, 0, 0, 0] });
  });
});
