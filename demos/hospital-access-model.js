/* Deterministic synthetic network. No real roads, hospitals or flood observations. */
(function (root) {
  'use strict';
  const nodes = Array.from({length: 48}, (_, id) => {
    const row = Math.floor(id / 8), col = id % 8;
    return {id, x: 48 + col * 78 + Math.sin(id * 3) * 9,
      y: 44 + row * 66 + Math.cos(id * 2) * 8,
      population: 180 + (id * 137 % 820), name: 'Community ' + String(id + 1).padStart(2, '0')};
  });
  const hospitals = [{id: 9, name: 'West hospital'}, {id: 22, name: 'East hospital'}, {id: 43, name: 'South hospital'}];
  hospitals.forEach(h => { nodes[h.id].population = 0; nodes[h.id].name = h.name; });
  const edges = [];
  nodes.forEach(n => {
    [n.id % 8 < 7 ? n.id + 1 : -1, n.id < 40 ? n.id + 8 : -1].filter(id => id >= 0).forEach(id => {
      const b = nodes[id], x = (n.x + b.x) / 2, y = (n.y + b.y) / 2;
      const channel = 325 + 38 * Math.sin(y / 90);
      const elevation = .12 + Math.abs(x - channel) / 175 + .24 * (1 + Math.sin(n.id * 7 + id));
      edges.push({a:n.id, b:id, minutes: 3 + (n.id * 3 + id * 7) % 6, elevation});
    });
  });
  function solve(level, closureDepth, disabledHospital) {
    const closed = edges.map(e => Math.max(0, level - e.elevation) >= closureDepth);
    const dist = nodes.map(() => Infinity), next = nodes.map(() => null), target = nodes.map(() => null);
    const visited = new Set();
    hospitals.filter(h => h.id !== disabledHospital).forEach(h => {dist[h.id] = 0; target[h.id] = h.id;});
    for (let step = 0; step < nodes.length; step++) {
      let u = -1;
      nodes.forEach(n => {if (!visited.has(n.id) && (u < 0 || dist[n.id] < dist[u])) u = n.id;});
      if (u < 0 || !Number.isFinite(dist[u])) break;
      visited.add(u);
      edges.forEach((e, i) => {
        if (closed[i]) return;
        const v = e.a === u ? e.b : e.b === u ? e.a : -1;
        if (v >= 0 && dist[u] + e.minutes < dist[v]) {dist[v] = dist[u] + e.minutes; next[v] = u; target[v] = target[u];}
      });
    }
    return {closed, dist, next, target};
  }
  function route(result, id) {
    if (!Number.isFinite(result.dist[id])) return [];
    const ids = [id];
    while (result.next[id] !== null) {id = result.next[id]; ids.push(id);}
    return ids;
  }
  function metrics(result, limit) {
    const total = nodes.reduce((s,n) => s + n.population, 0);
    const within = nodes.reduce((s,n) => s + (result.dist[n.id] <= limit ? n.population : 0), 0);
    const isolated = nodes.reduce((s,n) => s + (!Number.isFinite(result.dist[n.id]) ? n.population : 0), 0);
    return {total, within, isolated, coverage: 100 * within / total, closed: result.closed.filter(Boolean).length};
  }
  const api = {nodes, edges, hospitals, solve, route, metrics};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AccessModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
