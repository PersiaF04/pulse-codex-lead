import { dayString, type CheckIn, type Mood } from "../contracts";

type Row = [offset: number, person: string, did: string, next: string, blocked: string, mood: Mood, helpers: string[]];

const ROWS: Row[] = [
  [0, "Maya Chen", "Finished the onboarding checklist", "Pair on the billing export", "", 4, []],
  [0, "Jon Okafor", "Reviewed three pull requests", "Fix flaky login test", "Staging database is locked by a stuck migration", 2, []],
  [0, "Priya Nair", "Drafted the Q4 roadmap", "Share roadmap with design", "", 5, []],
  [1, "Maya Chen", "Wired up the CSV export", "Finish onboarding checklist", "", 3, []],
  [1, "Sam Rivera", "Migrated the auth service", "Write rollback notes", "Need access to the production secrets vault", 2, ["Priya Nair"]],
  [2, "Jon Okafor", "Fixed the date picker bug", "Review pull requests", "", 4, []],
  [2, "Priya Nair", "Interviewed two candidates", "Draft the Q4 roadmap", "", 3, []],
  [3, "Sam Rivera", "Profiled slow dashboard queries", "Migrate the auth service", "", 3, []],
  [3, "Lena Fischer", "Shipped the invite email template", "Localize it into German", "Waiting on legal copy for the footer", 2, []],
  [4, "Maya Chen", "Paired with Jon on caching", "Build the CSV export", "", 5, []],
  [5, "Jon Okafor", "Triaged the support backlog", "Fix the date picker bug", "Unclear repro steps on ticket 482", 2, ["Lena Fischer", "Maya Chen"]],
  [5, "Lena Fischer", "Sketched the settings screen", "Ship the invite email", "", 4, []],
  [6, "Priya Nair", "Ran the sprint retro", "Interview candidates", "", 4, []],
  [6, "Sam Rivera", "Upgraded the CI runners", "Profile dashboard queries", "", 1, []],
];

/** Deterministic sample data for `now`: today and the six preceding local dates. */
export function seed(now: Date): CheckIn[] {
  return ROWS.map(([offset, person, did, next, blocked, mood, helpers], i) => {
    // Calendar arithmetic on local fields; Date normalizes month/year rollover.
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    return { id: `seed-${i + 1}`, day: dayString(d), person, did, next, blocked, mood, helpers: [...helpers] };
  });
}
