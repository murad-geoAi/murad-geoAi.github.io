"""Redraw the profile photo as dots for the hero landscape. Dev-only (Pillow, numpy).

    python3 scripts/make_dot_portrait.py

Reads  assets/img/profile.jpg and scripts/portrait-mask.png (white = person;
       redo the mask with any background-removal tool if the photo changes).
Writes assets/img/portrait.svg

The portrait uses a third of the landscape's cell size, fine enough for a face and
still on the same lattice: at the landscape's 48 rows, one portrait row is
--art-h / 144. If ROWS or
the column count (printed) changes, update .hero-portrait in style.css.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
INK, BG = "#ECEBE3", "#131512"           # == --ink, --bg in assets/css/style.css
ROWS = 198                               # person's height in dots
SHORE = 44                               # rows below the landscape's waterline
FACE = (.44, .17)                        # face centre, as a share of width and height
SIZES = [.22, .34, .46, .58, .70, .82, .94]   # dot diameters, in cells
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16


def main():
    mask = Image.open(ROOT / "scripts/portrait-mask.png").convert("L")
    photo = Image.open(ROOT / "assets/img/profile.jpg").convert("RGB")
    box = mask.point(lambda v: 255 * (v > 128)).getbbox()
    mask, photo = mask.crop(box), photo.crop(box)
    cols = round(ROWS * photo.width / photo.height)

    # Luminance, sharpened locally so eyes, glasses and beard survive the grid.
    lum = photo.convert("L").filter(ImageFilter.UnsharpMask(radius=3, percent=140, threshold=0))
    lum = np.asarray(lum.resize((cols, ROWS), Image.LANCZOS), float) / 255
    inside = np.asarray(mask.resize((cols, ROWS), Image.LANCZOS), float) / 255 > .85
    lo, hi = np.percentile(lum[inside], [3, 97])
    tone = np.clip((lum - lo) / (hi - lo), 0, 1) ** .72    # lift shadows: beard, eyes

    y, x = np.mgrid[0:ROWS, 0:cols]
    # The face is drawn in full; away from it the figure breaks up into loose
    # dots, sideways into the hills and downward into the flood.
    fx, fy = cols * FACE[0], ROWS * FACE[1]
    away = np.hypot((x - fx) / (cols * .62), np.maximum(y - fy, 0) / (ROWS * .95))
    fade = np.clip((away - .42) / .55, 0, 1) ** 1.15
    sink = np.clip((y - (ROWS - SHORE - 12)) / (SHORE + 2), 0, 1)
    gone = np.maximum(fade, sink)
    grain = .55 * BAYER[y % 4, x % 4] + .45 * np.random.default_rng(5).random(inside.shape)
    keep = inside & (grain > gone)
    tone = tone * (1 - .45 * gone)

    level = np.clip((tone * len(SIZES) + BAYER[x % 4, y % 4] - .5).astype(int), 0, len(SIZES) - 1)
    paths = []
    for i, size in enumerate(SIZES):
        d = "".join(f"M{c} {r}h0" for r, c in np.argwhere(keep & (level == i)))
        if d:
            paths.append(f'<path stroke-width="{size}" d="{d}"/>')

    # A page-coloured silhouette hides the hills behind the figure.
    solid = inside & (y < ROWS - SHORE) & (gone < .6)
    runs = []
    for r in range(ROWS):
        edge = np.flatnonzero(np.diff(np.concatenate([[0], solid[r].astype(int), [0]])))
        runs += [f"M{a - .5} {r - .5}h{b - a}v1h{a - b}z" for a, b in zip(edge[::2], edge[1::2])]

    (ROOT / "assets/img/portrait.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{cols * 3}" height="{ROWS * 3}" viewBox="-.5 -.5 {cols} {ROWS}">'
        f'<path fill="{BG}" stroke="{BG}" d="{"".join(runs)}"/>'
        f'<g fill="none" stroke="{INK}" stroke-linecap="round">{"".join(paths)}</g></svg>\n')
    print(f"{cols} x {ROWS} dots")


if __name__ == "__main__":
    main()
