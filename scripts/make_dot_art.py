"""Generate the site's dot-matrix artwork and pixel icons. Dev-only, stdlib only.

    python3 scripts/make_dot_art.py

Writes assets/img/land.svg   hero: hill tracts running down to a flooded town
       assets/img/favicon.svg
       assets/img/water.svg  hero: the floodwater, a separate layer so CSS can drift it
and prints the pixel-icon <symbol>s used by the sprite in index.html.
Output is deterministic; rerunning without edits produces no diff.
"""
import math
import random
from pathlib import Path

IMG = Path(__file__).resolve().parent.parent / "assets" / "img"
INK = "#ECEBE3"          # == --ink in assets/css/style.css
WATER_INK = "#8CC7D9"    # == --accent
LAMP = "#E58B62"         # == --icon: whatever still works
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def dots(points, width, attrs=""):
    """Zero-length round-capped strokes: the most compact way to write dots."""
    d = "".join(f"M{x} {y}h0" for x, y in sorted(points))
    return f'<path {attrs + " " if attrs else ""}stroke-width="{width}" d="{d}"/>'


def svg(w, h, scale, body, color):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w * scale}" height="{h * scale}" '
            f'viewBox="-.5 -.5 {w} {h}"><g fill="none" stroke="{color}" stroke-linecap="round">'
            f"{body}</g></svg>\n")


# 200 columns x 8px = 1600px, periodic so it can repeat-x on wide screens. The
# water repeats every 100 columns; the hero's drift distance in style.css
# (--art-h * 100 / H) depends on that and on H.
W, H, WATER = 200, 48, 33

TOWN = {                       # column -> (bottom row, art); '#' heavy, 'o' lit window, '+' empty
    104: (33, ["..##..", ".#++#.", "#++++#", "#+oo+#", "#+oo+#"]),
    112: (33, ["...##...", "..#++#..", ".#++++#.", "#++++++#", "#+oo+++#", "#+oo+++#", "#++++++#"]),
    131: (27, ["############", "#++++++++++#", "#++++oo++++#", "#++++oo++++#", "#++oooooo++#",
               "#++oooooo++#", "#++++oo++++#", "#++++oo++++#", "#++++++++++#", "#+##++++##+#",
               "#+##++++##+#", "#++++++++++#"]),
}


def ground(x):
    """The road's row: along the low street, then up a knoll to the hospital.
    assets/js/river.js floods the street (row 34) at flood stage; the knoll
    (row 28) stays dry even at the 1927 record."""
    if 129 <= x <= 144:
        return 28
    if 120 <= x < 129:
        return 34 - round(6 * (x - 120) / 9)
    if 144 < x <= 153:
        return 28 + round(6 * (x - 144) / 9)
    return 34


def land():
    light, heavy, lamps, taken = set(), set(), set(), set()
    tau = 2 * math.pi

    def bump(x, c, w):
        d = min(abs(x - c), W - abs(x - c))
        return max(0.0, 1 - d / w)

    front = lambda x: 20 * bump(x, 34, 26) + 13 * bump(x, 66, 20) + 9 * bump(x, 4, 18) + math.sin(tau * x / 25)
    back = lambda x: 25 * bump(x, 52, 30) + 17 * bump(x, 14, 26) + 10 * bump(x, 84, 18) + 8 * bump(x, 186, 24) \
        + 1.3 * math.sin(tau * x / 20)

    for col, (bottom, art) in TOWN.items():
        for r, row in enumerate(art):
            for c, ch in enumerate(row):
                p = (col + c, bottom - len(art) + 1 + r)
                if ch == ".":
                    continue
                taken.add(p)
                if ch == "#":
                    heavy.add(p)
                elif ch == "o":
                    lamps.add(p)

    road = {(x, ground(x)) for x in range(102, 131)}
    for x in range(120, 154):                 # the knoll, thinning downward
        for y in range(ground(x), 34):
            if (x, y) in road:
                continue
            taken.add((x, y))
            if (BAYER[y % 4][x % 4] + .5) / 16 < .62 - .09 * (y - ground(x)):
                light.add((x, y))

    for ridge, gain in ((front, 1.0), (back, .62)):
        for x in range(W):
            top = WATER - ridge(x)
            slope = ridge((x + 1) % W) - ridge((x - 1) % W)
            for y in range(math.ceil(top), WATER):
                if (x, y) in taken or ridge(x) < 1.5:
                    continue
                taken.add((x, y))
                depth = y - top
                tone = max(0, 1 - depth / 11) * (.95 if slope < 0 else .5) * gain
                level = (BAYER[y % 4][x % 4] + .5) / 16
                if depth < 1:
                    (heavy if slope < 0 else light).add((x, y))
                elif tone > level + .32:
                    heavy.add((x, y))
                elif tone > level:
                    light.add((x, y))

    rng = random.Random(3)
    for _ in range(26):
        p = (rng.randrange(W), rng.randrange(0, 14))
        if p not in taken:
            light.add(p)
    # assets/js/river.js reads these layers by id to light the town and flood it
    return svg(W, H, 8, dots(light - heavy - road, .28, 'id="light"') + dots(heavy, .56, 'id="heavy"')
               + dots(road, .34, 'id="road"') + dots(lamps, .56, f'id="lamps" stroke="{LAMP}"'), INK)


