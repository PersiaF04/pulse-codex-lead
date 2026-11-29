import { STORAGE_KEY, err, ok, type CheckIn, type Result, type StorageApi } from "../contracts";
import { seed } from "./seed";

const VERSION = 1;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isStr = (v: unknown): v is string => typeof v === "string";

function validRecord(r: unknown): r is CheckIn {
  if (typeof r !== "object" || r === null) return false;
  const c = r as Record<string, unknown>;
  return isStr(c.id) && isStr(c.day) && DAY.test(c.day) && isStr(c.person) && isStr(c.did) && isStr(c.next) && isStr(c.blocked)
    && Number.isInteger(c.mood) && (c.mood as number) >= 1 && (c.mood as number) <= 5
    && Array.isArray(c.helpers) && c.helpers.every(isStr);
}

function store(): Storage | undefined {
  try { return globalThis.localStorage; } catch { return undefined; }
}

export function save(items: CheckIn[]): Result<void> {
  const s = store();
  if (!s) return err("Storage is unavailable; check-ins cannot be saved in this browser.");
  try {
    s.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, items }));
    return ok(undefined);
  } catch (e) {
    const quota = e instanceof Error && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED");
    return err(quota ? "Storage is full; free up space and try again." : "Could not save check-ins; storage rejected the write.");
  }
}

export function load(now: Date): Result<CheckIn[]> {
  const s = store();
  if (!s) return err("Storage is unavailable; check-ins cannot be loaded in this browser.");
  let raw: string | null;
  try { raw = s.getItem(STORAGE_KEY); } catch { return err("Could not read saved check-ins; storage rejected the read."); }
  if (raw === null) {
    const items = seed(now);
    const saved = save(items);
    return saved.ok ? ok(items) : saved;
  }
  const bad = (why: string) => err(`Saved check-ins are unreadable (${why}). They were left untouched; clear "${STORAGE_KEY}" to start fresh.`);
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return bad("not valid JSON"); }
  if (typeof data !== "object" || data === null) return bad("unexpected format");
  const d = data as { version?: unknown; items?: unknown };
  if (d.version !== VERSION) return bad(`unsupported version ${String(d.version)}`);
  if (!Array.isArray(d.items)) return bad("items is not a list");
  const i = d.items.findIndex((r) => !validRecord(r));
  if (i >= 0) return bad(`record ${i + 1} is invalid`);
  return ok(d.items as CheckIn[]);
}

export const storage: StorageApi = { load, save, seed };
