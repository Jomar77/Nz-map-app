# Share link

A visitor copies a link that encodes their map; whoever opens it sees that map. A recipient who already has a different map of their own gets a banner and chooses which to keep.

## Sub-features

- `share-copy` `Copy link` writes `<page>/?v=1&l=<67 digits>` to the clipboard and shows the status `Link copied. Anyone who opens it sees this map.`
- `share-fallback` when the clipboard is refused, a read-only textbox `Link to your map` shows the link with the text `Copy this link to share your map:`.
- `share-open` opening the link with no saved map adopts it, saves it, and drops `?v=&l=` from the address bar.
- `share-banner` opening it with a different saved map shows region `Shared map` and does not overwrite the saved map.
- `share-keep` `Keep my own map` restores the saved map; `share-use` `Use this map` saves the shared one.

## How to get to it (user POV)

- Click `Copy link` under the map.
- Open a link someone sent: `https://nz-map.jncrd.dev/?v=1&l=...`.

## Driving it with drive.sh

Preconditions:

- Baseline. `share-link` grants `clipboard-read`/`clipboard-write` to the origin.

- **Copy.** Mark Waikato `Visited there`, click `Copy link`. Status text matches; clipboard matches `^http://127.0.0.1:<port>/\?v=1&l=[0-5]{67}$`, saved to `link.txt`.
- **Open fresh.** Open the link in a new context. Waikato is `visited there`, score 3, no `Shared map` region, URL becomes `http://127.0.0.1:<port>/`.
- **Fallback.** New context with `navigator.clipboard.writeText` rejecting; click `Copy link`. Textbox `Link to your map` holds the link.
- **Banner.** (`shared-view`) Mark Far North `Lived there`, then open `/?v=1&l=02000...` (67 digits). `Shared map` region shows, score 2, storage still the own map.
- **Keep.** Click `Keep my own map`. Score 5, banner gone, URL query dropped.
- **Use.** Open the link again, click `Use this map`. Storage equals the link's digits, score 2.
- **Proof.** `drive.sh share-link` and `drive.sh shared-view`. Files: `link.txt`, `01-copied.png`, `02-recipient.png`, `03-fallback.png`, `01-banner.png/.aria.txt`, `02-adopted.png`, `steps.json`.

## Gotchas

- Digit order is Stats NZ code order (`src/districts.json`), not alphabetical: index 0 is Far North, 1 is Whangarei.
- A link whose digits equal the saved map shows no banner (same map). Use a different map to test `share-banner`.
- While the banner shows, nothing is saved and the query stays in the URL by design.
- A wrong version, length or digit (`?v=2`, 66 digits, a `6`) is ignored and the saved map shows; unit tests in `test/share.test.ts` cover the parser.
