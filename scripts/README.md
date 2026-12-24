# scripts

Build-time only. **The website has no runtime dependencies** — these scripts
generate files that are committed, and GitHub Pages serves the output verbatim.
You never need Python to view or deploy the site.

## make_demo_map.py

Generates `demos/spatial-cv-demo.html`, the secondary spatial-validation map linked from the
`#demo` section of `index.html`.

```sh
py -m pip install -r scripts/requirements.txt
py scripts/make_demo_map.py
```

It prints the mean AUC under each cross-validation scheme and the output file
size. The RNG seed is pinned, so reruns should reproduce the same figures — a
diff means something actually changed.

If you change the data or model, verify the AUC figures shown inside the
generated demo. The portfolio now embeds the research lab (`demos/lab/`) instead.

On first run it downloads Leaflet 1.9.4 into `assets/vendor/leaflet/` (skipped
if already present). Those files are committed so the demo makes no CDN
requests.
