---
name: verify-nz-map
description: Launch and drive the NZ map app (Vite + React web UI where users colour New Zealand's 67 districts by travel level, share the map by ?v=1&l= link, save it as a JPEG, and use it by keyboard) in headless Chromium, capturing screenshots, ARIA snapshots and localStorage as proof. Use to confirm a UI change works in the real app, not just in `npm test`, and for read-only checks of the live site nz-map.jncrd.dev.
---

# Verify the NZ map app

The app is one static page (`src/pages/MapPage.jsx` + `src/pages/Map.tsx`). No backend, no auth, no keys: all state is `localStorage['nz-map-levels-v1']` (67 digits 0-5) and the share query `?v=1&l=<67 digits>`. AdSense and Ko-fi are off unless `VITE_*` env vars are set; leave them unset for verification.

All helpers live in `.claude/skills/verify-nz-map/scripts/` and are run from the repo root. Settings (env vars, all optional):

| Var | Default | What |
| --- | --- | --- |
| `VERIFY_PORT` | `5200` | Port for this instance. Pick another for a second instance side by side. |
| `VERIFY_OUT` | `/tmp/verify-nz-map` | Evidence root. Each drive writes `$VERIFY_OUT/<UTC timestamp>/<journey>/`. Cleanup never touches it. |
| `VERIFY_STATE` | `/tmp/verify-nz-map-state/$VERIFY_PORT` | Scratch: build output, pid, logs. Removed by cleanup. |
| `VERIFY_BROWSER` | `docker` | `docker` = Chromium from `mcr.microsoft.com/playwright:v1.49.0-noble` (boxes with no browser). `local` = `npx playwright install chromium` on this machine. |
| `VERIFY_PW_DIR` | `/tmp/verify-nz-map-pw` | Scratch npm dir holding `playwright@1.49.0`, outside the repo so no manifest changes. |
| `VERIFY_CHROMIUM` | unset | With `VERIFY_BROWSER=local`: path to a Chromium binary to use instead of `npx playwright install chromium` (for boxes with no Docker daemon whose browser download is blocked). |

## Launch

```bash
npm ci                                              # once; Node 22+
.claude/skills/verify-nz-map/scripts/launch.sh      # -> "ready: http://127.0.0.1:5200 (pid N)"
```

Builds with `vite build --outDir $VERIFY_STATE/dist` (never the repo's `dist/`, and skips `npm test`; run that separately) and serves it with `vite preview --strictPort` on 127.0.0.1. Ready means the page, its JS bundle (contains `New Zealand Level`) and a per-run marker `/verify-run.txt` are all served. Each browser context starts with empty storage, so every journey starts from an empty map: there is no seed data to load. Refuses to start if this port's state dir already has a live server.

## Doctor

```bash
.claude/skills/verify-nz-map/scripts/doctor.sh      # -> "DOCTOR OK: ..." or "DOCTOR FAIL: <why>", exit 1
```

Read-only. Checks the pid is alive, the port serves *this* run's marker (so you never drive someone else's server), the title and bundle are right, and warns when the build is older than `git rev-parse HEAD` (relaunch to test current code). `drive.sh` runs it first.

## Drive

```bash
.claude/skills/verify-nz-map/scripts/drive.sh <journey>    # mark-level | keyboard | share-link | shared-view | save-image | reset | all
```

Runs `scripts/drive.mjs` in headless Chromium at 1280x900. Docker mode runs `docker run --rm --network host --name verify-nz-map-drive-<port>-<pid> ... mcr.microsoft.com/playwright:v1.49.0-noble node drive.mjs <journey>`; the playwright JS package is installed with the host's npm into `$VERIFY_PW_DIR` first. With a local browser: `VERIFY_BROWSER=local drive.sh <journey>`. With no Docker daemon and no Playwright download (some cloud sandboxes), any Chromium 131-ish binary works, e.g. from the npm package `@sparticuz/chromium@131` in a scratch dir (run there: `node -e "import('@sparticuz/chromium').then(async c=>console.log(await c.default.executablePath()))"` prints `/tmp/chromium`), then `VERIFY_BROWSER=local VERIFY_CHROMIUM=/tmp/chromium drive.sh <journey>`.

Handles used (all from the real UI, no test hooks):
- Region: `getByRole('button', { name: /^Waikato, / })`. Accessible name is `<short name>, <level label lower-case>`, e.g. `Waikato, visited there`. Short name drops ` City`/` District`.
- Level menu: `getByRole('radiogroup', { name: 'Waikato' })`, options `getByRole('radio', { name: 'Visited there' })`. Levels: Lived there 5, Stayed there 4, Visited there 3, Alighted there 2, Passed there 1, Never been there 0.
- Score: SVG text `New Zealand Level <sum>`.
- Buttons: `Copy link`, `Save Image`, `Reset map`; shared banner `getByRole('region', { name: 'Shared map' })` with `Keep my own map`, `Use this map`; copy status `getByRole('status')`; fallback field `getByRole('textbox', { name: 'Link to your map' })`.

The feature map in `features/README.md` lists each journey's steps and gotchas. Add a journey to `drive.mjs` when you map a new feature.

## Evidence

Each journey writes to `$VERIFY_OUT/<timestamp>/<journey>/`: `steps.json` (every action and check with PASS/FAIL and the value seen), numbered `*.png` full-page screenshots before and after the action, `*.aria.txt` ARIA snapshots, and journey files (`link.txt`, `NZMap.jpg`). Exit code 0 only when every check passed. Proof standards:
- Drive the real user path (click or keyboard on the region, real buttons). Never set `localStorage` or call React state directly to make a journey pass.
- Prove the side effect, not just the screen: `mark-level` and `reset` read `localStorage['nz-map-levels-v1']` and reload; `share-link` opens the copied link in a fresh context; `save-image` checks the downloaded file is a JPEG.
- The one stub: `share-link` replaces `navigator.clipboard.writeText` with a rejecting one in a separate context to prove the copy-by-hand fallback. The clipboard is a browser boundary, so this is allowed; never stub app code.
- For UI PRs, `mark-level` also writes 390px and 1280px screenshots, which is what the PR template asks for.

## Cleanup

```bash
.claude/skills/verify-nz-map/scripts/cleanup.sh     # -> "cleaned: port 5200 free, evidence kept in /tmp/verify-nz-map"
```

Kills only the pid that `launch.sh` recorded (vite itself), removes any `verify-nz-map-drive-<port>-*` container left by an interrupted drive, and deletes `$VERIFY_STATE`. Evidence and the cached `$VERIFY_PW_DIR` stay. Run it after every failed attempt too.

## Live check

```bash
.claude/skills/verify-nz-map/scripts/live-check.sh [https://nz-map.jncrd.dev]
```

Read-only curl checks of the live Vercel site: status 200, page title, `Content-Security-Policy` and `nosniff` headers (from `vercel.json`, which `vite preview` does not apply locally), the JS bundle contains app code, `manifest.json`, and a share link URL loads. It submits nothing; the app has no sign-in. Needs outbound HTTPS to the host; some sandboxes block it.

## Helpers

| Script | Invocation | Does |
| --- | --- | --- |
| `scripts/launch.sh` | `launch.sh` | Build to scratch dir, start `vite preview`, wait until ready |
| `scripts/doctor.sh` | `doctor.sh` | Read-only health and ownership check |
| `scripts/drive.sh` | `drive.sh <journey>` | Run a journey from `drive.mjs`, print evidence dir |
| `scripts/drive.mjs` | (run by `drive.sh`) | Playwright journeys; add new ones to its `journeys` object |
| `scripts/cleanup.sh` | `cleanup.sh` | Stop our server, remove scratch, keep evidence |
| `scripts/live-check.sh` | `live-check.sh [url]` | Read-only live-site checks |
| `scripts/env.sh` | sourced | Shared defaults above |

Keep the map honest as the app changes with `/pstack:maintain-verification-skill`.
