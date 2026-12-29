# Keyboard and screen reader access

Every region is a focusable button named `<region>, <level>`; Enter or Space opens the level menu as a radio group named after the region, and the keys from the README checklist move, choose and close it.

## Sub-features

- `kb-tab` Tab reaches regions in order with a visible focus ring (`g.focus-ring`).
- `kb-open` Enter or Space opens the menu with the current level focused.
- `kb-move` ArrowUp/ArrowLeft and ArrowDown/ArrowRight move and choose at once (wrapping); Home picks `Lived there`, End picks `Never been there`.
- `kb-close` Enter, Space, Escape or Tab closes the menu and returns focus to the region.
- `kb-buttons` Copy link, Save Image, Reset map are reachable by Tab (not driven yet).

## How to get to it (user POV)

- Press Tab from the top of the page; the first stop is `Far North`.

## Driving it with drive.sh

Preconditions:

- Baseline, no shared-map banner (it would take the first Tab stops).

- **Focus.** Press `Tab`. `document.activeElement` is named `Far North, never been there`; one `g.focus-ring` is drawn.
- **Open.** Press `Enter`. `radiogroup "Far North"` appears; the focused element's text is `Never been there`.
- **Move.** Press `ArrowUp`. The checked radio is `Passed there`.
- **Close.** Press `Escape`. Menu detaches; focus is back on the region, now `Far North, passed there`; score `New Zealand Level 1`.
- **Jump.** Press `Space`, `Home`, `Enter`. Region is `Far North, lived there`.
- **Tab out.** Press `Enter`, then `Tab`. Menu detaches.
- **Proof.** Run `drive.sh keyboard`. Files: `01-focus.png`, `02-menu.aria.txt`, `03-after.png`, `steps.json`.

## Gotchas

- Arrow keys choose immediately (radio group behaviour), so the stored map changes while you move; there is no separate confirm.
- The focus ring only draws for `:focus-visible`, so a programmatic `focus()` may not show it. Use real key presses.
- axe in `npm test` covers static ARIA; contrast, 200% zoom and a real screen reader stay manual (README checklist).
