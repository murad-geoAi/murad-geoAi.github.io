const assert = require('node:assert/strict');
const M = require('../demos/hospital-access-model.js');
assert.equal(M.nodes.length, 48);
assert.equal(M.edges.length, 82);
const dry = M.solve(0, .3, -1);
assert(dry.dist.every(Number.isFinite));
assert.equal(M.metrics(dry, 30).closed, 0);
let scenarios = 0;
for (const depth of [.15, .3, .5]) for (const offline of [-1, 9, 22, 43]) {
  let previous = dry;
  for (let i = 0; i <= 48; i++) {
    const result = M.solve(i * .05, depth, offline);
    result.dist.forEach((time, id) => assert(time >= previous.dist[id]));
    for (const node of M.nodes) {
      const route = M.route(result, node.id);
      let duration = 0;
      for (let j = 1; j < route.length; j++) {
        const index = M.edges.findIndex(e =>
          (e.a === route[j - 1] && e.b === route[j]) || (e.b === route[j - 1] && e.a === route[j]));
        assert(index >= 0);
        assert(!result.closed[index]);
        duration += M.edges[index].minutes;
      }
      if (route.length) {
        assert.equal(duration, result.dist[node.id]);
        assert(M.hospitals.some(h => h.id === route.at(-1) && h.id !== offline));
      }
    }
    assert(M.metrics(result, 15).within <= M.metrics(result, 30).within);
    previous = result;
    scenarios++;
  }
}
// Independent Floyd–Warshall oracle verifies shortest distances, not just route validity.
for (const level of [0, .8, 1.6, 2.4]) {
  const result = M.solve(level, .3, 22);
  const d = M.nodes.map((_, i) => M.nodes.map((_, j) => i === j ? 0 : Infinity));
  M.edges.forEach((e, i) => { if (!result.closed[i]) d[e.a][e.b] = d[e.b][e.a] = e.minutes; });
  for (let k = 0; k < 48; k++) for (let i = 0; i < 48; i++) for (let j = 0; j < 48; j++)
    d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
  result.dist.forEach((time, i) => assert.equal(time, Math.min(d[i][9], d[i][43])));
}
console.log('PASS: ' + scenarios + ' scenarios, valid routes, monotonic impacts, and independent shortest-path oracle.');
console.log('Default scenario:', M.metrics(M.solve(.8, .3, -1), 30));
console.log('Severe scenario:', M.metrics(M.solve(2.4, .3, -1), 30));
