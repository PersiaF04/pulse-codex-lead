export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
export type Mood = 1 | 2 | 3 | 4 | 5;
/** `day` is a local calendar day "YYYY-MM-DD" (never UTC). */
export interface CheckIn { id: string; day: string; person: string; did: string; next: string; blocked: string; mood: Mood; helpers: string[] }
export type Draft = Omit<CheckIn, "id" | "day" | "helpers">;
export interface Summary { count: number; openBlockers: number; moods: number[] }

export const STORAGE_KEY = "pulse:v1";
export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const err = (error: string): Result<never> => ({ ok: false, error });
export function dayString(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Frozen module APIs (implemented downstream; see docs/contracts.md).
export interface StorageApi {
  load(now: Date): Result<CheckIn[]>; save(items: CheckIn[]): Result<void>; seed(now: Date): CheckIn[];
}
export interface BoardApi {
  today(items: CheckIn[], day: string): CheckIn[];
  history(items: CheckIn[], day: string, person?: string): CheckIn[];
  summary(items: CheckIn[], day: string): Summary;
  add(items: CheckIn[], draft: Draft, day: string, id: string): Result<CheckIn[]>;
  help(items: CheckIn[], id: string, name: string): Result<CheckIn[]>;
}

// Feature props: components get data and callbacks; mutations return Result.
export interface BoardProps { items: CheckIn[]; onHelp(id: string, name: string): Result<CheckIn[]> }
export interface FormProps { onAdd(draft: Draft): Result<CheckIn[]> }
export interface HistoryProps { items: CheckIn[]; day: string }
export interface SummaryProps { summary: Summary }
export interface StandupProps { items: CheckIn[]; onExit(): void }
