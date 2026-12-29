# Mark a region's level

A visitor clicks a district and picks how well they know it; the region takes that level's colour, the heading score adds it up, and the map is saved in the browser.

## Sub-features

- `mark-open` clicking a region opens a menu named after it, with its current level checked.
- `mark-pick` choosing a level closes the menu, recolours the region and updates its accessible name.
- `mark-score` the heading reads `New Zealand Level <sum of levels>`.
- `mark-persist` the map is saved to `localStorage['nz-map-levels-v1']` and survives a reload.
- `mark-hover` a mouse hover shows the region name in a tooltip (not driven yet).

## How to get to it (user POV)

- Click any region on the map.
- Keyboard entry is in [keyboard.md](./keyboard.md).

## Driving it with drive.sh

Preconditions:

- Baseline: empty storage, `New Zealand Level 0`.

- **Open menu.** Click `button "Waikato, never been there"`. `radiogroup "Waikato"` appears; its checked radio is `Never been there`.
- **Pick level.** Click `radio "Visited there"`. The menu detaches; the region's name is `Waikato, visited there` and its `fill` is `#f3c218`.
- **Score.** Heading reads `New Zealand Level 3`.
- **Saved.** `localStorage['nz-map-levels-v1']` is 67 digits with a single `3`.
- **Reload.** After `page.reload()` the region and score are unchanged.
- **Proof.** Run `drive.sh mark-level`. Files: `01-empty.png`, `02-menu-open.png/.aria.txt`, `03-marked.png`, `04-after-reload.aria.txt`, `05-after-reload-390px.png`, `05-after-reload-1280px.png`, `steps.json`.

## Gotchas

- Playwright clicks the centre of a region's bounding box. For a concave or island-heavy district (Far North, Marlborough Sounds) that point can land in a neighbour or the sea; check the menu's name before picking. Waikato and Far North are known to work.
- The menu opens at the pointer and can cover the region; screenshot before and after, not only with the menu open.
- The level menu shows no visible mark on the current level for mouse users; only `aria-checked` says which one it is. Assert on the role state, not on looks.
- Storage is per origin: port 5200 and 5201 are separate maps.
