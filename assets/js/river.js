/* =========================================================================
   The hero's river.

   The water in the hero landscape stands at the real level of the Mississippi
   at Baton Rouge (USGS gauge 07374000, live), and visitors can raise it. At
   flood stage the street goes under while the hospital, on its knoll, stays
   dry: nobody can reach it. That is the finding of the Louisiana preprint.

   The town is drawn, not surveyed. Only the reading, the flood stage and the
   1927 record are real. Without JavaScript, or if anything here fails, the
   static land.svg / water.svg layers in style.css are shown instead.
   ========================================================================= */

(function () {
  'use strict';

  const GAUGE_URL = 'https://waterservices.usgs.gov/nwis/iv/?format=json&sites=07374000&parameterCd=00065';
  const FLOOD_STAGE = 35;       // ft, NOAA minor flood category for BTRL1
  const RECORD = 47.28;         // ft, 15 May 1927
  const FALLBACK = 18;          // starting level when the gauge cannot be read

  // The landscape's lattice; see scripts/make_dot_art.py.
  const ROWS = 48, COLS = 200, STREET = 34, KNOLL = 28;
  const FRAME_MS = 110;         // stepped, like the dots themselves
  const TAU = Math.PI * 2;

  const hero = document.querySelector('.hero');
  const art = hero && hero.querySelector('.hero-art');
  const panel = document.getElementById('river');
  if (!art || !panel || !window.fetch || !window.DOMParser) return;

  const slider = document.getElementById('river-stage');
  const out = document.getElementById('river-value');
  const source = document.getElementById('river-source');
  const story = document.getElementById('river-story');
  const reset = document.getElementById('river-reset');
  const portrait = art.querySelector('.hero-portrait');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  const css = getComputedStyle(document.documentElement);
  const token = (name) => css.getPropertyValue(name).trim();
  const INK = token('--ink'), WATER = token('--accent'), LAMP = token('--icon');

  let live = null;              // latest gauge reading, ft
  let target = FALLBACK;        // where the river is heading
  let stage = 0;                // where it is now
  let touched = false;          // the visitor has moved the slider
  let place = 'Reading the Mississippi gauge at Baton Rouge';
  let tick = 0, land = null, size = null, ripples = [];

  /** Gauge height in feet to a (fractional) lattice row for the waterline. */
  function waterRow(ft) {
    return ft <= FLOOD_STAGE
      ? 40 - (40 - STREET) * ft / FLOOD_STAGE
      : STREET - (STREET - KNOLL - .8) * (ft - FLOOD_STAGE) / (RECORD - FLOOD_STAGE);
  }

  /* ------------------------------ drawing ------------------------------ */

  function layer(name) {
    const c = document.createElement('canvas');
    c.className = 'river-' + name;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  const back = layer('land'), front = layer('water');

  function measure() {
    const box = art.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [back, front].forEach(function (c) {
      c.width = Math.round(box.width * dpr);
      c.height = Math.round(box.height * dpr);
    });
    // Same anchoring as .hero-art::before: the hospital stands beside the portrait.
    const cell = box.height / ROWS;
    const wrap = portrait.parentElement;
    const inset = parseFloat(getComputedStyle(wrap).paddingRight);
    const right = wrap.getBoundingClientRect().right - box.left - inset + box.height * .19;
    size = { cell: cell, dpr: dpr, x0: right - COLS * cell, cols: Math.ceil(box.width / cell), top: box.top + window.scrollY, left: box.left };
  }

  function dot(ctx, x, y, d) {
    const r = d * size.cell / 2;
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
  }

  const swell = (x) => .55 * Math.sin(TAU * (x / 23 + tick * .021)) + .35 * Math.sin(TAU * (x / 9 - tick * .034));

  function paintLand(row) {
    const ctx = back.getContext('2d');
    const cell = size.cell, at = (n) => (n + .5) * cell;
    ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    ctx.clearRect(0, 0, back.width, back.height);

    function stamp(points, width, color, alpha) {
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      // the landscape repeats sideways on wide screens
      for (let shift = size.x0; shift > -COLS * cell; shift -= COLS * cell) {
        points.forEach(function (p) {
          const x = shift + at(p[0]);
          if (x > -cell && x < size.cols * cell && p[1] < row + swell(p[0])) dot(ctx, x, at(p[1]), width);
        });
      }
      ctx.fill();
    }

    stamp(land.light, .28, INK, .62);
    stamp(land.heavy, .56, INK, .62);
    stamp(land.road, .36, INK, .9);
    stamp(land.bank, .24, INK, .4);
    // A lamp goes out before the water reaches it; the hospital's never does.
    stamp(land.lamps.filter(function (p) { return p[1] < KNOLL || row > STREET; }), .62, LAMP, 1);

    // The ambulance: down the street and up the knoll, or stopped at the water.
    const n = land.road.length;
    if (row > STREET) {
      const lap = tick % (n + 26);
      const spot = land.road[still.matches ? Math.round(n / 3) : Math.min(n - 1, lap)];
      ctx.fillStyle = LAMP;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      for (let shift = size.x0; shift > -COLS * cell; shift -= COLS * cell) dot(ctx, shift + at(spot[0]), at(spot[1]) - cell * .5, .95);
      ctx.fill();
    }
  }

  function paintWater(row) {
    const ctx = front.getContext('2d');
    const cell = size.cell, small = [], big = [];
    ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    ctx.clearRect(0, 0, front.width, front.height);

    const shift = ((size.x0 / cell) % 1 + 1) % 1 - 1;      // stay on the land's lattice
    for (let i = 0; i <= size.cols + 1; i++) {
      const surface = row + swell(i);
      for (let y = Math.max(0, Math.ceil(surface)); y < ROWS; y++) {
        const depth = (y - surface) / 14;
        const wave = Math.sin(TAU * (i / 20 + y * .23 + tick * .012)) + .6 * Math.sin(TAU * (i / 50 - y * .31 - tick * .017));
        let lift = wave - .1 - .9 * Math.min(1, depth);
        ripples.forEach(function (r) {
          const d = Math.hypot(i - r.x, (y - r.y) * 1.8) - r.age * .9;
          if (d > -1 && d < 1) lift += 1.6 * (1 - r.age / 16);
        });
        const edge = y - surface < 1;
        if (!edge && (lift <= 0 || (i + y) % 2)) continue;
        (lift > .85 ? big : small).push([(i + shift + .5) * cell, (y + .5) * cell]);
      }
    }
    ctx.fillStyle = WATER;
    ctx.beginPath();
    small.forEach(function (p) { dot(ctx, p[0], p[1], .3); });
    big.forEach(function (p) { dot(ctx, p[0], p[1], .56); });
    ctx.fill();
  }

  function paint() {
    if (!land || !size) return;
    const row = waterRow(stage);
    paintLand(row);
    paintWater(row);
    // The portrait wades: below the waterline it fades. It is 66 rows tall, 18 above the art.
    art.style.setProperty('--waterline', (row < STREET ? (row + 18.5) / 66 * 100 : 100).toFixed(1) + '%');
  }

  /* ------------------------------ the loop ------------------------------ */

  let timer = 0, onScreen = true;

  function step() {
    tick++;
    const gap = target - stage;
    stage = Math.abs(gap) < .05 ? target : stage + gap * .2;
    ripples = ripples.filter(function (r) { return ++r.age < 16; });
    paint();
  }
  function run() {
    clearInterval(timer);
    timer = 0;
    if (still.matches) { stage = target; ripples = []; paint(); return; }
    if (onScreen && !document.hidden) timer = setInterval(step, FRAME_MS);
  }

  /* ------------------------------ the panel ------------------------------ */

  const feet = (n) => n.toFixed(1) + ' ft';

  function tell(ft) {
    if (ft >= RECORD - 1) return 'The record, set in 1927. Only the hospital is above water, and there is no way in.';
    if (ft >= FLOOD_STAGE) return 'Flood stage. The hospital is dry, but the road to it is gone. That gap is what I study.';
    if (ft >= FLOOD_STAGE - 5) return 'High water, a few feet from the street. The road is still open.';
    return 'The road is open and the ambulance gets through. Raise the river to 35 ft.';
  }

  function show(ft) {
    out.textContent = feet(ft);
    slider.value = ft;
    slider.setAttribute('aria-valuetext', feet(ft) + (ft >= FLOOD_STAGE ? ', above flood stage' : ''));
    slider.style.setProperty('--fill', (ft / slider.max * 100).toFixed(1) + '%');
    const line = tell(ft);
    if (story.textContent !== line) story.textContent = line;   // a live region: only speak on change
    // Never let an invented level pass for the reading.
    const isLive = live !== null && Math.abs(ft - live) < .06;
    source.textContent = live === null || isLive ? place : 'Your level. The real river is at ' + feet(live) + '.';
    reset.hidden = live === null || isLive;
  }

  function setTarget(ft) {
    target = ft;
    show(ft);
    if (still.matches) run();
  }

  slider.addEventListener('input', function () { touched = true; setTarget(Number(slider.value)); });
  reset.addEventListener('click', function () { setTarget(live); slider.focus(); });

  hero.addEventListener('pointermove', function (ev) {
    if (!size || still.matches) return;
    const x = (ev.clientX - size.left) / size.cell;
    const y = (ev.pageY - size.top) / size.cell;
    const last = ripples[ripples.length - 1];
    if (y < waterRow(stage) || y > ROWS || (last && last.age < 2) || ripples.length > 7) return;
    ripples.push({ x: x, y: y, age: 0 });
  }, { passive: true });

  function readGauge() {
    return fetch(GAUGE_URL)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (data) {
        const last = data.value.timeSeries[0].values[0].value.slice(-1)[0];
        const ft = Number(last.value), when = new Date(last.dateTime);
        // The gauge reports -999999 when it is down; ignore stale readings too.
        if (!(ft > -5 && ft < 60) || Date.now() - when > 2 * 864e5) throw new Error('no usable reading');
        live = Math.max(0, Math.min(ft, Number(slider.max)));
        place = 'Mississippi River at Baton Rouge, ' + when.toLocaleString('en-US',
          { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago', timeZoneName: 'short' });
        if (touched) show(target); else setTarget(live);
      })
      // Offline or down: the river still works, it just is not today's.
      .catch(function () {
        place = 'The live gauge is not answering, so this is not today\u2019s level.';
        show(target);
      });
  }

  /* ------------------------------- start ------------------------------- */

  function parse(svg) {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const points = function (id) {
      return Array.from(doc.getElementById(id).getAttribute('d').matchAll(/M(\d+) (\d+)/g),
        function (m) { return [Number(m[1]), Number(m[2])]; });
    };
    const bank = [];            // bare ground between the street and low water
    for (let x = 0; x < COLS; x++) {
      for (let y = STREET + 1; y < 42; y++) if ((x * 7 + y * 3) % 5 === 0 && (x + y) % 2) bank.push([x, y]);
    }
    return { light: points('light'), heavy: points('heavy'), road: points('road'), lamps: points('lamps'), bank: bank };
  }

  fetch('assets/img/land.svg?v=20261228')
    .then(function (r) { return r.ok ? r.text() : Promise.reject(r.status); })
    .then(function (svg) {
      land = parse(svg);
      art.insertBefore(back, art.firstChild);
      art.appendChild(front);
      measure();
      hero.classList.add('is-live');
      panel.hidden = false;
      setTarget(target);
      run();
      new ResizeObserver(function () { measure(); paint(); }).observe(art);
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        run();
      }).observe(art);
      document.addEventListener('visibilitychange', run);
      still.addEventListener('change', run);
      return readGauge();
    })
    .catch(function () { hero.classList.remove('is-live'); panel.hidden = true; });
})();
