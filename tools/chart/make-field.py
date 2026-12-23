"""Step 2 of 2: turns the drawn name into the height field the chart is contoured from.

Heights are distances from the coastline (land positive, sea negative) plus a little noise.
Run from the repo root after render-name.mjs: python tools/chart/make-field.py
Needs numpy, pillow and scipy.

Each .field file is gzip of int16 heights at half resolution, scaled by 200 and stored as
differences along each row. chart.js undoes this.
"""

import gzip
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

BUILD = Path("tools/chart/build")
letters = json.loads((BUILD / "letters.json").read_text())
layouts = {}

for name in ("wide", "tall"):
    land = np.array(Image.open(BUILD / f"{name}.png").convert("L")) < 128
    h, w = land.shape
    rng = np.random.default_rng(7)

    def noise(size):
        n = gaussian_filter(rng.standard_normal((h, w)), size)
        return n / n.std()

    coast = distance_transform_edt(land) - distance_transform_edt(~land)
    out, inland = np.clip(-coast / 60, 0, 1), np.clip(coast / 12, 0, 1)
    field = gaussian_filter(coast, 1.6) + noise(6) * 0.8
    field += noise(26) * out * 9 + noise(11) * out * 1.6 + noise(10) * 1.1 * inland
    field = np.clip(gaussian_filter(field, 0.8), -109, 20)

    half = field.reshape(h // 2, 2, w // 2, 2).mean((1, 3))
    q = np.round(half * 200).astype(np.int16)
    delta = np.diff(q, axis=1, prepend=np.int16(0)).astype("<i2")
    Path(f"public/chart/{name}.field").write_bytes(gzip.compress(delta.tobytes(), 9, mtime=0))

    # For each letter: the highest and lowest points that a marker can stand on.
    sites = []
    for letter in letters[name]:
        x0, x1 = int(letter["left"]), int(letter["right"])
        strip = coast[:, x0:x1]
        ys, xs = np.where(strip > min(11.5, strip.max() - 1.5))
        top, bottom = ys.argmin(), ys.argmax()
        sites.append(
            {
                "letter": letter["ch"],
                "top": [int(xs[top] + x0), int(ys[top])],
                "bottom": [int(xs[bottom] + x0), int(ys[bottom])],
            }
        )
    layouts[name] = {"w": w, "h": h, "sites": sites}

Path("src/data/chart.json").write_text(json.dumps(layouts, indent=2) + "\n")
