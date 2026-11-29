import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { StandupProps } from "../../contracts";
import { Button } from "../../ui";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Standup({ items, onExit }: StandupProps) {
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const exitRef = useRef(onExit);
  exitRef.current = onExit;
  const last = items.length - 1;

  const go = (i: number) => {
    setIndex(Math.min(Math.max(i, 0), last));
    setSeconds(0);
  };

  // Timer restarts on every navigation and is cleared on unmount.
  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [index]);

  // Fullscreen (best effort), focus entry/restoration, exit when fullscreen is left.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = root.current;
    let entered = false;
    el?.focus();
    const onFs = () => {
      if (entered && !document.fullscreenElement) exitRef.current();
    };
    document.addEventListener("fullscreenchange", onFs);
    el?.requestFullscreen?.().then(
      () => {
        entered = true;
      },
      () => undefined, // denied: keep the full-viewport presentation
    );
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      entered = false;
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      opener?.focus();
    };
  }, []);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      return onExit();
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      return go(index + 1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      return go(index - 1);
    }
    if (e.key !== "Tab") return;
    const f = [...(root.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
    const edge = e.shiftKey ? f[0] : f[f.length - 1];
    if (f.length === 0 || document.activeElement === root.current || document.activeElement === edge) {
      e.preventDefault();
      (e.shiftKey ? f[f.length - 1] : f[0])?.focus();
    }
  }

  const item = items[index];
  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Standup mode"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 overflow-auto bg-ink p-8 text-paper outline-none"
    >
      {item ? (
        <article key={item.id} className="flex max-w-3xl flex-col gap-4">
          <p aria-live="polite" className="font-sans text-sm tracking-wide">
            Person {index + 1} of {items.length}
          </p>
          <h2 className="text-5xl font-bold">{item.person}</h2>
          <p><strong>Did:</strong> {item.did}</p>
          <p><strong>Next:</strong> {item.next}</p>
          {item.blocked && <p><strong>Blocked:</strong> {item.blocked}</p>}
          <p role="timer" aria-label="Time on this person" className="text-3xl tabular-nums">{clock(seconds)}</p>
        </article>
      ) : (
        <p className="text-2xl">No check-ins today, so there is no one to present.</p>
      )}
      <div className="flex gap-3">
        <Button variant="ghost" onClick={() => go(index - 1)} disabled={index <= 0}>Previous person</Button>
        <Button variant="ghost" onClick={() => go(index + 1)} disabled={index >= last}>Next person</Button>
        <Button onClick={onExit}>Exit standup</Button>
      </div>
    </div>
  );
}
