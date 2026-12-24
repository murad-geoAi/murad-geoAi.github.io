/* Drawing and controls for the research lab. The models are in model.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const token = name => getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim();
  const C = {};
  ['bg', 'surface', 'border', 'border-firm', 'ink', 'ink-soft', 'ink-muted', 'accent', 'lamp', 'lamp-low', 'lamp-out']
    .forEach(n => { C[n] = token(n); });
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const count = n => Math.round(n).toLocaleString('en-US');
  const tidy = n => n < 1000 ? count(n) : count(Math.round(n / 100) * 100);
  const percent = v => (100 * v).toFixed(0) + '%';

  function el(tag, attrs, parent, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (text !== undefined) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  /* Size a canvas to its box and return a context that draws in `width` units. */
  function brush(canvas, width) {
    const box = canvas.parentNode.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    g.setTransform(w / width, 0, 0, w / width, 0, 0);
    return g;
  }
  /* Draw many dots as a few paths, one per colour and size. */
  function dots(g, list) {
    const groups = new Map();
    list.forEach(d => { const k = d[3] + '|' + d[2]; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(d); });
    groups.forEach(group => {
      g.fillStyle = group[0][3]; g.beginPath();
      group.forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); });
      g.fill();
    });
  }
  function key(id, items) {
    $(id).replaceChildren(...items.map(([shape, label]) => {
      const li = document.createElement('li'), svg = el('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' });
      shape(svg); li.append(svg, label); return li;
    }));
  }
  function table(id, caption, head, rows) {
    const t = document.createElement('table');
    t.createCaption().textContent = caption;
    const top = t.createTHead().insertRow();
    head.forEach(h => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; top.append(th); });
    const body = t.createTBody();
    rows.forEach(r => { const tr = body.insertRow(); r.forEach(v => { tr.insertCell().textContent = v; }); });
    const box = document.createElement('div'); box.className = 'scroll'; box.append(t); $(id).replaceChildren(box);
  }
  function tip(map, x, y, text) {                           // x and y as shares of the map
    const t = map.querySelector('.tip');
    t.hidden = !text; if (!text) return;
    t.textContent = text;
    t.style.left = Math.max(0, Math.min(map.clientWidth - t.offsetWidth, x * map.clientWidth + 14)) + 'px';
    const top = y * map.clientHeight;
    t.style.top = (top > map.clientHeight / 2 ? top - t.offsetHeight - 14 : top + 14) + 'px';
  }
  function pointer(map, width, event) {
    const b = map.getBoundingClientRect(), s = width / b.width;
    return { x: (event.clientX - b.left) * s, y: (event.clientY - b.top) * s, px: s };
  }

  /* ============================ 1. Flooded roads ============================ */

  function startAccess() {
    const A = Lab.access, map = $('town'), svg = map.querySelector('svg'), raised = new Set();
    let selected = 79, hover = null, result, frame = 0;
    const service = () => document.querySelector('input[name="service"]:checked').value;
    const level = () => +$('level').value;
    const lines = el('g', {}, svg), overlay = el('g', { 'pointer-events': 'none' }, svg), marks = el('g', {}, svg);
    const roads = A.edges.map(e => el('line', { x1: A.nodes[e.a].x, y1: A.nodes[e.a].y, x2: A.nodes[e.b].x, y2: A.nodes[e.b].y }, lines));
    const size = n => 3.6 + Math.sqrt(n.population) / 7;
    A.nodes.forEach(n => { const o = document.createElement('option'); o.value = n.id; o.textContent = n.name + ' (' + count(n.population) + ' people)'; $('community').append(o); });
    $('community').value = selected;

    function lamp(parent, x, y, r, state) {
      if (state === 'ontime') { el('circle', { cx: x, cy: y, r: r + 5, fill: C.lamp, opacity: .16 }, parent); el('circle', { cx: x, cy: y, r, fill: C.lamp }, parent); }
      else if (state === 'late') el('circle', { cx: x, cy: y, r: r - 1, fill: C.bg, stroke: C.lamp, 'stroke-width': 2.5 }, parent);
      else if (state === 'far') el('circle', { cx: x, cy: y, r: r - 1, fill: C.bg, stroke: C['ink-muted'], 'stroke-width': 1.5, 'stroke-dasharray': '3 2.5' }, parent);
      else {
        el('circle', { cx: x, cy: y, r: r - 1, fill: C.bg, stroke: C['border-firm'], 'stroke-width': 1.5 }, parent);
        const k = r * .36; el('path', { d: `M${x - k} ${y - k}l${2 * k} ${2 * k}m0 ${-2 * k}l${-2 * k} ${2 * k}`, stroke: C['ink-muted'], 'stroke-width': 1.8 }, parent);
      }
    }
    function building(parent, x, y, r, letter, works) {
      el('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, fill: works ? C.ink : C.bg, stroke: works ? C.bg : C['ink-muted'], 'stroke-width': 2 }, parent);
      el('text', { x, y: y + r * .5, 'text-anchor': 'middle', 'font-size': r * 1.45, 'font-weight': 700, fill: works ? C.bg : C['ink-muted'] }, parent, works ? letter : '×');
    }
    function land(stage) {
      const list = [];
      for (let i = 0; i < A.height.length; i++) {
        const c = i % A.COLS, r = (i - c) / A.COLS, depth = A.depthAt(i, stage), x = (c + .5) * 10, y = (r + .5) * 10;
        if (depth > 0) list.push([x, y, depth > 1.4 ? 3.7 : depth > .7 ? 3 : depth > .3 ? 2.3 : 1.6, C.accent]);
        else { const h = A.height[i]; list.push([x, y, h > 7 ? 1.9 : h > 5 ? 1.5 : h > 3 ? 1.15 : .8, h > 5 ? C['border-firm'] : C['lamp-out']]); }
      }
      const g = brush(map.querySelector('canvas'), 1040);
      g.globalAlpha = .62; dots(g, list); g.globalAlpha = 1;
    }
    const place = id => { const kind = service(), i = A.services[kind].at.indexOf(id); return A.services[kind].label.split(' ')[0] + ' ' + 'ABCDEFGHIJKL'[i]; };
    function line(ids, attrs) {
      if (ids.length > 1) el('polyline', Object.assign({ points: ids.map(i => A.nodes[i].x + ',' + A.nodes[i].y).join(' '), fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, attrs), overlay);
    }
    function describe(id) {
      const kind = service(), t = result.time[id], before = A.dry[kind].time[id], limit = A.services[kind].target;
      if (!Number.isFinite(t)) return 'No open route to ' + A.services[kind].noun + '. On a dry day it takes ' + before.toFixed(0) + ' minutes.';
      const more = Math.round(t) - Math.round(before);
      return (t < .5 ? 'Next to ' : t.toFixed(0) + ' minutes from ') + place(result.target[id]) + (more > 0 ? ', ' + more + ' more than on a dry day' : ', the same as on a dry day') +
        (t > limit ? '. That is past the ' + limit + '-minute target.' : '.');
    }

    function draw() {
      const stage = level(), kind = service(), spec = A.services[kind];
      result = A.solve(stage, kind, raised);
      const p = A.people(result, kind);
      $('level-out').textContent = stage.toFixed(2) + ' m';
      const bits = [];
      if (p.late) bits.push(tidy(p.late) + ' would arrive late');
      if (p.cut) bits.push(tidy(p.cut) + ' are cut off');
      const down = spec.at.length - result.working.length;
      $('access-result').textContent = tidy(p.ontime) + ' of ' + tidy(p.total) + ' people can reach ' + spec.noun + ' within ' + spec.target + ' minutes' +
        (bits.length ? '; ' + bits.join(' and ') : '') + '. ' + (result.closed.some(Boolean) ? count(result.closed.filter(Boolean).length) + ' roads are closed' : 'Every road is open') +
        (down ? ', and ' + down + ' of ' + spec.at.length + ' facilities ' + (down === 1 ? 'has' : 'have') + ' flooded.' : '.');
      land(stage);
      A.edges.forEach((e, i) => {
        const shut = result.closed[i], up = raised.has(i), on = hover && hover.road === i;
        const set = { stroke: up ? C.lamp : on ? C.ink : shut ? C['ink-muted'] : C['ink-soft'], 'stroke-width': up ? 5 : on ? 5 : e.main ? 3.4 : 1.7,
          'stroke-dasharray': shut ? '2 7' : 'none', opacity: shut && !on ? .75 : 1 };
        for (const k in set) roads[i].setAttribute(k, set[k]);
      });
      overlay.replaceChildren(); marks.replaceChildren();
      line(A.route(A.dry[kind], selected), { stroke: C['ink-muted'], 'stroke-width': 9, opacity: .45 });
      line(A.route(result, selected), { stroke: C.ink, 'stroke-width': 5 });
      const here = new Set(spec.at);
      A.nodes.forEach(n => { if (!here.has(n.id)) lamp(marks, n.x, n.y, size(n), A.status(result, kind, n.id)); });
      spec.at.forEach(id => building(marks, A.nodes[id].x, A.nodes[id].y, 12, spec.letter, result.working.includes(id)));
      const s = A.nodes[selected];
      el('circle', { cx: s.x, cy: s.y, r: Math.max(17, size(s) + 7), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, marks);
      $('route').textContent = describe(selected);
      $('undo').hidden = !raised.size;
      marker();
    }
    const soon = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw(); }); };

    /* chart: people by river level */
    const levels = Array.from({ length: 41 }, (_, i) => i / 10);
    const BOX = { left: 44, right: 130, top: 10, bottom: 34 };
    let W = 900; const H = 220;
    const cx = v => BOX.left + v / 4 * (W - BOX.left - BOX.right), cy = v => H - BOX.bottom - v * (H - BOX.top - BOX.bottom);
    let cursor;
    function curve() {
      const kind = service(), all = levels.map(l => { const p = A.people(A.solve(l, kind, raised), kind); return ['ontime', 'late', 'cut', 'far'].map(k => p[k] / p.total); });
      W = Math.max(340, Math.min(900, $('curve').clientWidth)); BOX.right = W < 600 ? 84 : 130;
      const chart = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Share of residents on time, late or cut off as the river rises. The numbers are in the table under How it works.' });
      const names = ['On time', 'Late', 'Cut off', 'Too far when dry'], fills = [C.lamp, C['lamp-low'], C['lamp-out'], C.border];
      let base = levels.map(() => 0);
      [0, 1, 2, 3].forEach(k => {
        const top = base.map((b, i) => b + all[i][k]);
        if (all.some(a => a[k] > .001)) el('path', { d: 'M' + levels.map((l, i) => cx(l) + ' ' + cy(top[i])).join('L') + 'L' + levels.map((l, i) => cx(l) + ' ' + cy(base[i])).reverse().join('L') + 'Z', fill: fills[k], stroke: C.bg, 'stroke-width': 2 }, chart);
        base = top;
      });
      const end = all[40]; let low = 0, last = 1e9;
      [0, 1, 2].forEach(k => {
        const y = Math.min(last - 17, cy(low + end[k] / 2) + 4); low += end[k];
        if (k === 1 && end[1] < .03) return;
        el('text', { x: cx(4) + 10, y, class: 'strong' }, chart, names[k]); last = y;
      });
      [0, .5, 1].forEach(v => el('text', { x: BOX.left - 8, y: cy(v) + 4, 'text-anchor': 'end' }, chart, percent(v)));
      [0, 1, 2, 3, 4].forEach(v => el('text', { x: cx(v), y: H - 12, 'text-anchor': 'middle' }, chart, v + ' m'));
      if (raised.size) {
        el('path', { d: 'M' + levels.map(l => { const p = A.people(A.solve(l, kind), kind); return cx(l) + ' ' + cy(p.ontime / p.total); }).join('L'), fill: 'none', stroke: C.bg, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, chart);
      }
      cursor = el('g', {}, chart); $('curve').replaceChildren(chart);
      table('access-table', 'Residents by river level: ' + A.services[kind].label.toLowerCase(), ['River'].concat(names),
        levels.filter((_, i) => i % 5 === 0).map(l => [l.toFixed(1) + ' m'].concat(all[Math.round(l * 10)].map(v => (100 * v).toFixed(1) + '%'))));
      marker();
    }
    function marker() {
      if (!cursor) return;
      const x = cx(level()), p = A.people(result, service()), share = p.ontime / p.total;
      cursor.replaceChildren();
      el('line', { x1: x, x2: x, y1: cy(1), y2: cy(0), stroke: C.bg, 'stroke-width': 5 }, cursor);
      el('line', { x1: x, x2: x, y1: cy(1) - 4, y2: cy(0) + 4, stroke: C.ink, 'stroke-width': 2 }, cursor);
      el('circle', { cx: x, cy: cy(share), r: 6, fill: C.lamp, stroke: C.bg, 'stroke-width': 2 }, cursor);
    }
    const all = () => { draw(); curve(); };

    /* play a flood: quick rise, slower fall */
    let playing = 0;
    function stop() { cancelAnimationFrame(playing); playing = 0; $('play').textContent = 'Run a flood'; $('access-result').setAttribute('aria-live', 'polite'); }
    $('play').addEventListener('click', () => {
      if (playing) return stop();
      if (still.matches) { $('level').value = 3.2; return draw(); }
      $('play').textContent = 'Stop';
      $('access-result').setAttribute('aria-live', 'off');
      let start = 0;
      const step = now => {
        start = start || now;
        const t = (now - start) / 11000;
        $('level').value = t < .4 ? 3.2 * Math.sin(t / .4 * Math.PI / 2) ** 2 : 3.2 - 2.8 * Math.sin(Math.min(1, (t - .4) / .6) * Math.PI / 2) ** 2;
        draw();
        if (t < 1) playing = requestAnimationFrame(step); else stop();
      };
      playing = requestAnimationFrame(step);
    });

    /* pointing at the map: nearest community first, then nearest road */
    function find(event) {
      const p = pointer(map, 1040, event), reach = event.pointerType === 'touch' ? 22 : 13;
      let best = null, d = reach * p.px;
      A.nodes.forEach(n => { const q = Math.hypot(n.x - p.x, n.y - p.y); if (q < Math.max(d, size(n) + 2) && (!best || q < best.q)) best = { node: n.id, q }; });
      if (best) return best;
      A.edges.forEach((e, i) => {
        const a = A.nodes[e.a], b = A.nodes[e.b], dx = b.x - a.x, dy = b.y - a.y;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
        const q = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
        if (q < d) { d = q; best = { road: i, x: a.x + t * dx, y: a.y + t * dy }; }
      });
      return best;
    }
    map.addEventListener('pointermove', event => {
      if (playing || event.pointerType === 'touch') return;
      const was = hover && hover.road; hover = find(event);
      if (!hover) tip(map, 0, 0, '');
      else if (hover.node !== undefined) { const n = A.nodes[hover.node]; tip(map, n.x / 1040, n.y / 580, (A.services[service()].at.includes(n.id) ? place(n.id) : n.name + ', ' + count(n.population) + ' people') + '. ' + (A.services[service()].at.includes(n.id) ? (result.working.includes(n.id) ? 'Open.' : 'Flooded.') : describe(n.id))); }
      else tip(map, hover.x / 1040, hover.y / 580, raised.has(hover.road) ? 'Raised road. Click to lower it.' : (result.closed[hover.road] ? 'Closed by water.' : 'Open road.') + ' Click to raise it.');
      if (was !== (hover && hover.road)) soon();
    });
    map.addEventListener('pointerleave', () => { hover = null; tip(map, 0, 0, ''); soon(); });
    map.addEventListener('click', event => {
      const hit = find(event); if (!hit) return;
      if (hit.node !== undefined) { selected = hit.node; $('community').value = selected; return draw(); }
      const before = A.people(result, service()).ontime, lower = raised.has(hit.road);
      if (lower) raised.delete(hit.road); else raised.add(hit.road);
      all(); report(A.people(result, service()).ontime - before, lower);
    });
    function report(gain, lower) {
      const n = raised.size + (raised.size === 1 ? ' road' : ' roads') + ' raised. ';
      $('roads').textContent = lower ? n : n + (gain > 0 ? 'The last one gives ' + tidy(gain) + ' people their access back at this river level.' : 'The last one changes nothing at this river level, because other roads around it are still closed.');
    }
    $('best').addEventListener('click', () => {
      const best = A.bestRoad(level(), service(), raised);
      if (!best) { $('roads').textContent = result.closed.some(Boolean) ? 'No single road helps at this level. People are cut off by more than one closure, or their facility has flooded.' : 'No roads are closed. Raise the river first.'; return; }
      raised.add(best.id); all(); report(best.gain, false);
    });
    $('undo').addEventListener('click', () => { raised.clear(); all(); $('roads').textContent = 'All roads are back at ground level.'; $('best').focus(); });
    $('level').addEventListener('input', () => { if (playing) stop(); soon(); });
    $('community').addEventListener('input', () => { selected = +$('community').value; draw(); });
    document.querySelectorAll('input[name="service"]').forEach(r => r.addEventListener('change', all));
    const scrub = event => {
      const b = $('curve').getBoundingClientRect(), x = (event.clientX - b.left) * W / b.width;
      const v = Math.max(0, Math.min(4, (x - BOX.left) / (W - BOX.left - BOX.right) * 4));
      if (playing) stop(); $('level').value = v; soon();
    };
    $('curve').addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || e.buttons) scrub(e); });
    $('curve').addEventListener('pointerdown', scrub);

    key('access-key', [
      [s => lamp(s, 10, 10, 6, 'ontime'), 'In time'], [s => lamp(s, 10, 10, 8, 'late'), 'Late'], [s => lamp(s, 10, 10, 9, 'cut'), 'Cut off'], [s => lamp(s, 10, 10, 8, 'far'), 'Too far even when dry'],
      [s => building(s, 10, 10, 9, 'H', true), 'Facility'], [s => el('path', { d: 'M1 10h18', stroke: C['ink-soft'], 'stroke-width': 2 }, s), 'Open road'],
      [s => el('path', { d: 'M1 10h18', stroke: C['ink-muted'], 'stroke-width': 2.5, 'stroke-dasharray': '2 4' }, s), 'Closed road'], [s => el('path', { d: 'M1 10h18', stroke: C.lamp, 'stroke-width': 4 }, s), 'Raised road'],
      [s => el('path', { d: 'M1 10h18', stroke: C.ink, 'stroke-width': 4 }, s), 'Chosen route']]);
    all();
    return all;
  }

  /* ============================ 2. Honest scores ============================ */

  function startValidation() {
    const V = Lab.validation, rows = [['random', 'Random split'], ['blocks', 'Spatial blocks'], ['away', 'New terrain']];
    let seed = 1, history = [], current, job = 0;
    const block = () => +$('block').value, cluster = () => +$('cluster').value;
    const words = { 0: 'evenly spread', .45: 'partly bunched', .9: 'tightly bunched' };

    function terrain(id, fold, blocks) {
      const g = brush($(id).querySelector('canvas'), 200), list = [], n = 50;
      for (let r = 0; r < 30; r++) for (let c = 0; c < n; c++) {
        const v = current.risk((c + .5) * .4, (r + .5) * .4);
        list.push([(c + .5) * 4, (r + .5) * 4, v > 2.4 ? 1.3 : v > 1 ? .95 : v > -.6 ? .6 : .32, C['lamp-out']]);
      }
      dots(g, list);
      const pick = fold[current.points.findIndex((p, i) => fold[i] !== undefined)];
      if (blocks) {
        const s = block() * 10, seen = new Set();
        current.points.forEach((p, i) => { if (fold[i] === pick) seen.add(Math.floor(p.x * 10 / s) + ',' + Math.floor(p.y * 10 / s)); });
        g.strokeStyle = C['border-firm']; g.lineWidth = .7;
        seen.forEach(k => { const [a, b] = k.split(',').map(Number); g.fillStyle = 'rgba(236,235,227,.07)'; g.fillRect(a * s, b * s, s, s); g.strokeRect(a * s, b * s, s, s); });
      }
      const order = current.points.map((p, i) => [p, fold[i] === pick]).sort((a, b) => a[1] - b[1]);
      order.forEach(([p, test]) => {
        const x = p.x * 10, y = p.y * 10;
        g.globalAlpha = test ? 1 : .5; g.beginPath(); g.arc(x, y, test ? 2.5 : 1.7, 0, 7);
        g.fillStyle = p.slide ? C.lamp : C.bg; g.fill();
        g.lineWidth = test ? 1 : .6; g.strokeStyle = test ? C.ink : p.slide ? C.lamp : C['ink-muted']; g.stroke();
      });
      g.globalAlpha = 1;
    }
    const mean = k => history.reduce((s, h) => s + h[k], 0) / history.length;
    function scores() {
      const W = Math.max(340, Math.min(900, $('scores').clientWidth)), small = W < 600, L = small ? 104 : 140, R = 60, RH = 54, H = rows.length * RH + 30;
      const x = v => L + (Math.max(.5, v) - .5) / .5 * (W - L - R);
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': rows.map(([k, n]) => n + ' average ' + mean(k).toFixed(2)).join(', ') });
      [.5, .6, .7, .8, .9, 1].forEach(v => { el('line', { x1: x(v), x2: x(v), y1: 0, y2: H - 28, stroke: C.border }, svg); el('text', { x: x(v), y: H - 8, 'text-anchor': 'middle' }, svg, v.toFixed(1)); });
      const truth = x(mean('away'));
      el('line', { x1: truth, x2: truth, y1: 0, y2: H - 28, stroke: C['ink-muted'], 'stroke-dasharray': '3 4' }, svg);
      rows.forEach(([k, name], i) => {
        const y = i * RH + RH / 2;
        el('text', { x: 0, y: y + 4, class: 'strong' }, svg, name);
        history.forEach((h, j) => {
          const now = j === history.length - 1, dot = el('circle', { cx: x(h[k]), cy: y + (now ? 0 : ((j * 7) % 5 - 2) * 3.5), r: now ? 7 : 4.5, fill: now ? C.lamp : C['border-firm'], stroke: C.bg, 'stroke-width': 1.5, opacity: now ? 1 : .85 }, svg);
          el('title', {}, dot, 'Landscape ' + (j + 1) + ': ' + h[k].toFixed(2));
        });
        el('line', { x1: x(mean(k)), x2: x(mean(k)), y1: y - 17, y2: y + 17, stroke: C.ink, 'stroke-width': 3 }, svg);
        el('text', { x: W - R + 14, y: y + 4, class: 'strong' }, svg, mean(k).toFixed(2));
      });
      $('scores').replaceChildren(svg);
      table('validation-table', 'AUC by landscape', ['Landscape'].concat(rows.map(r => r[1])), history.map((h, i) => [String(i + 1)].concat(rows.map(([k]) => h[k].toFixed(2)))).concat([['Average'].concat(rows.map(([k]) => mean(k).toFixed(2)))]));
    }
    const off = v => Math.abs(v) < .005 ? 'exactly right' : Math.abs(v).toFixed(2) + (v > 0 ? ' too high' : ' too low');
    function tell() {
      const n = history.length;
      $('validation-result').textContent = 'In new terrain this model scores ' + mean('away').toFixed(2) + (n > 1 ? ' on average over ' + n + ' landscapes' : '') +
        '. A random split reads ' + off(mean('random') - mean('away')) + '; spatial blocks read ' + off(mean('blocks') - mean('away')) + '.';
    }
    function paint() { if (current) { terrain('map-random', current.folds.random, false); terrain('map-blocks', current.folds.blocks, true); scores(); } }
    function one() { current = V.run(seed++, cluster(), block()); history.push(current.auc); }
    /* Changing a setting starts again with 12 landscapes, computed one per tick. */
    function restart() {
      const mine = ++job; history = []; seed = 1; $('again').disabled = true;
      $('block-out').textContent = block() + ' km'; $('cluster-out').textContent = words[cluster()];
      $('validation-result').textContent = 'Training the model on 12 landscapes…';
      (function next() {
        if (mine !== job) return;
        one(); paint();
        if (history.length < 12) setTimeout(next, 15); else { tell(); $('again').disabled = false; }
      })();
    }
    $('again').addEventListener('click', () => { one(); paint(); tell(); });
    $('block').addEventListener('input', () => { $('block-out').textContent = block() + ' km'; });
    $('cluster').addEventListener('input', () => { $('cluster-out').textContent = words[cluster()]; });
    ['block', 'cluster'].forEach(id => $(id).addEventListener('change', restart));
    const spot = (s, slide, test) => el('circle', { cx: 10, cy: 10, r: test ? 7 : 5, fill: slide ? C.lamp : C.bg, stroke: test ? C.ink : slide ? C.lamp : C['ink-muted'], 'stroke-width': test ? 2.5 : 1.5, opacity: test ? 1 : .55 }, s);
    key('validation-key', [[s => spot(s, true, true), 'Landslide, held out for testing'], [s => spot(s, false, true), 'Stable, held out'], [s => spot(s, true, false), 'Landslide, used for training'], [s => spot(s, false, false), 'Stable, used for training']]);
    restart();
    return paint;
  }

  /* =========================== 3. Known unknowns =========================== */

  function startDrilling() {
    const D = Lab.drilling, map = $('section'), svg = map.querySelector('svg'), DEEP = 48, MAX = 10;
    let seed = 4, truth, holes, predict, reveal = false, ghost = null;
    const top = x => 60 + x * 1.05 + 9 * Math.sin(x / 13) + 4 * Math.sin(x / 5.2);      // drawn ground line
    const M = 15;                                          // drawing units per metre of depth
    const X = x => x * 10, Y = (x, depth) => top(x) + depth * M;
    const phi = z => 1 / (1 + Math.exp(-1.702 * z));       // close to the normal CDF
    function reset() {
      truth = D.hillside(seed); holes = []; reveal = false;
      [18, 44].forEach(add); draw();
    }
    function add(x) { holes.push({ x, depth: truth(x) + D.NOISE * Lab.rng(seed * 100 + holes.length).normal() }); predict = D.fit(holes); }
    const curveOf = f => 'M' + Array.from({ length: 101 }, (_, x) => X(x) + ' ' + Y(x, f(x)).toFixed(1)).join('L');
    function draw() {
      const sure = $('bands').checked, list = [];
      const at = Array.from({ length: 101 }, (_, x) => predict(x));
      for (let c = 0; c < 100; c++) for (let r = 0; r < DEEP; r++) {
        const y = r * 10 + 5, x = c + .5, depth = (y - top(x)) / M;
        if (depth < 0) continue;
        const p = predict1(at, x), rock = sure ? phi((depth - p.mean) / Math.max(.12, p.sd)) : depth > p.mean ? 1 : 0;
        list.push([X(x), y, rock > .93 ? 4.1 : rock > .75 ? 3.4 : rock > .5 ? 2.7 : rock > .25 ? 2 : rock > .07 ? 1.4 : .9, rock > .5 ? C['border-firm'] : C['lamp-out']]);
      }
      dots(brush(map.querySelector('canvas'), 1000), list);
      svg.replaceChildren();
      el('path', { d: 'M' + Array.from({ length: 101 }, (_, x) => X(x) + ' ' + top(x)).join('L'), fill: 'none', stroke: C['ink-soft'], 'stroke-width': 2.5 }, svg);
      if (sure) [-1.96, 1.96].forEach(k => el('path', { d: curveOf(x => Math.max(0, at[x].mean + k * at[x].sd)), fill: 'none', stroke: C.lamp, 'stroke-width': 1.8, 'stroke-dasharray': '7 6' }, svg));
      el('path', { d: curveOf(x => at[x].mean), fill: 'none', stroke: C.bg, 'stroke-width': 8 }, svg);
      el('path', { d: curveOf(x => at[x].mean), fill: 'none', stroke: C.lamp, 'stroke-width': 4 }, svg);
      if (reveal) { el('path', { d: curveOf(truth), fill: 'none', stroke: C.bg, 'stroke-width': 8 }, svg); el('path', { d: curveOf(truth), fill: 'none', stroke: C.ink, 'stroke-width': 4 }, svg); }
      const spot = ghost === null ? +$('spot').value : ghost;
      el('path', { d: `M${X(spot)} ${top(spot) - 34}l-8 -13h16z`, fill: C.ink }, svg);
      el('line', { x1: X(spot), x2: X(spot), y1: top(spot) - 30, y2: Y(spot, 24), stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '3 6', opacity: .7 }, svg);
      holes.forEach(h => {
        el('line', { x1: X(h.x), x2: X(h.x), y1: top(h.x) - 14, y2: Y(h.x, h.depth), stroke: C.bg, 'stroke-width': 10 }, svg);
        el('line', { x1: X(h.x), x2: X(h.x), y1: top(h.x) - 14, y2: Y(h.x, h.depth), stroke: C.ink, 'stroke-width': 4 }, svg);
        el('rect', { x: X(h.x) - 7, y: Y(h.x, h.depth) - 7, width: 14, height: 14, fill: C.ink, stroke: C.bg, 'stroke-width': 2 }, svg);
      });
      $('spot-out').textContent = $('spot').value + ' m';
      const worst = D.leastSure(predict), w = predict(worst.x), inside = at.filter((p, x) => Math.abs(p.mean - truth(x)) <= 1.96 * p.sd).length;
      const start = 'With ' + holes.length + ' boreholes, ';
      $('drilling-result').textContent = (sure
        ? start + 'the model is least sure at ' + worst.x + ' m, where rock could be anywhere from ' + Math.max(0, w.mean - 1.96 * w.sd).toFixed(0) + ' to ' + (w.mean + 1.96 * w.sd).toFixed(0) + ' m down.'
        : start + 'the model draws one confident line, and nothing tells you which parts are guesses.') +
        (reveal ? ' The real rock is inside the 95% band along ' + percent(inside / 101) + ' of the slope.' : '');
      const full = holes.length >= MAX;
      $('ask').disabled = full; $('drill').disabled = full;
      if (full) $('drilling-result').textContent += ' That was your last borehole.';
      $('reveal').setAttribute('aria-pressed', String(reveal)); $('reveal').textContent = reveal ? 'Hide the real rock' : 'Show the real rock';
      table('drilling-table', 'Boreholes', ['Position', 'Depth to rock'], holes.map(h => [h.x + ' m', h.depth.toFixed(1) + ' m']));
    }
    const predict1 = (at, x) => { const i = Math.min(99, Math.floor(x)), t = x - i; return { mean: at[i].mean * (1 - t) + at[i + 1].mean * t, sd: at[i].sd * (1 - t) + at[i + 1].sd * t }; };
    function drill(x) { if (holes.length < MAX) { add(x); draw(); } }
    const where = e => Math.max(1, Math.min(99, Math.round(pointer(map, 1000, e).x / 10)));
    map.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      ghost = where(e); draw();
      const p = predict(ghost);
      tip(map, ghost / 100, .1, ghost + ' m along the slope. Best guess ' + p.mean.toFixed(1) + ' m to rock' + ($('bands').checked ? ', give or take ' + (1.96 * p.sd).toFixed(1) + ' m.' : '.'));
    });
    map.addEventListener('pointerleave', () => { ghost = null; tip(map, 0, 0, ''); draw(); });
    map.addEventListener('click', e => drill(where(e)));
    $('spot').addEventListener('input', draw);
    $('bands').addEventListener('change', draw);
    $('drill').addEventListener('click', () => drill(+$('spot').value));
    $('ask').addEventListener('click', () => drill(D.leastSure(predict).x));
    $('reveal').addEventListener('click', () => { reveal = !reveal; draw(); });
    $('hill').addEventListener('click', () => { seed++; reset(); });
    key('drilling-key', [[s => el('path', { d: 'M1 10h18', stroke: C.lamp, 'stroke-width': 4 }, s), 'Best guess of the rock surface'], [s => el('path', { d: 'M1 10h18', stroke: C.lamp, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, s), '95% band'],
      [s => { el('path', { d: 'M10 1v12', stroke: C.ink, 'stroke-width': 3 }, s); el('rect', { x: 5.5, y: 10, width: 9, height: 9, fill: C.ink }, s); }, 'Borehole'], [s => { [[5, 5, 1.2], [15, 5, 2.2], [5, 15, 3.2], [15, 15, 4.2]].forEach(([cx, cy, r]) => el('circle', { cx, cy, r, fill: C['border-firm'] }, s)); }, 'Bigger dots: more likely rock']]);
    reset();
    return draw;
  }

  /* ================================= tabs ================================= */

  if (window.parent !== window) document.documentElement.classList.add('embedded');
  $('lab').hidden = false;
  const starters = { access: startAccess, validation: startValidation, drilling: startDrilling }, redraw = {};
  const names = Object.keys(starters), tabs = names.map(n => $('tab-' + n));
  function open(name, focus) {
    names.forEach((n, i) => {
      const on = n === name; $(n).hidden = !on;
      tabs[i].setAttribute('aria-selected', String(on)); tabs[i].tabIndex = on ? 0 : -1;
      if (on && focus) tabs[i].focus();
    });
    if (redraw[name]) redraw[name](); else redraw[name] = starters[name]();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { open(names[i]); if (window.parent === window) history.replaceState(null, '', '#' + names[i]); });
    t.addEventListener('keydown', e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 2 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); open(names[(to + 3) % 3], true);
    });
  });
  open(names.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'access');
  let width = innerWidth, timer;
  addEventListener('resize', () => {
    if (innerWidth === width) return;                      // height changes when the page fits the frame
    width = innerWidth; clearTimeout(timer);
    timer = setTimeout(() => { const n = names.find(k => !$(k).hidden); redraw[n](); }, 120);
  });
})();
