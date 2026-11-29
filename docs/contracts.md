# Contracts

Types and frozen signatures: `src/contracts.ts`. Fixtures: `src/test/fixtures.ts` (`NOW`, `TODAY`, `fixtures`).
Days are local `YYYY-MM-DD` (`dayString`). Storage key `pulse:v1`. Mutations return `Result<T>` (`ok`/`err`).

| File | Exports |
| --- | --- |
| `src/storage.ts` | `load(now)`, `save(items)`, `seed(now)` (`StorageApi`) |
| `src/board.ts` | `today`, `history(items, day, person?)`, `summary`, `add(items, draft, day, id)`, `help(items, id, name)` (`BoardApi`) |
| `src/components/Board.tsx` | `Board(BoardProps)` |
| `src/components/CheckInForm.tsx` | `CheckInForm(FormProps)` |
| `src/components/History.tsx` | `History(HistoryProps)` |
| `src/components/SummaryStrip.tsx` | `SummaryStrip(SummaryProps)` |
| `src/components/Standup.tsx` | `Standup(StandupProps)` |
| `src/app.tsx` | default export `App`, auto-discovered by `src/main.tsx` |

Smoke tests: `e2e/*.spec.ts`. Unit tests: `src/**/*.test.ts(x)`.
