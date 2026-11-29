import { useCallback, useEffect, useMemo, useState } from "react";
import "./app.css";
import { dayString, err, ok, type CheckIn, type Draft, type Result } from "./contracts";
import { storage } from "./data/storage";
import { add, help } from "./logic/mutations";
import { summary as summarize, today } from "./logic/selectors";
import { Board } from "./features/board";
import { CheckInForm } from "./features/checkin/CheckInForm";
import { History } from "./features/history/History";
import { Standup } from "./features/standup/Standup";
import { Summary } from "./features/summary/Summary";
import { Button, Panel } from "./ui";

type View = "board" | "history";

function useToday() {
  const [day, setDay] = useState(() => dayString(new Date()));
  useEffect(() => {
    const refresh = () => setDay(dayString(new Date()));
    const n = new Date();
    const wait = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime() - n.getTime() + 500;
    const t = setTimeout(refresh, wait);
    window.addEventListener("focus", refresh);
    return () => { clearTimeout(t); window.removeEventListener("focus", refresh); };
  }, [day]);
  return day;
}

export default function App() {
  const day = useToday();
  const [loaded, setLoaded] = useState(() => storage.load(new Date()));
  const [items, setItems] = useState<CheckIn[]>(() => (loaded.ok ? loaded.value : []));
  const [view, setView] = useState<View>("board");
  const [adding, setAdding] = useState(false);
  const [standup, setStandup] = useState(false);
  const [status, setStatus] = useState("");

  const retry = () => {
    const r = storage.load(new Date());
    setLoaded(r);
    if (r.ok) setItems(r.value);
  };

  // Save first; only commit state when the write succeeds, so failed saves keep the UI and drafts intact.
  const commit = useCallback((next: Result<CheckIn[]>, msg: string): Result<CheckIn[]> => {
    if (!next.ok) return next;
    const saved = storage.save(next.value);
    if (!saved.ok) { setStatus(`Not saved: ${saved.error}`); return err(saved.error); }
    setItems(next.value);
    setStatus(msg);
    return ok(next.value);
  }, []);

  const onAdd = (d: Draft) => {
    const r = commit(add(items, d, day, crypto.randomUUID()), "Check-in saved.");
    if (r.ok) setAdding(false);
    return r;
  };
  const onHelp = (id: string, name: string) => commit(help(items, id, name), "Thanks, helping noted and saved.");

  const summary = useMemo(() => summarize(items, day), [items, day]);
  const todays = useMemo(() => today(items, day), [items, day]);

  if (window.location.pathname.replace(/\/(index\.html)?$/, "") !== "") {
    return (
      <main className="mx-auto max-w-xl p-6">
        <h1 className="font-display text-4xl">Page not found</h1>
        <p className="my-4 text-muted">That address is not part of Pulse.</p>
        <a href="/" className="inline-flex min-h-11 items-center rounded-card bg-ember px-5 font-semibold text-ember-ink">Back to the board</a>
      </main>
    );
  }
  if (standup) return <Standup items={todays} onExit={() => setStandup(false)} />;

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Pulse</h1>
        <Button onClick={() => setAdding(true)} className="text-lg">Add my check-in</Button>
      </header>
      <p className="text-sm text-muted">Check-ins are stored in this browser only. There is no team sync, so teammates on other devices will not see them.</p>
      <p role="status" aria-live="polite" className="min-h-6 text-sm">{status}</p>
      {!loaded.ok && (
        <Panel blocker role="alert">
          <p>{loaded.error}</p>
          <Button variant="ghost" onClick={retry} className="mt-3">Try again</Button>
        </Panel>
      )}
      {adding && (
        <Panel aria-label="Add my check-in">
          <CheckInForm onAdd={onAdd} onCancel={() => setAdding(false)} />
        </Panel>
      )}
      <Summary summary={summary} />
      <nav aria-label="Views" className="app-nav flex gap-2">
        <Button variant="ghost" aria-current={view === "board" ? "page" : undefined} onClick={() => setView("board")}>Today</Button>
        <Button variant="ghost" aria-current={view === "history" ? "page" : undefined} onClick={() => setView("history")}>History</Button>
        <Button variant="ghost" onClick={() => setStandup(true)} disabled={todays.length === 0}>Standup mode</Button>
      </nav>
      {view === "board" ? <Board items={todays} onHelp={onHelp} /> : <History items={items} day={day} />}
    </main>
  );
}
