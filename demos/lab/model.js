/* The three models behind the research lab. No DOM code here, so Node can test it
   (scripts/test-lab.cjs). Every place, person and measurement is invented; the rules
   come from the papers named in index.html. */
(function (root) {
  'use strict';

  /* Seeded random numbers, so the same seed always gives the same landscape. */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
    return next;
  }

  /* A smooth random field with unit variance: nearby places get similar values. */
  function field(random, range, terms) {
    const waves = Array.from({ length: terms || 60 }, () =>
      [random.normal() / range, random.normal() / range, random() * 2 * Math.PI]);
    const scale = Math.sqrt(2 / waves.length);
    return (x, y) => {
      let sum = 0;
      for (const [a, b, c] of waves) sum += Math.cos(a * x + b * y + c);
      return sum * scale;
    };
  }

  /* ======================= 1. Flood and access ======================= */

  const access = (function () {
    const COLS = 104, ROWS = 58, CELL = 10;                // map cells; 1 cell = 400 m
    const KM = .04;                                        // km per map unit
    const CLOSE = .3;                                      // m of water that closes a road
    const LIMIT = 180;                                     // min; route search stops at 3 h
    const random = rng(43);
    const hills = field(rng(29), 150, 50);

    const river = x => 318 + 70 * Math.sin(x / 165 + .5) + 26 * Math.sin(x / 62);
    const creek = y => 706 + 46 * Math.sin(y / 74);        // joins the river from the north
    const channelDistance = (x, y) => Math.min(
      Math.abs(y - river(x)) * .86, y < river(x) ? Math.abs(x - creek(y)) + 5 : 1e9);
    // Ground height in metres above the river's normal level.
    const ground = (x, y) => {
      const d = channelDistance(x, y);
      if (d < 11) return -1.5;
      return Math.max(.25, .25 + (d - 11) / 34 + (.55 + d / 420) * hills(x, y));
    };

    const height = new Float64Array(COLS * ROWS);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++)
      height[r * COLS + c] = ground((c + .5) * CELL, (r + .5) * CELL);

    // Water has to reach a place before it floods it. wet[i] is the river level at which
    // cell i first connects to the river (lowest possible "highest point" on the way).
    const wet = new Float64Array(COLS * ROWS).fill(Infinity);
    (function () {
      const buckets = Array.from({ length: 1600 }, () => []);
      const key = v => Math.max(0, Math.min(1599, Math.round((v + 2) * 100)));
      height.forEach((h, i) => { if (h < 0) { wet[i] = h; buckets[key(h)].push(i); } });
      for (let b = 0; b < buckets.length; b++) for (let q = 0; q < buckets[b].length; q++) {
        const i = buckets[b][q], c = i % COLS, r = (i - c) / COLS;
        if (key(wet[i]) < b) continue;
        [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].forEach(([x, y]) => {
          if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
          const j = y * COLS + x, level = Math.max(wet[i], height[j]);
          if (level < wet[j]) { wet[j] = level; buckets[key(level)].push(j); }
        });
      }
    })();
    const cellAt = (x, y) =>
      Math.min(ROWS - 1, Math.max(0, Math.floor(y / CELL))) * COLS +
      Math.min(COLS - 1, Math.max(0, Math.floor(x / CELL)));
    const depthAt = (cell, level) => level > wet[cell] ? level - height[cell] : 0;

    // Communities on a loose grid, kept off the water.
    const GX = 13, GY = 8, grid = [], nodes = [];
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      let x = 44 + i * 79.5 + (random() - .5) * 46, y = 40 + j * 71.5 + (random() - .5) * 44;
      for (let k = 0; k < 30 && channelDistance(x, y) < 24; k++) {
        if (Math.abs(y - river(x)) * .86 < 24) y += y < river(x) ? -4 : 4;
        else x += x < creek(y) ? -4 : 4;
      }
      const centre = Math.exp(-(((x - 470) / 230) ** 2 + ((y - 290) / 170) ** 2));
      nodes.push({ id: nodes.length, x, y, cell: cellAt(x, y),
        population: Math.round((140 + 520 * random() + 1500 * centre) / 10) * 10 });
      grid.push(nodes.length - 1);
    }
    nodes.forEach((n, i) => { n.name = 'Community ' + (i + 1); });

    const crossings = (a, b) => {
      let count = 0, before = null;
      for (let t = 0; t <= 40; t++) {
        const x = a.x + (b.x - a.x) * t / 40, y = a.y + (b.y - a.y) * t / 40;
        const side = (y < river(x) ? 'n' : 's') + (y < river(x) && x > creek(y) ? 'e' : '');
        if (before !== null && side !== before) count++;
        before = side;
      }
      return count;
    };
    const BRIDGES = new Set([1, 5, 7, 11]);                // grid columns with a river bridge
    const edges = [];
    function join(i, j, column, row, vertical) {
      const a = nodes[grid[i]], b = nodes[grid[j]], over = crossings(a, b);
      const main = vertical ? column === 5 : row === 2 || row === 6;
      if (over && vertical && !BRIDGES.has(column)) return;
      if (over && !vertical && !main && row !== 0) return;
      if (!over && !main && random() < .06) return;         // a few gaps, so it isn't a checkerboard
      const length = Math.hypot(a.x - b.x, a.y - b.y), steps = Math.ceil(length / 5), samples = [];
      for (let s = 1; s < steps; s++) {
        const x = a.x + (b.x - a.x) * s / steps, y = a.y + (b.y - a.y) * s / steps;
        if (over && channelDistance(x, y) < 20) continue;   // the bridge deck itself stays open
        samples.push(cellAt(x, y));
      }
      edges.push({ id: edges.length, a: a.id, b: b.id, main, bridge: over > 0, samples,
        minutes: length * KM * 1.25 / (main ? 80 : 48) * 60 });
    }
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      if (i < GX - 1) join(j * GX + i, j * GX + i + 1, i, j, false);
      if (j < GY - 1) join(j * GX + i, (j + 1) * GX + i, i, j, true);
    }
    const links = nodes.map(() => []);
    edges.forEach(e => { links[e.a].push([e.b, e.id]); links[e.b].push([e.a, e.id]); });

    // Targets and failure depths follow Tables 2 and 3 of the Louisiana preprint.
    const services = {
      hospital: { label: 'Hospital', noun: 'a hospital', letter: 'H', target: 30, fails: 1.07, at: [7, 67, 88] },
      fire: { label: 'Fire and EMS', noun: 'a fire crew', letter: 'F', target: 14, fails: .61, at: [15, 31, 46, 49, 67, 81, 87, 23] },
      school: { label: 'School', noun: 'a school', letter: 'S', target: 15, fails: .15, at: [2, 18, 22, 29, 45, 47, 62, 68, 79, 86, 90] }
    };

    function solve(level, service, raised) {
      const spec = services[service];
      const closed = edges.map(e => {
        if (raised && raised.has(e.id)) return false;
        for (let s = 1; s < e.samples.length; s++)          // two neighbouring points under water
          if (depthAt(e.samples[s], level) > CLOSE && depthAt(e.samples[s - 1], level) > CLOSE) return true;
        return false;
      });
      const working = spec.at.filter(id => depthAt(nodes[id].cell, level) < spec.fails);
      const time = nodes.map(() => Infinity), next = nodes.map(() => -1), done = nodes.map(() => false);
      const target = nodes.map(() => -1);
      working.forEach(id => { time[id] = 0; target[id] = id; });
      for (;;) {                                            // Dijkstra from every working facility
        let u = -1;
        for (let i = 0; i < nodes.length; i++) if (!done[i] && time[i] <= LIMIT && (u < 0 || time[i] < time[u])) u = i;
        if (u < 0) break;
        done[u] = true;
        for (const [v, e] of links[u]) {
          if (closed[e]) continue;
          const t = time[u] + edges[e].minutes;
          if (t < time[v]) { time[v] = t; next[v] = u; target[v] = target[u]; }
        }
      }
      return { closed, working, next, target, time: time.map(t => t <= LIMIT ? t : Infinity) };
    }
    const dry = {};
    Object.keys(services).forEach(k => { dry[k] = solve(0, k); });

    /* On time, late, cut off, or already beyond the target on a dry day. */
    function status(result, service, id) {
      const t = result.time[id], before = dry[service].time[id], limit = services[service].target;
      if (!Number.isFinite(t)) return Number.isFinite(before) ? 'cut' : 'far';
      if (t <= limit) return 'ontime';
      return before <= limit ? 'late' : 'far';
    }
    function people(result, service) {
      const sum = { ontime: 0, late: 0, cut: 0, far: 0, total: 0 };
      nodes.forEach(n => { sum[status(result, service, n.id)] += n.population; sum.total += n.population; });
      return sum;
    }
    function route(result, id) {
      if (!Number.isFinite(result.time[id])) return [];
      const ids = [id];
      while (result.next[id] >= 0) { id = result.next[id]; ids.push(id); }
      return ids;
    }
    /* Try every closed road: which one, kept open, gives most people their access back? */
    function bestRoad(level, service, raised) {
      const base = solve(level, service, raised), now = people(base, service).ontime;
      let best = null;
      base.closed.forEach((shut, id) => {
        if (!shut) return;
        const trial = new Set(raised); trial.add(id);
        const gain = people(solve(level, service, trial), service).ontime - now;
        if (gain > 0 && (!best || gain > best.gain)) best = { id, gain };
      });
      return best;
    }
    return { COLS, ROWS, CELL, CLOSE, height, wet, depthAt, nodes, edges, services, dry,
      solve, status, people, route, bestRoad };
  })();

  /* ======================= 2. Spatial validation ======================= */

  const validation = (function () {
    const W = 20, H = 12, N = 260, FOLDS = 5, FACTORS = 6;

    /* Risk depends on two mapped factors plus one nobody mapped (geology, say). */
    function landscape(seed, clustering, size) {
      const random = rng(seed), factors = Array.from({ length: FACTORS }, () => field(random, 2.3));
      const hidden = field(random, 2);
      const risk = (x, y) => 1.5 * factors[0](x, y) + 1.1 * factors[1](x, y) + 1.5 * hidden(x, y);
      const centres = Array.from({ length: 16 }, () => [random() * W, random() * H]);
      const points = [];
      while (points.length < (size || N)) {
        let x = random() * W, y = random() * H;
        if (random() < clustering) {                        // surveys bunch around roads and towns
          const c = centres[Math.floor(random() * centres.length)];
          x = c[0] + random.normal() * .7; y = c[1] + random.normal() * .7;
        }
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        points.push({ x, y, f: factors.map(g => g(x, y)),
          slide: random() < 1 / (1 + Math.exp(-1.5 * risk(x, y))) ? 1 : 0 });
      }
      return { points, risk };
    }

    /* A small forest of randomised trees. */
    function forest(train, random, size) {
      const grow = (rows, depth) => {
        let ones = 0;
        for (const p of rows) ones += p.slide;
        if (depth === 0 || rows.length < 6 || ones === 0 || ones === rows.length) return ones / rows.length;
        let best = null;
        for (let k = 0; k < 10; k++) {
          const f = Math.floor(random() * FACTORS), cut = rows[Math.floor(random() * rows.length)].f[f];
          let n = 0, s = 0;
          for (const p of rows) if (p.f[f] < cut) { n++; s += p.slide; }
          const m = rows.length - n;
          if (n < 2 || m < 2) continue;
          const score = s * s / n + (ones - s) ** 2 / m;    // same ordering as Gini gain
          if (!best || score > best.score) best = { score, f, cut };
        }
        if (!best) return ones / rows.length;
        return { f: best.f, cut: best.cut,
          low: grow(rows.filter(p => p.f[best.f] < best.cut), depth - 1),
          high: grow(rows.filter(p => p.f[best.f] >= best.cut), depth - 1) };
      };
      const trees = Array.from({ length: size || 40 }, () =>
        grow(train.map(() => train[Math.floor(random() * train.length)]), 9));
      return p => {
        let sum = 0;
        for (let t of trees) { while (typeof t === 'object') t = p.f[t.f] < t.cut ? t.low : t.high; sum += t; }
        return sum / trees.length;
      };
    }

    /* AUC: how often a landslide point scores above a stable one. Ties count half. */
    function auc(scores, labels) {
      let wins = 0, pairs = 0;
      for (let i = 0; i < scores.length; i++) if (labels[i]) for (let j = 0; j < scores.length; j++) if (!labels[j]) {
        pairs++; wins += scores[i] > scores[j] ? 1 : scores[i] === scores[j] ? .5 : 0;
      }
      return pairs ? wins / pairs : NaN;
    }

    function randomFolds(points, random) {
      const order = points.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const fold = []; order.forEach((p, i) => { fold[p] = i % FOLDS; });
      return fold;
    }
    /* Whole squares of land go to one fold; biggest squares first keeps folds even. */
    function blockFolds(points, size, random) {
      const blocks = new Map();
      points.forEach((p, i) => {
        const key = Math.floor(p.x / size) + ',' + Math.floor(p.y / size);
        if (!blocks.has(key)) blocks.set(key, []);
        blocks.get(key).push(i);
      });
      const load = new Array(FOLDS).fill(0), fold = [];
      [...blocks.values()].map(b => [b, random()]).sort((a, b) => b[0].length - a[0].length || a[1] - b[1])
        .forEach(([members]) => {
          const f = load.indexOf(Math.min(...load));
          load[f] += members.length; members.forEach(i => { fold[i] = f; });
        });
      return fold;
    }
    function crossValidate(points, fold, random) {
      const scores = [];
      for (let k = 0; k < FOLDS; k++) {
        const train = points.filter((_, i) => fold[i] !== k);
        if (train.length === points.length || !train.length) continue;
        const predict = forest(train, random);
        points.forEach((p, i) => { if (fold[i] === k) scores[i] = predict(p); });
      }
      return auc(scores, points.map(p => p.slide));
    }

    function run(seed, clustering, blockSize) {
      const { points, risk } = landscape(seed, clustering), random = rng(seed * 7 + 1);
      const folds = { random: randomFolds(points, random), blocks: blockFolds(points, blockSize, random) };
      const away = landscape(seed + 50000, 0, 500).points;  // new region, same process
      const predict = forest(points, random, 80);
      return { points, risk, folds,
        auc: { random: crossValidate(points, folds.random, random),
          blocks: crossValidate(points, folds.blocks, random),
          away: auc(away.map(predict), away.map(p => p.slide)) } };
    }
    return { W, H, FOLDS, landscape, forest, auc, blockFolds, randomFolds, run };
  })();

  /* ======================= 3. Uncertainty ======================= */

  const drilling = (function () {
    const LENGTH = 100, MEAN = 11, SPREAD = 3, RANGE = 12, NOISE = .2;   // metres
    const kernel = (a, b) => SPREAD * SPREAD * Math.exp(-((a - b) ** 2) / (2 * RANGE * RANGE));

    /* Depth to rock along a hillside: hidden until someone drills. */
    function hillside(seed) {
      const f = field(rng(seed), RANGE, 200);
      return x => Math.max(1.5, MEAN + SPREAD * f(x, 0));
    }
    /* Gaussian process regression by Cholesky factorisation. */
    function fit(holes) {
      const n = holes.length, L = [];
      for (let i = 0; i < n; i++) {
        L.push(new Array(n).fill(0));
        for (let j = 0; j <= i; j++) {
          let s = kernel(holes[i].x, holes[j].x) + (i === j ? NOISE * NOISE : 0);
          for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
          L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j];
        }
      }
      const forward = b => { const y = []; for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; } return y; };
      const z = forward(holes.map(h => h.depth - MEAN));
      return x => {
        const v = forward(holes.map(h => kernel(x, h.x)));
        let mean = MEAN, variance = SPREAD * SPREAD;
        v.forEach((q, i) => { mean += q * z[i]; variance -= q * q; });
        return { mean, sd: Math.sqrt(Math.max(0, variance)) };
      };
    }
    function leastSure(predict) {
      let best = { x: 0, sd: -1 };
      for (let x = 2; x <= LENGTH - 2; x++) { const { sd } = predict(x); if (sd > best.sd + 1e-9) best = { x, sd }; }
      return best;
    }
    return { LENGTH, MEAN, SPREAD, NOISE, hillside, fit, leastSure };
  })();

  const api = { rng, field, access, validation, drilling };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Lab = api;
})(typeof window !== 'undefined' ? window : globalThis);
