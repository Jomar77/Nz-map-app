# My New Zealand Travel Level

Colour in the New Zealand regions you have lived in, stayed in, visited, stopped in or passed through, and get a travel level score. Save the map as an image to share it.

Live at <https://nz-map.jncrd.dev>.

## Run it

```bash
npm ci
npm run dev      # dev server on http://localhost:5173
npm run build    # production build in dist/
```

## Ads and Ko-fi

Nothing shows until you set these in Vercel (Project Settings > Environment Variables) and redeploy:

| Variable | What it turns on |
| --- | --- |
| `VITE_ADSENSE_CLIENT` | AdSense publisher ID, like `ca-pub-123...` |
| `VITE_ADSENSE_SLOT` | The ad unit's slot ID. Ads show only when both are set. |
| `VITE_KOFI_USERNAME` | Your Ko-fi name, for the footer's Ko-fi link |

AdSense also needs `ads.txt` at the root domain (`https://jncrd.dev/ads.txt`), and its Privacy & messaging consent message for visitors from Europe and the UK.

## District map

The map draws New Zealand's 67 districts (territorial authorities) from `src/districts.json`. To rebuild it from a newer Stats NZ release, download *Territorial Authority 2026 Clipped* from Stats NZ Datafinder (Shapefile zip, or a GeoJSON simplified in mapshaper or QGIS), then run:

```bash
npm run districts -- path/to/territorial-authority-clipped-generalised.geojson
```

## Credits and licence

This is a New Zealand adaptation of [philippines-travel-level-map](https://github.com/OSSPhilippines/philippines-travel-level-map) by Denz Del Villar and the OSSPhilippines contributors.

District boundaries: *Territorial Authority 2026 Clipped* by Stats NZ, from [Stats NZ Datafinder](https://datafinder.stats.govt.nz/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: the boundaries were reprojected to WGS84, simplified, and the Chatham Islands moved into an inset. Stats NZ does not endorse this app.

Licensed under the GNU General Public License v3.0, the same licence as the original. See [LICENSE](LICENSE).
