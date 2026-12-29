# NZ map verification map

The maintained source for verifying what a visitor can do on the NZ map. Read this index, then use the feature file as the recipe.

## Baseline preconditions

- Launch with `scripts/launch.sh` on `http://127.0.0.1:${VERIFY_PORT:-5200}` and require `scripts/doctor.sh` to print `DOCTOR OK`.
- Every journey opens a fresh browser context, so storage starts empty: level 0, every region `never been there`. There is no seed data.
- Leave `VITE_ADSENSE_*` and `VITE_KOFI_USERNAME` unset so no third-party script loads.
- Never drive an instance this run did not launch (doctor checks the run marker).

## Driving conventions

- Run journeys with `scripts/drive.sh <journey>`; each one is a function in `scripts/drive.mjs`.
- Use roles and accessible names (`button "Waikato, never been there"`, `radiogroup "Waikato"`, `radio "Visited there"`), not CSS or coordinates.
- Start from the baseline unless the file says otherwise.

## Proof and skip reporting

- Capture the action and the resulting state: a screenshot before and after, an ARIA snapshot, and `steps.json`.
- A change to the map is proved by `localStorage['nz-map-levels-v1']` and a reload, not only by colour on screen.
- Report an unreachable path with the attempted step and the unmet precondition. Don't report one entry point as verified through another.

## Feature entry contract

Each feature file has an H1, one paragraph, then `Sub-features`, `How to get to it (user POV)`, `Driving it with drive.sh`, `Gotchas`.

## Features

- [Mark a region's level](./mark-level.md) - click a region, pick a level, score and colour update, saved across reload. Journey `mark-level`.
- [Keyboard and screen reader access](./keyboard.md) - Tab to regions, Enter/Space opens the radio menu, arrows/Home/End choose, Escape/Tab close. Journey `keyboard`.
- [Share link](./share-link.md) - Copy link, open it elsewhere, the shared-map banner and its two choices. Journeys `share-link`, `shared-view`.
- [Save image](./save-image.md) - download the map as `NZMap.jpg`. Journey `save-image`.
- [Reset map](./reset.md) - clear the map after a confirm. Journey `reset`.
