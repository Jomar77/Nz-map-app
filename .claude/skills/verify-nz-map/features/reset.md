# Reset map

A visitor clears the whole map after confirming; cancelling keeps it.

## Sub-features

- `reset-cancel` dismissing `Clear your whole map? This can't be undone.` changes nothing.
- `reset-accept` accepting sets every region to `Never been there`, score 0, and saves the empty map.

## How to get to it (user POV)

- Click `Reset map` under the map.

## Driving it with drive.sh

Preconditions:

- Baseline.

- **Mark.** Mark Waikato `Visited there`.
- **Cancel.** Click `Reset map`, dismiss the dialog. Score stays `New Zealand Level 3`.
- **Accept.** Click `Reset map`, accept. Score `New Zealand Level 0`; storage is 67 zeros.
- **Reload.** Still level 0.
- **Proof.** `drive.sh reset`. Files: `01-reset.png`, `steps.json` (with the dialog text).

## Gotchas

- `window.confirm` blocks the page; register the dialog handler before the click or the click hangs.
- Reset while the shared banner shows clears the shared view on screen, not the saved map, until a choice is made.
