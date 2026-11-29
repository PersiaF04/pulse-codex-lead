import { useId, useState } from "react";
import type { HistoryProps } from "../../contracts";
import { history, weekDays } from "../../logic/selectors";
import { Panel } from "../../ui";

const readable = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
};

export function History({ items, day }: HistoryProps) {
  const [person, setPerson] = useState("");
  const id = useId();
  const people = [...new Set(items.map((c) => c.person))].sort();
  const shown = history(items, day, person || undefined);
  const groups = weekDays(day)
    .map((d) => ({ d, rows: shown.filter((c) => c.day === d) }))
    .filter((g) => g.rows.length > 0);

  return (
    <section aria-labelledby={`${id}-h`} className="flex flex-col gap-4">
      <h2 id={`${id}-h`} className="font-display text-2xl">History</h2>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-p`} className="font-display text-lg">Person</label>
        <select
          id={`${id}-p`}
          value={person}
          onChange={(e) => setPerson(e.target.value)}
          className="min-h-11 rounded-card border border-line bg-ink px-3 text-paper"
        >
          <option value="">All people</option>
          {people.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <p role="status" className="text-muted">
        {shown.length === 0 ? "No check-ins match this person in the last 7 days." : `${shown.length} check-in${shown.length === 1 ? "" : "s"} in the last 7 days`}
      </p>
      {groups.map(({ d, rows }) => (
        <div key={d} className="flex flex-col gap-3">
          <h3 className="font-display text-xl">{readable(d)}</h3>
          <ul className="flex flex-col gap-3">
            {rows.map((c) => (
              <li key={c.id}>
                <Panel blocker={c.blocked.trim() !== ""}>
                  <p className="font-display text-lg">{c.person} <span className="text-muted">· mood {c.mood}/5</span></p>
                  <p>Did: {c.did}</p>
                  <p>Next: {c.next}</p>
                  {c.blocked.trim() !== "" && (
                    <p>Blocked: {c.blocked}{" "}
                      <span className="text-muted">{c.helpers.length ? `(helping: ${c.helpers.join(", ")})` : "(no helpers yet)"}</span>
                    </p>
                  )}
                </Panel>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
