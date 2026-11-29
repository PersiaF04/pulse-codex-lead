import { describe, expect, it } from "vitest";
import type { CheckIn, Draft } from "../contracts";
import { add, help } from "./mutations";

const draft: Draft = { person: "  Ana ", did: " a ", next: " b ", blocked: " CI down ", mood: 3 };
const base: CheckIn = { id: "1", day: "2026-01-01", person: "Bo", did: "x", next: "y", blocked: "stuck", mood: 2, helpers: [] };
const clear: CheckIn = { ...base, id: "2", person: "Cy", blocked: "none" };

describe("add", () => {
  it("adds a trimmed check-in without mutating", () => {
    const items = [base];
    const r = add(items, draft, "2026-01-01", "9");
    expect(r).toEqual({ ok: true, value: [base, { id: "9", day: "2026-01-01", person: "Ana", did: "a", next: "b", blocked: "CI down", mood: 3, helpers: [] }] });
    expect(items).toEqual([base]);
  });
  it.each(["person", "did", "next", "blocked"] as const)("rejects blank %s", (k) => {
    expect(add([base], { ...draft, [k]: "  " }, "2026-01-01", "9").ok).toBe(false);
  });
  it("rejects bad mood", () => {
    expect(add([base], { ...draft, mood: 7 as never }, "d", "9").ok).toBe(false);
  });
  it("rejects same person same day (normalized) but allows other day", () => {
    expect(add([base], { ...draft, person: " BO " }, "2026-01-01", "9").ok).toBe(false);
    expect(add([base], { ...draft, person: "bo" }, "2026-01-02", "9").ok).toBe(true);
  });
});

describe("help", () => {
  it("adds a trimmed helper without mutating", () => {
    const items = [base];
    const r = help(items, "1", " Dee ");
    expect(r).toEqual({ ok: true, value: [{ ...base, helpers: ["Dee"] }] });
    expect(items[0]?.helpers).toEqual([]);
  });
  it("rejects blank name, unknown id, non-blocked", () => {
    expect(help([base], "1", " ").ok).toBe(false);
    expect(help([base], "nope", "Dee").ok).toBe(false);
    expect(help([clear], "2", "Dee").ok).toBe(false);
  });
  it("rejects duplicate helper by normalized name", () => {
    const items = [{ ...base, helpers: ["Dee"] }];
    expect(help(items, "1", "  dEE ").ok).toBe(false);
    expect(items[0]?.helpers).toEqual(["Dee"]);
  });
});
