# defect-drainer-site: notes for coding agents

The static landing site for defectdrainer.com. Read `README.md` first.

- Every claim on the page must match what Defect Drainer does today on the
  control plane's `dev` branch. Check the code before writing a claim; mark
  planned work as planned, or leave it out.
- Page changes follow the `more-than-code/landing-page` skill. It comes from the
  project's skill list in SKF Cloud, not from `skill-forge.json`: don't declare it here.
- Gated wording (worker, GitHub App, open source) stays behind its build
  flag. `pnpm test` enforces it.
- No client JavaScript and no third-party URLs, except Product Kit's
  `/docs-nav.js` on `/docs` (README, Shared frame), the GoatCounter visit
  counter that Product Kit's `site-check count` adds (README, Visit counting)
  and links to addresses in `site-check.config.mjs`; no real customer, project
  or infrastructure names, except the sister products in the footer
  (`src/lib/family.js`, `tests/guards.test.mjs`).
- Work on a branch and open a PR into `main`. Merging into `main` publishes
  the site, so a merge needs Joe's OK.
- Gates before you push: `pnpm check && pnpm build && pnpm test`.

## Merging into dev

This repository has no `dev` branch, so the project's CI gate policy applies
like this:

- Every PR goes into `main` and is a release PR, so CI
  (`.github/workflows/ci.yml`) runs the gates on it, on every push to `main`
  and on a manual run. No other branch has CI or a required check.
- There is no path map: the site has one check, and it always runs. Its
  exact commands, which the author also runs before opening the PR:
  `pnpm install --frozen-lockfile && pnpm check && pnpm build && pnpm test`.
- An independent reviewer reviews each PR. Merging into `main` publishes the
  site, so the merge needs Joe's OK. The PR's branch is updated by merging
  `origin/main` in, never by a rebase.
- This repository is public: CI runs on GitHub-hosted runners only, never
  the shared self-hosted runner.
