import type { CheckIn } from "../contracts";

export const NOW = new Date(2026, 0, 15, 9, 0);
export const TODAY = "2026-01-15";
export const fixtures: CheckIn[] = [
  { id: "a", day: TODAY, person: "Ana", did: "Shipped login", next: "Docs", blocked: "", mood: 4, helpers: [] },
  { id: "b", day: TODAY, person: "Ben", did: "API review", next: "Tests", blocked: "Waiting on keys", mood: 2, helpers: [] },
  { id: "c", day: "2026-01-14", person: "Ana", did: "Design", next: "Login", blocked: "", mood: 5, helpers: [] },
];
