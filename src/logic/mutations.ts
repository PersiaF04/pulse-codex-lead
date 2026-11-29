import { err, ok, type CheckIn, type Draft, type Result } from "../contracts";

const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

export function add(items: CheckIn[], draft: Draft, day: string, id: string): Result<CheckIn[]> {
  const person = draft.person.trim();
  const did = draft.did.trim();
  const next = draft.next.trim();
  const blocked = draft.blocked.trim();
  if (!person) return err("Name is required");
  if (!did) return err("What you did is required");
  if (!next) return err("What is next is required");
  if (!blocked) return err("Blockers are required (write 'none' if clear)");
  if (![1, 2, 3, 4, 5].includes(draft.mood)) return err("Mood must be 1-5");
  if (items.some((c) => c.id === id)) return err("Duplicate check-in id");
  if (items.some((c) => c.day === day && norm(c.person) === norm(person))) {
    return err(`${person} already checked in today`);
  }
  return ok([...items, { id, day, person, did, next, blocked, mood: draft.mood, helpers: [] }]);
}

export function help(items: CheckIn[], id: string, name: string): Result<CheckIn[]> {
  const helper = name.trim();
  if (!helper) return err("Helper name is required");
  const target = items.find((c) => c.id === id);
  if (!target) return err("Check-in not found");
  if (!target.blocked.trim() || norm(target.blocked) === "none") return err("Check-in is not blocked");
  if (target.helpers.some((h) => norm(h) === norm(helper))) return err(`${helper} is already helping`);
  return ok(items.map((c) => (c.id === id ? { ...c, helpers: [...c.helpers, helper] } : c)));
}
