// Checks the research lab's models: node scripts/test-lab.cjs
const assert = require('node:assert/strict');
const { access: A, validation: V, drilling: D, rng } = require('../demos/lab/model.js');

/* Access: routes are valid, shortest, and only get worse as the river rises. */
let scenarios = 0;
for (const service of Object.keys(A.services)) {
  assert(A.dry[service].time.every(Number.isFinite), 'everyone is connected when dry');
  assert(!A.dry[service].closed.some(Boolean));
  let before = A.dry[service];
  for (let level = 0; level <= 4.001; level += .2) {
    const r = A.solve(level, service);
    r.time.forEach((t, i) => assert(t >= before.time[i] - 1e-9));
    const p = A.people(r, service);
    assert.equal(p.ontime + p.late + p.cut + p.far, p.total);
    A.nodes.forEach(n => {
      const ids = A.route(r, n.id);
      let sum = 0;
      for (let i = 1; i < ids.length; i++) {
        const e = A.edges.find(e => (e.a === ids[i - 1] && e.b === ids[i]) || (e.b === ids[i - 1] && e.a === ids[i]));
        assert(e && !r.closed[e.id]); sum += e.minutes;
      }
      if (ids.length) { assert(Math.abs(sum - r.time[n.id]) < 1e-6); assert(r.working.includes(ids.at(-1))); }
    });
    before = r; scenarios++;
  }
}
/* Independent all-pairs check of the shortest times. */
for (const level of [0, 1, 2, 3]) {
  const r = A.solve(level, 'hospital'), n = A.nodes.length;
  const d = A.nodes.map((_, i) => A.nodes.map((_, j) => i === j ? 0 : Infinity));
  A.edges.forEach((e, i) => { if (!r.closed[i]) d[e.a][e.b] = d[e.b][e.a] = e.minutes; });
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
  r.time.forEach((t, i) => { const best = Math.min(Infinity, ...r.working.map(h => d[i][h])); assert(t === best || Math.abs(t - best) < 1e-6); });
}
/* The suggested road really is the best single road, and gives the gain it claims. */
for (const level of [1, 1.6, 2.4]) {
  const now = A.people(A.solve(level, 'hospital'), 'hospital').ontime, best = A.bestRoad(level, 'hospital', new Set());
  const gains = A.edges.map(e => A.people(A.solve(level, 'hospital', new Set([e.id])), 'hospital').ontime - now);
  assert.equal(best ? best.gain : 0, Math.max(...gains));
}

/* Validation: folds never share a block, AUC is right, and the lesson holds on average. */
assert.equal(V.auc([.9, .8, .1], [1, 1, 0]), 1);
assert.equal(V.auc([.5, .5], [1, 0]), .5);
const { points } = V.landscape(3, .45), fold = V.blockFolds(points, 4, rng(1)), owner = {};
points.forEach((p, i) => { const k = Math.floor(p.x / 4) + ',' + Math.floor(p.y / 4); assert.equal(owner[k] ?? fold[i], fold[i]); owner[k] = fold[i]; });
const runs = Array.from({ length: 40 }, (_, i) => V.run(i + 1, .45, 4).auc), mean = k => runs.reduce((s, r) => s + r[k], 0) / runs.length;
assert(mean('random') - mean('away') > .06);
assert(Math.abs(mean('blocks') - mean('away')) < .04);

/* Drilling: 95% bands hold the truth about 95% of the time, and drilling shrinks them. */
let inside = 0, total = 0;
for (let seed = 1; seed <= 300; seed++) {
  const truth = D.hillside(seed), noise = rng(seed + 9), holes = [15, 48, 80].map(x => ({ x, depth: truth(x) + D.NOISE * noise.normal() }));
  const predict = D.fit(holes);
  for (let x = 0; x <= 100; x += 2) { const q = predict(x); total++; if (Math.abs(q.mean - truth(x)) <= 1.96 * q.sd) inside++; }
  const worst = D.leastSure(predict); assert(D.fit(holes.concat({ x: worst.x, depth: truth(worst.x) }))(worst.x).sd < worst.sd);
}
assert(Math.abs(inside / total - .95) < .02);
console.log(`PASS: ${scenarios} flood scenarios; AUC random ${mean('random').toFixed(3)}, blocks ${mean('blocks').toFixed(3)}, new terrain ${mean('away').toFixed(3)}; band coverage ${(100 * inside / total).toFixed(1)}%`);
