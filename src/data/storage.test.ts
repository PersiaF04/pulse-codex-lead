import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STORAGE_KEY } from "../contracts";
import { seed } from "./seed";
import { load, save } from "./storage";

const now = new Date(2026, 10, 29, 9);
let mem: Map<string, string>;
const stub = (over: Partial<Storage> = {}) =>
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    ...over,
  });
const put = (v: unknown) => mem.set(STORAGE_KEY, typeof v === "string" ? v : JSON.stringify(v));
const rec = { id: "a", day: "2026-11-29", person: "P", did: "d", next: "n", blocked: "", mood: 3, helpers: [] };

beforeEach(() => { mem = new Map(); stub(); });
afterEach(() => vi.unstubAllGlobals());

describe("storage", () => {
  it("seeds and persists on first run, then reloads the same data", () => {
    const first = load(now);
    expect(first).toEqual({ ok: true, value: seed(now) });
    expect(mem.has(STORAGE_KEY)).toBe(true);
    expect(load(new Date(2030, 0, 1))).toEqual(first);
  });

  it("round-trips saved items and preserves an intentionally empty board", () => {
    expect(save([])).toEqual({ ok: true, value: undefined });
    expect(load(now)).toEqual({ ok: true, value: [] });
    save([rec as never]);
    expect(load(now)).toEqual({ ok: true, value: [rec] });
  });

  it("reports corrupt or wrong-version data without overwriting it", () => {
    for (const bad of ["{nope", "null", { version: 2, items: [] }, { items: [] }, { version: 1, items: "x" }]) {
      put(bad);
      const before = mem.get(STORAGE_KEY);
      expect(load(now).ok).toBe(false);
      expect(mem.get(STORAGE_KEY)).toBe(before);
    }
  });

  it("rejects invalid records including out-of-range mood", () => {
    for (const bad of [{ ...rec, mood: 0 }, { ...rec, mood: 6 }, { ...rec, mood: 2.5 }, { ...rec, day: "11/29" }, { ...rec, helpers: [1] }, null, { ...rec, id: undefined }]) {
      put({ version: 1, items: [rec, bad] });
      const r = load(now);
      expect(r).toMatchObject({ ok: false });
      expect(!r.ok && r.error).toContain("record 2");
    }
  });

  it("returns actionable errors for unavailable storage and read/write exceptions", () => {
    const quota = Object.assign(new Error("full"), { name: "QuotaExceededError" });
    stub({ setItem: () => { throw quota; } });
    expect(save([])).toMatchObject({ ok: false, error: expect.stringContaining("full") });
    expect(load(now)).toMatchObject({ ok: false });
    stub({ setItem: () => { throw new Error("denied"); } });
    expect(save([])).toMatchObject({ ok: false, error: expect.stringContaining("rejected") });
    stub({ getItem: () => { throw new Error("denied"); } });
    expect(load(now)).toMatchObject({ ok: false, error: expect.stringContaining("read") });
    vi.stubGlobal("localStorage", undefined);
    expect(load(now)).toMatchObject({ ok: false, error: expect.stringContaining("unavailable") });
    expect(save([])).toMatchObject({ ok: false, error: expect.stringContaining("unavailable") });
  });
});
