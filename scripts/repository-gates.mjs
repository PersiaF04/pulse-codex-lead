#!/usr/bin/env node
// Usage: node scripts/repository-gates.mjs --verify|--apply OWNER/REPO [branch]
import { execFileSync } from 'node:child_process';
import console from 'node:console';
import process from 'node:process';

const [mode, repo, branch = 'main'] = process.argv.slice(2);
if (!['--verify', '--apply'].includes(mode) || !/^[\w.-]+\/[\w.-]+$/.test(repo ?? '')) {
  console.error('usage: repository-gates.mjs --verify|--apply OWNER/REPO [branch]');
  process.exit(2);
}
const CHECK = 'ci';
const gh = (args, input) =>
  JSON.parse(execFileSync('gh', ['api', ...args], { input, encoding: 'utf8' }) || 'null');
const fail = (m) => { console.error(`BLOCKED: ${m}`); process.exit(1); };
const pBase = `repos/${repo}/branches/${branch}/protection`;

function read() {
  let r, p = null;
  try { r = gh([`repos/${repo}`]); } catch { fail('cannot read repository'); }
  if (!r.permissions?.admin) fail('repository-admin access is required');
  try { p = gh([pBase]); } catch (e) {
    if (!/404|not protected/i.test(String(e.stderr ?? e.message))) fail('cannot read branch protection');
  }
  return { r, p };
}
const contexts = (p) => p?.required_status_checks?.contexts ?? [];
const problems = ({ r, p }) => [
  ...(r.allow_auto_merge === true ? [] : ['allow_auto_merge is not true']),
  ...(contexts(p).includes(CHECK) ? [] : [`required check "${CHECK}" missing on ${branch}`]),
];

let state = read();
if (mode === '--apply') {
  // Merge: keep every existing protection, add the ci check.
  const p = state.p ?? {};
  const rsc = p.required_status_checks;
  const rev = p.required_pull_request_reviews;
  const flag = (k) => p[k]?.enabled ?? false;
  const body = {
    required_status_checks: {
      strict: rsc?.strict ?? true,
      checks: [
        ...(rsc?.checks ?? contexts(p).map((context) => ({ context }))).filter((c) => c.context !== CHECK),
        { context: CHECK },
      ],
    },
    enforce_admins: flag('enforce_admins'),
    required_pull_request_reviews: rev ? {
      dismiss_stale_reviews: rev.dismiss_stale_reviews,
      require_code_owner_reviews: rev.require_code_owner_reviews,
      required_approving_review_count: rev.required_approving_review_count,
      require_last_push_approval: rev.require_last_push_approval,
    } : null,
    restrictions: p.restrictions ? {
      users: p.restrictions.users.map((u) => u.login),
      teams: p.restrictions.teams.map((t) => t.slug),
      apps: p.restrictions.apps.map((a) => a.slug),
    } : null,
    required_linear_history: flag('required_linear_history'),
    allow_force_pushes: flag('allow_force_pushes'),
    allow_deletions: flag('allow_deletions'),
    required_conversation_resolution: flag('required_conversation_resolution'),
  };
  gh(['-X', 'PUT', pBase, '--input', '-'], JSON.stringify(body));
  gh(['-X', 'PATCH', `repos/${repo}`, '-F', 'allow_auto_merge=true']);
  state = read();
}
const bad = problems(state);
console.log(JSON.stringify({
  repo, branch, allow_auto_merge: state.r.allow_auto_merge,
  required_checks: contexts(state.p), enforce_admins: state.p?.enforce_admins?.enabled,
  reviews: state.p?.required_pull_request_reviews?.required_approving_review_count ?? null,
}, null, 2));
if (bad.length) fail(bad.join('; '));
console.log('OK');