def water():
    """Broken swell, densest at the waterline and thinning with depth."""
    light, heavy, tau = set(), set(), 2 * math.pi
    for y in range(WATER + 1, H):
        depth = (y - WATER - 1) / (H - WATER - 1)
        for x in range(W):
            wave = math.sin(tau * (x / 20 + y * .23)) + .6 * math.sin(tau * (x / 50 - y * .31))
            if wave > .1 + .9 * depth and (x + y) % 2 == 0:
                (heavy if wave > .95 + .5 * depth else light).add((x, y))
    return svg(W, H, 8, dots(light, .3) + dots(heavy, .56), WATER_INK)


MARK = """
......##........
.....####.......
....##.###..#...
...##...##.###..
..##.....###.##.
.##.......#...##
................
.##..##..##..##.
#..##..##..##..#"""

ICONS = {
    "px-access": """
................
...##########...
...#........#...
...#...##...#...
...#...##...#...
...#.######.#...
...#.######.#...
...#...##...#...
...#...##...#...
...#........#...
................
.##..##..##..##.
#..##..##..##..#
................""",
    "px-cube": """
.......##.......
.....##..##.....
...##......##...
.##..........##.
.#.##......##.#.
.#...##..##...#.
.#.....##.....#.
.#..#...#...#.#.
.#......#.....#.
.#...#..#..#..#.
.##.....#....##.
...##...#..##...
.....##.#.#.....
.......##.......""",
    "px-flood": """
.......##.......
......####......
.....##..##.....
....##....##....
....#......#....
...##......##...
...##.##...##...
....##.##.##....
.....######.....
................
.##..##..##..##.
#..##..##..##..#
.##..##..##..##.
#..##..##..##..#""",
    "px-sparse": """
................
..##........##..
..##........##..
......##........
.....####.......
....##..##...##.
...##....##..##.
..##......##....
.##..##....##...
##...##.....##..
#........##..##.
#........##...##
#..............#
################""",
    "px-curve": """
.......##.......
......####......
......#..#......
.....##..##.....
.....#....#.....
.....#.##.#.....
....##.##.##....
....#..##..#....
...##..##..##...
...#...##...#...
.###...##...###.
##.....##.....##
................
################""",
    "px-soil": """
......####......
......####......
....########....
.....######.....
.......##.......
................
################
#...#....#....##
##....#....#...#
################
#..............#
#.###..##..###.#
#..............#
################""",
    "px-leaf": """
................
..####..........
..######...####.
..#######.#####.
...######.#####.
....####.#####..
......##.###....
.......###......
.......##.......
.......##.......
.......##.......
.....######.....
...##########...
................""",
    "px-pin": """
.....######.....
....########....
....###..###....
....##....##....
....###..###....
....########....
.....######.....
......####......
.......##.......
..###..##..###..
.##..........##.
##...######...##
.##..........##.
..############..""",
    "px-slide": """
.##.............
.###............
.####..##.......
.#..##.##.......
.#...##...##....
.#....##..##....
.#.....##.......
.#......##...##.
.#.......##..##.
.#........###...
.#.........###..
.#..........###.
.###############
................""",
}


def pixel_path(art):
    rows, out = art.strip().splitlines(), []
    for y, row in enumerate(rows):
        x = 0
        while x < len(row):
            run = len(row[x:]) - len(row[x:].lstrip("#"))
            if run:
                out.append(f"M{x} {y}h{run}v1h-{run}z")
            x += run or 1
    return len(rows[0]), len(rows), "".join(out)


if __name__ == "__main__":
    (IMG / "land.svg").write_text(land())
    (IMG / "water.svg").write_text(water())
    _, _, mark = pixel_path(MARK)
    (IMG / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">'
        f'<rect width="20" height="20" fill="#131512"/><path transform="translate(2 5)" fill="{WATER_INK}" d="{mark}"/></svg>\n')
    for name, art in ICONS.items():
        w, h, d = pixel_path(art)
        print(f'    <symbol id="{name}" viewBox="0 0 {w} {h}"><path d="{d}"/></symbol>')
