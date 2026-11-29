# Repository gates

`scripts/repository-gates.mjs` needs the GitHub CLI, logged in as a repository admin.

- `node scripts/repository-gates.mjs --verify OWNER/REPO` is read-only. It exits non-zero unless
  `allow_auto_merge` is true and `main` requires the `ci` check (the job name in `.github/workflows/ci.yml`).
- `node scripts/repository-gates.mjs --apply OWNER/REPO` is idempotent. It merges the `ci` check into the
  current protection (reviews, restrictions, admin enforcement and the other flags are carried over),
  enables auto-merge, then verifies.

Run `--apply` only after `ci` has run on `main`. Without admin access the script stops with `BLOCKED`; that is a blocker, not a pass.
