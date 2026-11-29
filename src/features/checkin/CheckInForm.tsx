import { useRef, useState, type FormEvent } from "react";
import type { FormProps, Mood } from "../../contracts";
import { Button, Field } from "../../ui";

type Key = "person" | "did" | "next";
const MOODS: Mood[] = [1, 2, 3, 4, 5];
const BLANK = { person: "", did: "", next: "", blocked: false, mood: 3 as Mood };

export function CheckInForm({ onAdd, onCancel }: FormProps & { onCancel?: () => void }) {
  const [draft, setDraft] = useState(BLANK);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [saveError, setSaveError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const focus = (k: Key) => (form.current?.elements.namedItem(k) as HTMLElement | null)?.focus();

  function submit(e: FormEvent) {
    e.preventDefault();
    const found: Partial<Record<Key, string>> = {};
    if (!draft.person.trim()) found.person = "Enter your name.";
    if (!draft.did.trim()) found.did = "Say what you did.";
    if (!draft.next.trim()) found.next = "Say what's next.";
    setErrors(found);
    setSaveError("");
    const first = (["person", "did", "next"] as const).find((k) => found[k]);
    if (first) return focus(first);
    const result = onAdd({
      person: draft.person.trim(),
      did: draft.did.trim(),
      next: draft.next.trim(),
      blocked: draft.blocked ? "Blocked" : "",
      mood: draft.mood,
    });
    if (result.ok) {
      setDraft(BLANK);
      focus("person");
    } else setSaveError(result.error);
  }

  const text = (k: Key, label: string) => (
    <Field name={k}label={label} value={draft[k]} error={errors[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
  );

  return (
    <form ref={form} onSubmit={submit} onKeyDown={(e) => e.key === "Escape" && onCancel?.()} noValidate className="flex flex-col gap-4">
      {text("person", "Name")}
      {text("did", "What I did")}
      {text("next", "What's next")}
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={draft.blocked} onChange={(e) => setDraft({ ...draft, blocked: e.target.checked })} />
        I'm blocked
      </label>
      <fieldset className="flex flex-wrap items-center gap-3">
        <legend className="font-display text-lg">Mood (1–5)</legend>
        {MOODS.map((m) => (
          <label key={m} className="flex min-h-11 items-center gap-1">
            <input type="radio" name="mood" value={m} checked={draft.mood === m} onChange={() => setDraft({ ...draft, mood: m })} />
            {m}
          </label>
        ))}
      </fieldset>
      {saveError && <p role="alert" className="text-ember">{saveError}</p>}
      <div className="flex gap-3">
        <Button type="submit">Add my check-in</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
