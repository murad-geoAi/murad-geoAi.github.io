# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Personal academic portfolio site for Golam Murad, served at
`https://murad-geoAi.github.io`. Static HTML5, CSS3, vanilla JS — no build
step, no npm, no framework, no Jekyll (`.nojekyll` is present). What's in the
repo is exactly what GitHub Pages serves from the `main` branch root.

## Layout

- `index.html` — the entire page, all sections in order, plus two `<noscript>`
  fallback blocks (news, publications) mid-file, not at the bottom.
- `assets/cv/index.html` — a second, separate page (a styled CV landing page)
  that also links `assets/css/style.css`. A style change can affect this page
  too — check it alongside `index.html`.
- `assets/css/style.css` — all styling; CSS variables at the top.
- `assets/js/river.js` — the live river in the hero. See "The live river" below.
- `404.html` — GitHub Pages serves it for any missing address, so its links are absolute.
- `assets/js/main.js` — `NEWS` and `PUBLICATIONS` data arrays plus all
  interactions (rendering, filtering, "show more", copy-bibtex, GitHub star
  fetch, etc.).
- `assets/img/` — `share.png` (1200×630 social preview; redraw with
  `scripts/make_share_image.cjs`), `profile.jpg` (source of the hero portrait), `portrait.svg` (generated from it), `favicon.svg`, plus:
  - `assets/img/teasers/` — empty by default. Papers show a pixel icon; the owner
    removed the AI-generated teasers, so don't add such images back. A real
    figure from a paper is fine: `foo.jpg` plus `foo-480.webp` and `foo-960.webp`
    (all three needed; recipe in `README.md`).
- `assets/papers/` — PDFs linked from the Publications section.
- `assets/cv/golam-murad-cv.pdf` — linked CV (PDF; distinct from
  `assets/cv/index.html` above).
- `assets/vendor/leaflet/` — vendored Leaflet JS/CSS/marker images, so the
  demo map has no third-party runtime dependency. Not hand-edited; see
  "Regenerating the demo map" below.
- `demos/lab/` — the interactive research lab, embedded via `<iframe>`. See
  "Research lab" below.
- `demos/spatial-cv-demo.html` — generated Folium map, linked from the Demo
  section. Not hand-edited.
- `scripts/make_demo_map.py` — generates `demos/spatial-cv-demo.html`.
  Dev-only (needs `folium`, `numpy`, `scikit-learn`, minimum versions in
  `scripts/requirements.txt`; not shipped to visitors).

## Critical rule: JS-disabled parity

The site must read correctly with JavaScript disabled. News and publications
render from JS arrays in `assets/js/main.js`, and are mirrored in a
`<noscript>` block in `index.html`. **Any change to `NEWS` or `PUBLICATIONS`
must be made in both places** — the JS array (what visitors normally see) and
the matching `<noscript>` fallback (short: title/date, authors, venue, links
only). Forgetting the fallback doesn't break anything for JS users, but it
silently breaks accessibility for everyone else.

## Adding a publication

Add one object to the `PUBLICATIONS` array in `assets/js/main.js`. Entries
auto-group by `year`, newest year first; within a year, they render in array
order, so put new papers at the top of their year.

```js
{
  year: 2027,
  title: 'Title of the paper, sentence or title case as published',
  authors: ['Some Coauthor', ME, 'Another Coauthor'],   // ME renders bold
  venue: 'Journal or conference name, location',
  status: 'Under review at Journal Name',   // or 'Preprint', 'Accepted at X', or null
  topics: ['flood'],   // TOPICS keys in main.js; drive the filter and the counts in "What I work on"
  icon: 'px-pin',   // px-* symbol id from index.html's sprite; one distinct icon per paper
  links: {
    paper: 'assets/papers/my-paper-2027.pdf',
    code:  'https://github.com/murad-geoAi/my-repo',
    doi:   'https://doi.org/10.xxxxx/yyyyy'
  },
  abstract: 'Plain text. Written as one string, no HTML.',
  bibtex: `@article{key2027,
  title  = {...},
  author = {...},
  year   = {2027}
}`
}
```

- `authors` must use the `ME` constant in `assets/js/main.js` for Golam
  Murad's own name — that's what renders it bold. Never hardcode `<strong>`.
- `status`, `teaser`, `teaserAlt`, `abstract`, `bibtex`, and each key under
  `links` may be omitted or `null` — the corresponding button/element is
  simply not rendered (e.g. no `abstract` → no Abstract button).
- `links` render in a fixed order: `paper, code, doi, arxiv, slides, poster,
  video, data`. A new link kind must be added to the `LINK_LABELS` object in
  `assets/js/main.js`.
