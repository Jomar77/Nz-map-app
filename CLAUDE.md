# CLAUDE.md

NZ map app: colour New Zealand's 67 districts by how well you know them, save and share the map. Fork of OSSPhilippines/philippines-travel-level-map (GPL-3.0).

## Stack
- React + Vite, TypeScript on rewritten files (`src/pages/Map.tsx`), plain JSX elsewhere. Hosted on Vercel (project nz-map-app), production branch `main`.
- District shapes: `src/districts.json`, built by `npm run districts` (`scripts/build_districts.py`) from Stats NZ Territorial Authority boundaries (CC BY 4.0; keep the footer and README credit).
- Ads and Ko-fi switch on only through env vars `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_SLOT`, `VITE_KOFI_USERNAME`.

## Commands
- Install: `npm ci`
- Test + typecheck + build: `npm run build` (runs `npm test && tsc && vite build`)
- Tests only: `npm test` (node --test with --experimental-strip-types, Node 22+)

## Things Claude gets wrong here
- Env vars are `VITE_*`, not `REACT_APP_*` (the app left CRA).
- Don't hand-edit `src/districts.json`; regenerate it with the script.

## Working rules
- **TDD:** write the failing test first, see it fail for the right reason, then implement. Run the full suite before every commit. Never commit with failing tests.
- **Bug fixes:** commit the failing test on its own first, then `touch .claude/test-lock` (blocks test edits, see `.claude/hooks/lock_tests.py`) while you fix the code. Remove the lock after.
- **Circuit breakers:** stop the item, note why in the PR and move on if a test fails 3 times on the same fix, a command errors twice in a row, it needs a human decision, or it needs a new dependency.

## Security
- Never read, print or log `.env` files or secret values; reference env vars by name, put new ones in `.env.example`.
- Never force-push to `main`, never `rm -rf`, never work outside this repo.
- Don't edit `.env` files. Don't add dependencies without saying so in the PR.

## Merge policy
- One issue per PR, small diffs, branch from `main`. Use the PR template: Before/After, Proof (test output, screenshots at 390px and 1280px for UI).
- Before merge: CI green (GitHub Actions; a Vercel preview is not a gate) **and** a `reviewer` agent verdict of PASS (`.claude/agents/reviewer.md` with `REVIEW.md`, fresh context, never the session that wrote the code).
- Routine PRs: squash-merge once both hold.
- One-way doors (migrations, auth, secrets/env handling, CORS/CSP/headers, rate limits, deploy/infra config, major dependency upgrades): label `one-way-door`, leave open for Jom.
- A review finding that comes up twice becomes a lint rule or test; if it can't, add one line under "Things Claude gets wrong".
- Keep this file to about one page. Put only what Claude can't see from the code.
