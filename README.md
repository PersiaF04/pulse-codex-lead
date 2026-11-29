# Pulse

A team check-in board (Vite + React + TypeScript, Tailwind v4, Motion). Data lives in `localStorage`; no backend.

## Run and build

```
npm ci
npm run dev          # local dev server
npm run build        # production build to dist/
npx vite preview --port 4173   # serve the built app
```

## Checks

```
npm run typecheck && npm run lint && npm test && npm run build
npm run test:smoke   # Playwright against the built app
node scripts/repository-gates.mjs --verify OWNER/REPO   # see docs/repository-gates.md
```

Release evidence and open blockers: [docs/release-audit.md](docs/release-audit.md).