- PDFs go in `assets/papers/`, lowercase hyphenated filenames. Teasers go in
  `assets/img/teasers/`, ~1200px wide, **16:9** (see the three-file WebP
  convention above).

- **Icons** are 16-column text drawings in `ICONS` in `scripts/make_dot_art.py`.
  Add one there, run the script, and paste the printed `<symbol>` lines over the
  ones in `index.html`.

## Adding a news item

Add one object to the top of the `NEWS` array in `assets/js/main.js` — array
order is display order, newest first.

```js
{ date: 'Mar 2027', html: 'Short, one sentence. <a href="https://example.org" rel="noopener">Links allowed</a>.' }
```

`NEWS_VISIBLE` (just below the array) controls how many entries show before
the "Show more" toggle.

## Enabling Teaching / Talks & Service sections

Both exist as commented-out blocks near the bottom of `index.html`. Uncomment
the desired one, fill it in, and add a matching link to the `<nav>` list at
the top of the file.

## The live river

`assets/js/river.js` sets the hero's water to the current Mississippi stage at Baton
Rouge (USGS 07374000, fetched in the browser, no key) and lets visitors raise it. It
reads the town from the `id`s in `land.svg`, so rerun `scripts/make_dot_art.py` rather
than editing that file, and keep `ground()` there in step with `STREET` and `KNOLL`.
At 35 ft (NOAA flood stage) the street floods while the hospital stays dry; 47.28 ft
is the 1927 record. The panel must never show a visitor's level as if it were the
reading. If the gauge fails it says so; without JS the static SVG layers show.

## The lead finding

The 434 dots in `#interests` are about 10,000 residents each (651,000 is 15.0% of those
assessed, per the Louisiana preprint's abstract). The counts sit in `data-people` in
`index.html`, with a static SVG for no-JS visitors. Update both if the paper changes.

## Design system

Dark theme, "river at night": silt-black page, warm paper-coloured ink, and one
accent, floodwater blue (plus soft orange, see `--icon`). **Dark-only**, at the site owner's request (Dec 2026);
it replaced the earlier cream/clay light theme described in `REDESIGN-PLAN.md`.
The *ideas* came from claude.dev's blog (dark mode, dot-matrix art, mono + sans
pairing, hairlines, square corners). The owner explicitly does not want a copy
of it, so don't pull the site closer to that page or reuse its fonts, mascot,
clay colour, bracketed nav or tree list.

Signature pieces, all from the owner's field. Keep everything else quiet:

- **Hero landscape**: hill tracts running down to a flooded town with a
  hospital on a knoll. Two dot-matrix SVG layers (`assets/img/land.svg`, `water.svg`)
  generated by `scripts/make_dot_art.py`; `river.js` redraws them on canvas, and
  without it CSS drifts the water one cell at a time. Not hand-edited.
- **Hero portrait**: `assets/img/portrait.svg`, the owner's photo redrawn as dots
  on the landscape's lattice by `scripts/make_dot_portrait.py` (needs Pillow and
  numpy), dissolving into the hills and the water. The owner asked for it to read
  as part of the background, so don't put it back in a box. Keep it in ink only:
  a yellow shirt was tried and rejected.
- **Staff-gauge nav**: from 64em the section nav is a river staff gauge whose
  water level (`--read`, set by `wireGauge()` in `main.js`) follows reading
  progress. Below 64em it is a sticky horizontal strip.

All colors are CSS custom properties on `:root` in `assets/css/style.css`, with
their contrast noted at the top of that file. No hardcoded hex elsewhere in the
stylesheet except the print block, which overrides the tokens with black on
white, and the nav's `mask-image` stops.

- `--bg` `#131512`, `--surface` `#1A1D19` (tiles, panels).
- `--border` `#2C302A`: decorative hairlines only (under 3:1).
  `--border-firm` `#757A6E`: edges of UI components.
- `--ink` `#ECEBE3` headings/links, `--ink-soft` `#C5C6BC` body,
  `--ink-muted` `#A3A69A` dates and captions.
- `--accent` / `--focus` `#8CC7D9`: the only accent, safe for text. It means
  water, "you are here", hover/focus, or a paper's status.
- `--icon` `#E58B62`: soft orange, for the paper icons and whatever still works in the
  lab and the hero town (lit windows, hospital, ambulance). The owner chose orange over blue and yellow. Don't add a third hue.
