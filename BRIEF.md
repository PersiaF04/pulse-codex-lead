# Rehearsal brief: "Pulse", a team check-in board (timed hack, 90 minutes)

Build a small, polished web app a non-technical team can use with no explanation.

## What it does
- A team opens one link and sees today's board: each person's check-in (what they did, what's next, a blocker flag, a mood from 1-5).
- **Primary action:** "Add my check-in". A three-field form plus mood; saved instantly, appears on the board with a subtle entrance.
- Blockers float to the top with a clear visual treatment, and anyone can mark one "helping" with their name.
- A history view: the last 7 days, filterable by person.
- A summary strip: check-ins today, open blockers, team mood trend (a small sparkline).
- **Wow moment:** a "Standup mode" button that presents the board full-screen, one person at a time, with keyboard arrows and a timer per person.

## Constraints
- Stack (per docs/playbooks/hack-ui-ux.md): Vite + React + TypeScript, Tailwind v4 with custom tokens (no default palette), owned shadcn-style components restyled, Motion for transitions. Data in localStorage behind a small storage module (no backend), seeded with realistic sample data on first run.
- First-run: lands on a seeded board with one obvious button; no tour; designed empty, error and 404 states.
- Accessibility: WCAG 2.2 AA, visible focus, keyboard-operable Standup mode, reduced motion respected.
- Tests: Vitest unit tests for the storage module and board logic; one Playwright smoke test of "add a check-in" and Standup mode.
- CI on GitHub-hosted runners (`ubuntu-latest`): typecheck, lint, unit tests, build, Playwright smoke. `main` requires that check; auto-merge on.

## Done means
The deployed or built app passes the smoke test, the 10-second test (playbook §1) and web-design slop-check with no FAIL.
