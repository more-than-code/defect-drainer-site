# Landing site (`defectdrainer.com`)

Static landing site. Spec: `docs/hosting-and-landing.md` §4.4 in the control-plane repo
(this site lived in its `site/` folder until 2026-11-27). SvelteKit 2 with
`adapter-static`, `prerender = true` and `csr = false`: the output in `build/` is
plain HTML and CSS, plus one small script of our own on `/docs` (Shared frame, below). `site-check prune`
(Guards, below) deletes the client bundles SvelteKit still emits (they would carry gated wording), and
`site-check count` adds the visit counter's script to every page (Visit counting, below). There is
no `_redirects`: the apex serves only the site, and the console lives on
`console.defectdrainer.com`, reached by the Sign in button (spec H9 as amended
2026-11-19).

## Build

Node 22 and pnpm 11 (`packageManager` in `package.json`):

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build      # writes build/
pnpm test       # the guards below
```

`pnpm dev` serves it on port 8898.

## Gate flags

Build-time environment variables, each `0` (default) or `1`; anything else fails
the build. A gated claim is absent from the HTML and `llms.txt` while its flag is off.

| Flag | Turns on | Set to 1 when |
|---|---|---|
| `WORKER_LIVE` | Docs "Add a worker" and "on your worker" wording, and closing a bug by Defect Drainer's own checks (while off, Docs and `llms.txt` say the worker arrives with its first release) | the worker (W3) is live in prod |
| `GITHUB_LIVE` | the "Connect GitHub" setup step in Docs and `llms.txt` | the GitHub App (R4a) is live in prod |
| `OSS_RELEASE` | the open-source text in Docs, and the GitHub entry in the header | the first non-prerelease worker release is out |
| `LAUNCH` | nothing in the output; it is the launch-readiness check (H8) | launch day; the build fails unless the other two live flags are on and approved legal text exists |

## Section ranking

The primary page (`/`) says what a team gets. Setup, connections and how the
parts work live on `/docs` (Joe, 2026-12-23). One row per section of `/` after
the hero, in page order; `pnpm test` compares the built page with this table, through
`sections` in `site-check.config.mjs`.

| Section id | Question it answers | Rank | Weight |
|---|---|---|---|
| `video` | Why does this matter to me? | 1 | highlight, right under the hero |
| `value` | What does my team get? | 1 | highlight, four cards |
| `how-it-works` | What happens to a bug? | 2 | steps and an illustration |
| `agents` | How does it work with my coding agent? | 3 | short text, simple diagram, link to Docs |
| `safety` | What stays under our control? | 4 | plain |
| `compare` | How does it differ from what we use? | 5 | short text, table behind an expander |
| `start` | How do we begin? | 6 | closing band |

## Shared frame

The header, footer, head tags, video player and Updated date come from Product Kit's `site`
package (`@more-than-code/product-kit-site`, pinned in `package.json`; its README, "Landing page
frame", is the guide). Only the look and the words are ours: the `--site-*` values on `body` in
`src/routes/+layout.svelte`, the header record below, and `src/lib/site.js`. `frame` in
`site-check.config.mjs` says what every page must show. Fix or extend a part in the kit, never here.

`/docs` puts the kit's `DocsNav` beside its sections: the list is `SECTIONS` in
`src/routes/docs/+page.svelte`. It is for docs and guide pages, not Privacy and Terms. The kit's
script, served as `/docs-nav.js`, marks the section being read. It sends and stores nothing, and the
navigation works without it. A new docs page goes in `scripts` in `site-check.config.mjs`.

The footer lists our sister products (`src/lib/family.js`), the one place on the site that names
them; the forbidden-names guard allows them nowhere else.

## Header record

| Field | Value |
|---|---|
| Product name (brand) | Defect Drainer |
| Short name | none |
| Page links, in order | Compare (`/#compare`), Docs (`/docs`) |
| Link icons | Product Kit's `compare` and `docs`, beside the words from 800 px and in Menu. Sign in has none |
| GitHub | the worker repo, behind `OSS_RELEASE` |
| Sign in | `https://console.defectdrainer.com/signin` |
| Exceptions | GitHub links to the worker, because the main product repo is private; the entry stays out until the worker's first full release, when `OSS_RELEASE` is turned on (Joe's OK, 2026-12-23). The page links carry icons, which the `landing-page` skill does not allow yet (Joe's OK, 2026-12-27) |

## Claims ledger

Checked 2026-12-23 in the code and tests of release-2026-12-22, the release that was live.

| Claim | Source |
|---|---|
| To hand in a fix (`submit_fix`), an agent needs an after-fix screenshot or a written reason. `resolve_defect` closes a bug on a merged pull request and a reason, with no screenshot (a commit counts only when the claim already submitted it, which needed a screenshot or a reason), so never write that every fix comes with one | `internal/jobs/claims.go` (`SubmitClaim`), `internal/jobs/resolve_agent.go` |
| One holder per bug; another session of the same user can take the claim over (`take_over`); an idle claim ends after 4 hours; no cap on open claims by default | same file, "The claim" |
| Reporters sign in with Google or GitHub (GitHub since release-2026-12-28, switched on that day); a Google account is enough, so they need no GitHub account or repository access. Members can open a fix job's diff, so never write that they cannot see code | `docs/saas-auth.md`, `internal/api/routes.go` |
| Defect Drainer never merges a pull request | `internal/github` has no merge call |
| A bug closes on merge. Its own checks and review can close it too, but need a worker, so that text waits for `WORKER_LIVE` | `docs/pr-merge-close.md`, `docs/sandboxed-verify.md` |
| Free during early access | our Terms, `src/content/terms.html` |
| The agent acts as the user, in the projects picked, with read, report and work rights | `docs/contracts/mcp-tools-v1.md` §2.3 |
| GitHub: agents that take issues, default checks, one issue given to several agents, Playwright (takes screenshots) on by default, who can open issues | GitHub's docs, blog and changelog, read through web search summaries |
| Linear: agent as delegate, draft pull requests, optional screenshots, Asks | Linear's docs, read through web search summaries |

## Privacy and Terms

`/privacy` and `/terms` are built from the HTML fragments
`src/content/privacy.html` and `src/content/terms.html`. A missing file's page is
not built or linked, and `LAUNCH=1` fails. Blanks Joe still has to fill in are
marked `<mark data-draft>`: previews show them highlighted, and the production
build (`CF_PAGES_BRANCH=main`) and `LAUNCH=1` fail while any is left
(`src/content/README.md`).

## Guards (`pnpm test`)

`tests/guards.test.mjs` builds three variants into `.test-out/` (all flags off,
gates on, launch with placeholder legal fixtures) and checks every file: the
forbidden-names list, "open source" only about the worker, no `®`, gated wording, no
`_redirects` in any build, the legal-page rules, the sister products in the footer, the video, and
no setup detail on the primary page.

It also runs Product Kit's `site-check` on every variant: no script but the visit counter and `/docs-nav.js`, no address outside
`site-check.config.mjs`, no link to a page or section that is not built, 404 page addresses
that work at any depth, link-preview tags on every page, the shared header, footer and
video, the home page's section order, and a sitemap and `robots.txt` that
match the pages. `pnpm exec site-check` runs it alone on `build/`. It is installed from the
kit's release; fix or extend it in the kit, never here.

## Visit counting

GoatCounter counts page visits at `defectdrainer.goatcounter.com`. The code is `goatcounter` in
`site-check.config.mjs`; `pnpm build` puts the kit's pinned script on every page and `404.html`, and
`pnpm test` fails when a page lacks it. Cloudflare Web Analytics also counts: Cloudflare adds its
script when it serves a page, so it is not in the build and the guards can't see it. When either
changes, change "Visitor statistics" and "Who we share data with" in `src/content/privacy.html` in
the same PR.

## Release (Cloudflare Pages)

Cloudflare Pages builds this repo itself through its GitHub integration:
merging into `main` publishes the site, and pushes to the agents' PR branches
(`claude/*`, `byoa/*`) get a preview URL. Preview URLs are public to anyone who
has the link. Pages keeps every deployment, so a rollback is "promote
the previous deployment" in the Pages dashboard.

| Pages setting | Value |
|---|---|
| Project name | `defectdrainer-site` (the older direct-upload project `defect-drainer-site` holds the name) |
| Preview branches | Custom: include `claude/*`, `byoa/*` |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npx -y pnpm@11.1.3 install --frozen-lockfile && npx -y pnpm@11.1.3 build` |
| Build output directory | `build` |
| Root directory | (empty, the repo root) |
| Environment variables | `NODE_VERSION=22`, `SKIP_DEPENDENCY_INSTALL=1`; gate flags (above) only when each is approved |
| Custom domain | `defectdrainer.com` |

CI (`.github/workflows/ci.yml`) runs check, build and the guards on every pull
request, every push to `main` and a manual run, on GitHub-hosted runners. It
never deploys.

## OG image

`static/og.png` (1200×630) is rendered from `og/og.html`; see that file's header
comment.

## Pitch video

`static/video/pitch-2.mp4` (60 s, 1920×1080, H.264 with sound), its cover and its captions
are shown by the kit's `PitchVideo` right under the hero: the cover is the page's, and the film
plays from `/video/player` (`src/routes/video/player/+server.js`) once a visitor asks. The film is
rendered outside this repo. When its words change, replace the files and the text under the
player: a guard checks that the captions and that text say the same.

- Browsers keep these files for hours. Give a changed film or cover a new file name, or
  returning visitors see the old one.
- The first 1.2 s hold the settled opening frame, so the film never opens empty; the rest of
  the picture and the sound are the approved film's:
  `ffmpeg -i film.mp4 -filter_complex "[0:v]trim=start_frame=36,setpts=PTS-STARTPTS,tpad=start=36:start_mode=clone[v]" -map "[v]" -map 0:a -c:a copy -c:v libx264 -preset slow -crf 16 -tune animation -pix_fmt yuv420p -movflags +faststart static/video/pitch-2.mp4`
- The cover, `pitch-result.jpg`, is the film's frame at 39.3 s (the result, with its
  "Illustrative interface" label), with the card moved 110 px right.
- The play button is the kit's, never part of the cover. `--site-play-place` and
  `--site-play-margin` put it on the free space above the cover's words. After a change, try a
  mouse click and a touch tap.

## Updated date

The footer's date and the sitemap's `lastmod` are the last commit that changed `src/routes`,
`src/lib`, `src/content` or `static` (`src/lib/updated.js`, read by the kit's `siteUpdated`), never the build time. Cloudflare
Pages clones one commit, so the build fetches the rest of the public history first, and fails
if it can't.