- `--sans` Schibsted Grotesk and `--mono` JetBrains Mono, both OFL, self-hosted
  in `assets/fonts/` (Latin subset). Still **nothing from Google Fonts or any
  CDN**. Mono is for dates, repo names and code only.
- Square corners everywhere; `--measure` (`42rem`) caps prose, `--page` the layout.

These places can't read the tokens and hardcode the palette, so change them
together: `demos/lab/lab.css`, `scripts/make_dot_art.py`,
`scripts/make_dot_portrait.py`, `assets/img/favicon.svg` (generated), and the `theme-color` meta tags.

Keep text contrast at WCAG AA (4.5:1) or better, non-text UI boundaries at
3:1 or better; compute it whenever a token changes. The site respects
`prefers-reduced-motion`; any animation must be disabled under it.

## Research lab

`demos/lab/` is the lab embedded in the `#demo` section: three tabs (flooded roads,
spatial validation, uncertainty). `model.js` holds the models with no DOM code,
`lab.js` draws them, and `lab.css` repeats the site's tokens. All data are invented;
closure depth, facility depths and drive-time targets come from the Louisiana
preprint, so keep them in step with the paper. After changing `model.js` run
`node scripts/test-lab.cjs`. `demos/hospital-access.html` only redirects old links.

## Skills

`#skills` is a compact word list, one row per area. The owner rejected a longer
version with sentences and icons. The unrelated engineering packages (PLAXIS,
Abaqus, ETABS, AutoCAD) were taken out at their request.

## Regenerating the demo map

`demos/spatial-cv-demo.html` is a static Folium map, linked from the Demo
section of `index.html`. It's generated, not hand-written; see
also `scripts/README.md` for the short version of this workflow. To
regenerate it after changing the fold logic, colors, or panel styling, edit
`scripts/make_demo_map.py` and run:

```bash
python3 -m pip install -r scripts/requirements.txt   # one-time, dev-only
python3 scripts/make_demo_map.py                      # Windows: py scripts/make_demo_map.py
```

The seed is pinned, but Folium still assigns each map/feature-group a random
hash id on every run, so a rerun's diff always shows id-only churn even when
nothing meaningful changed — judge a regeneration by the printed AUC values,
not by the diff. If the demo's underlying data or model changes, the two AUC
figures it prints must also be updated by hand in the `#demo` section of
`index.html`, or the prose and the map will disagree (this has happened
before — see git history).

This also vendors Leaflet into `assets/vendor/leaflet/` on first run (skipped
if already present) so the demo has no third-party runtime dependency —
regenerating never adds a CDN call. The basemap is Esri's free World Light
Gray Canvas (no API key); CARTO's free keyless Positron tier was retired and
now serves a watermarked tile, so don't switch back to it without verifying
by loading an actual tile first.

The generated map is a standalone light page (its basemap is light), opened in
its own tab from the Demo section. `make_demo_map.py` hardcodes its own palette,
which deliberately does not follow the site's dark tokens.

## Preview locally

```bash
python3 -m http.server 8000      # Windows: py -m http.server 8000
```

Then open `http://localhost:8000`. Use a server, not `file://` — over
`file://` the GitHub star count widget fails (CORS) and clipboard behavior
differs.

After an edit, check: the page at 375px/768px/1280px width; the same page
with JavaScript disabled (publications and news must still list); and tab
order (every link/button should show a focus ring). There is no test suite,
linter, or CI — verification is manual.

## Deploy

Push to `main` — GitHub Pages (`murad-geoAi/murad-geoAi.github.io`) serves
straight from the branch root and usually reflects changes within a minute or
two. `.nojekyll` must stay present, or GitHub Pages runs files through Jekyll
and ignores underscore-prefixed directories. **Don't commit or push unless
asked.**

Pages lets browsers cache files for about ten minutes, so a new page can load
with an old stylesheet and break the layout (it has happened). Whenever a CSS,
JS, portrait or `land.svg` file changes, bump its `?v=YYYYMMDD` in `index.html`,
`404.html`, `assets/cv/index.html`, `demos/lab/index.html`, and for `land.svg` in
`style.css` and `river.js`.

## Open items

See `TODO.md` for unverified facts, missing content (some
abstracts/PDFs/DOIs), and status labels pending confirmation from the site
owner — several facts currently on the site (e.g. PhD start date, position
title) came from the prompt rather than a source file and are flagged there
for double-checking. See `README.md` for the full publication/news-item
recipes.

`REDESIGN-PLAN.md` is the **completed** spec of the earlier light design, kept
for history. Its palette, "no dark mode" and "no new fonts" decisions were
superseded by the dark redesign above; "no frameworks" and the one-accent rule
still hold.
