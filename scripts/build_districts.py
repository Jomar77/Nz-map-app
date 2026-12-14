"""Turn Stats NZ territorial authority boundaries into src/districts.json.

Usage: python3 scripts/build_districts.py statsnz-territorial-authority-2026-clipped-SHP.zip

Input: the Shapefile zip (or a GeoJSON) from Stats NZ Datafinder, in NZTM (EPSG:2193) or WGS84.
Output: one SVG path per district, projected and simplified to fit a 1000 x 1400 canvas.
Data: Stats NZ, CC BY 4.0. Credit it wherever the map is shown.
"""
import io, json, math, struct, sys, zipfile

W, H, PAD = 1000, 1400, 40
TOL = 0.6          # Douglas-Peucker tolerance in px
MIN_AREA = 3.0     # drop islands smaller than this many px^2
CHATHAM_BOX = (800, 1150, 960, 1260)  # inset, bottom right
# ponytail: each ring is simplified on its own, so shared borders can shift by under a px; mapshaper if that ever shows.

def proj(x, y):
    if abs(x) <= 360:                         # degrees -> rough equirectangular at NZ's latitude
        if x < 0: x += 360                    # Chathams sit past 180
        return x * math.cos(math.radians(41)), -y
    return x, -y                              # NZTM metres

def dp(pts, tol):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy) or 1e-12
    i, dmax = 0, -1.0
    for k in range(1, len(pts) - 1):
        px, py = pts[k]
        d = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / norm if (dx or dy) else math.hypot(px - x1, py - y1)
        if d > dmax: i, dmax = k, d
    if dmax <= tol: return [pts[0], pts[-1]]
    return dp(pts[: i + 1], tol)[:-1] + dp(pts[i:], tol)

def area(r):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(r, r[1:] + r[:1]))) / 2


def read_shp_zip(path):
    """Minimal Shapefile reader (polygons + DBF attributes), so the script needs nothing installed."""
    z = zipfile.ZipFile(path)
    name = lambda ext: next(n for n in z.namelist() if n.lower().endswith(ext))
    shp, dbf = z.read(name(".shp")), z.read(name(".dbf"))
    nrec, hlen, rlen = struct.unpack("<IHH", dbf[4:12])
    fields, off = [], 32
    while dbf[off] != 0x0D:
        fields.append((dbf[off:off + 11].split(b"\0")[0].decode(), dbf[off + 16]))
        off += 32
    rows = []
    for i in range(nrec):
        rec, pos = dbf[hlen + i * rlen + 1: hlen + (i + 1) * rlen], 0
        row = {}
        for fname, flen in fields:
            row[fname] = rec[pos:pos + flen].decode("utf-8", "replace").strip()
            pos += flen
        rows.append(row)
    feats, off = [], 100
    while off < len(shp):
        _, clen = struct.unpack(">II", shp[off:off + 8])
        body = shp[off + 8: off + 8 + clen * 2]
        off += 8 + clen * 2
        if struct.unpack("<i", body[:4])[0] == 0:
            feats.append(None); continue
        nparts, npts = struct.unpack("<ii", body[36:44])
        parts = list(struct.unpack(f"<{nparts}i", body[44:44 + 4 * nparts])) + [npts]
        pts = struct.unpack(f"<{2 * npts}d", body[44 + 4 * nparts: 44 + 4 * nparts + 16 * npts])
        rings = [[(pts[2 * k], pts[2 * k + 1]) for k in range(a, b)] for a, b in zip(parts, parts[1:])]
        feats.append(rings)
    return [{"properties": r, "rings": g} for r, g in zip(rows, feats) if g]

def polys(geom):
    return [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]

def code_of(props):
    # DBF cuts field names to 10 characters, so match on the value: the 3-digit TA code
    return next(str(v) for k, v in props.items() if k.upper().startswith("TA") and str(v).isdigit())

def name_of(props):
    keys = [k for k in props if "NAME" in k.upper() or (k.upper().startswith("TA") and k.upper().endswith(("_1", "_2")))]
    ascii_ = [k for k in keys if "ASCII" in k.upper() or k.upper().endswith("_2")]
    return props[(ascii_ or keys)[0]]

def main(path):
    if path.lower().endswith(".zip"):
        feats = read_shp_zip(path)
    else:
        feats = [{"properties": f["properties"], "rings": [r for p in polys(f["geometry"]) for r in p]}
                 for f in json.load(open(path))["features"] if f.get("geometry")]
    print("fields:", list(feats[0]["properties"]))
    rows = []
    for f in feats:
        code = code_of(f["properties"])
        if code == "999": continue                # "Area Outside Territorial Authority"
        rings = [[proj(x, y) for x, y, *_ in ring] for ring in f["rings"]]
        rows.append({"code": code, "name": name_of(f["properties"]), "rings": rings})

    def bbox(rs):
        xs = [x for r in rs for x, _ in r]; ys = [y for r in rs for _, y in r]
        return min(xs), min(ys), max(xs), max(ys)

    chatham = [r for r in rows if "chatham" in r["name"].lower()]
    main_rows = [r for r in rows if r not in chatham]
    x0, y0, x1, y1 = bbox([ring for r in main_rows for ring in r["rings"]])
    s = min((W - 2 * PAD) / (x1 - x0), (H - 2 * PAD) / (y1 - y0))
    fit = lambda x, y: (PAD + (x - x0) * s, PAD + (y - y0) * s)
    for r in main_rows:
        r["rings"] = [[fit(x, y) for x, y in ring] for ring in r["rings"]]
    for r in chatham:                             # same scale, moved into the inset box
        cx0, cy0, cx1, cy1 = bbox(r["rings"])
        bx0, by0, bx1, by1 = CHATHAM_BOX
        ox, oy = bx0 + (bx1 - bx0 - (cx1 - cx0) * s) / 2, by0 + (by1 - by0 - (cy1 - cy0) * s) / 2
        r["rings"] = [[(ox + (x - cx0) * s, oy + (y - cy0) * s) for x, y in ring] for ring in r["rings"]]

    out = []
    for r in sorted(rows, key=lambda r: r["code"]):
        parts = []
        for ring in r["rings"]:
            ring = dp(ring, TOL)
            if len(ring) < 4 or area(ring) < MIN_AREA: continue
            parts.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in ring[:-1]) + "Z")
        out.append({"id": r["code"], "name": r["name"], "d": "".join(parts)})
    json.dump({"width": W, "height": H, "districts": out}, open("src/districts.json", "w"), separators=(",", ":"))
    print(f"{len(out)} districts, {sum(len(d['d']) for d in out) // 1024} KB of path data")
    assert all(d["d"] for d in out), "a district lost all its shapes; lower MIN_AREA"
    assert len(out) == 67, f"expected 67 districts, got {len(out)}"
    assert len({d['id'] for d in out}) == len(out), "duplicate district codes"

if __name__ == "__main__":
    main(sys.argv[1])
