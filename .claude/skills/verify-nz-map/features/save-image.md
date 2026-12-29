# Save image

A visitor downloads their coloured map, with the score heading and legend, as `NZMap.jpg`.

## Sub-features

- `image-download` `Save Image` downloads `NZMap.jpg`.
- `image-content` the JPEG shows the map with the current colours and `New Zealand Level <n>`.

## How to get to it (user POV)

- Click `Save Image` under the map.

## Driving it with drive.sh

Preconditions:

- Baseline; the context accepts downloads.

- **Mark.** Mark Waikato `Visited there`.
- **Download.** Click `Save Image` and wait for the download event. Suggested name is `NZMap.jpg`.
- **File.** Saved file starts with `FF D8` and is over 10 KB.
- **Proof.** `drive.sh save-image`. Open `NZMap.jpg` and look: Waikato yellow, heading `New Zealand Level 3`, footer `nz-map.jncrd.dev`.

## Gotchas

- `html-to-image` renders in the page; a failure only logs to the console (no message to the user), so a missing download is the signal. Capture the console if it fails.
- The automated check only proves a JPEG came out; look at the picture to prove its content.
