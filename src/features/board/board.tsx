import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { BoardProps, CheckIn } from "../../contracts";
import { Button, Field, Panel } from "../../ui";

function HelpForm({ item, onHelp }: { item: CheckIn; onHelp: BoardProps["onHelp"] }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const res = onHelp(item.id, name.trim());
    if (res.ok) { setName(""); setError(undefined); } else setError(res.error);
  };
  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start" noValidate>
      <Field label={`Your name, to help ${item.person}`} value={name} error={error} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      <Button type="submit" className="sm:mt-8">I'm helping</Button>
    </form>
  );
}

export function Board({ items, onHelp }: BoardProps) {
  const reduce = useReducedMotion();
  if (items.length === 0) {
    return (
      <Panel aria-labelledby="board-empty">
        <h2 id="board-empty" className="font-display text-2xl">No check-ins yet today</h2>
        <p className="mt-2 text-muted">Be the first: choose "Add my check-in" to tell the team what you did and what's next.</p>
      </Panel>
    );
  }
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item, i) => {
        const blocked = item.blocked.trim() !== "";
        return (
          <motion.li
            key={item.id}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.25, delay: Math.min(i, 6) * 0.04 }}
          >
            <Panel blocker={blocked} aria-label={`Check-in from ${item.person}`}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl">{item.person}</h3>
                <span className="text-muted">Mood {item.mood} of 5</span>
              </div>
              <p className={`mt-2 font-semibold ${blocked ? "text-ember" : "text-muted"}`}>
                {blocked ? `Blocked: ${item.blocked}` : "Not blocked"}
              </p>
              <dl className="mt-3 grid gap-2">
                <div><dt className="text-muted">Did</dt><dd>{item.did}</dd></div>
                <div><dt className="text-muted">Next</dt><dd>{item.next}</dd></div>
              </dl>
              {item.helpers.length > 0 && <p className="mt-3">Helping: {item.helpers.join(", ")}</p>}
              {blocked && <HelpForm item={item} onHelp={onHelp} />}
            </Panel>
          </motion.li>
        );
      })}
    </ul>
  );
}
