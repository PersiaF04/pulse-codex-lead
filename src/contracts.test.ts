import { expect, it } from "vitest";
import { dayString, err, ok, STORAGE_KEY } from "./contracts";
import { fixtures, NOW, TODAY } from "./test/fixtures";

it("uses local day strings, Result helpers and the frozen storage key", () => {
  expect(dayString(NOW)).toBe(TODAY);
  expect(ok(1)).toEqual({ ok: true, value: 1 });
  expect(err("x").ok).toBe(false);
  expect(STORAGE_KEY).toBe("pulse:v1");
  expect(fixtures.filter((c) => c.day === TODAY)).toHaveLength(2);
});
