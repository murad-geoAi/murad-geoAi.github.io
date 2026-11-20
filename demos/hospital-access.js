/* UI for the independently testable synthetic access model. */
(function () {
  'use strict';
  const M = window.AccessModel, $ = id => document.getElementById(id);
  const dry = M.solve(0, .3, -1), fmt = value => value.toLocaleString('en-US');
  const svg = (tag, attrs, text) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k,v]) => el.setAttribute(k,v));
    if (text !== undefined) el.textContent = text;
    return el;
  };
  M.nodes.filter(n => n.population).forEach(n => {
    const option = document.createElement('option'); option.value = n.id; option.textContent = n.name; $('community').append(option);
  });
  $('community').value = '28';
  function update() {
    const level = +$('level').value, depth = +$('depth').value, limit = +$('limit').value;
    const offline = +$('hospital').value, selected = +$('community').value;
    const result = M.solve(level, depth, offline), metric = M.metrics(result, limit), baseline = M.metrics(dry, limit);
    $('level-value').textContent = level.toFixed(2) + ' m';
    $('coverage').textContent = metric.coverage.toFixed(1) + '%';
    $('coverage-change').textContent = (metric.coverage - baseline.coverage).toFixed(1) + ' percentage points vs dry baseline';
    $('isolated').textContent = fmt(metric.isolated);
    $('closed').textContent = metric.closed + ' / ' + M.edges.length;
    $('road-count').textContent = fmt(metric.total) + ' synthetic residents';
    const map = $('network');
    Array.from(map.children).filter(el => !['title','desc'].includes(el.tagName)).forEach(el => el.remove());
    // Illustrative hazard corridor. Link closure is calculated from road elevation, not this shading.
    map.append(svg('path',{d:'M325 0 C390 100 350 200 325 280 S295 360 310 420',fill:'none',stroke:'#f0ddd4','stroke-width':18 + level * 75,opacity:'.65'}));
    map.append(svg('text',{x:18,y:409,fill:'#6b6862','font-size':10},'Shaded corridor is illustrative; link elevations determine closures.'));
    M.edges.forEach((e,i) => {
      const a = M.nodes[e.a], b = M.nodes[e.b];
      map.append(svg('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:result.closed[i] ? '#a94f32' : '#998c77','stroke-width':result.closed[i] ? 2.6 : 1.5,'stroke-dasharray':result.closed[i] ? '5 4' : 'none'}));
    });
    function drawRoute(ids, baseline) {
      if(ids.length < 2) return;
      map.append(svg('polyline',{points:ids.map(id => M.nodes[id].x+','+M.nodes[id].y).join(' '),fill:'none',stroke:baseline ? '#6b6862' : '#23211e','stroke-width':baseline ? 6 : 3.5,'stroke-dasharray':baseline ? '2 7' : 'none','stroke-linecap':'round','stroke-linejoin':'round'}));
    }
    drawRoute(M.route(dry, selected),true); drawRoute(M.route(result, selected),false);
    M.nodes.forEach(n => {
      const hospital = M.hospitals.some(h => h.id === n.id), unreachable = !Number.isFinite(result.dist[n.id]);
      if (n.id === selected) map.append(svg('circle',{cx:n.x,cy:n.y,r:15,fill:'none',stroke:'#a94f32','stroke-width':2}));
      const shape = hospital ? svg('rect',{x:n.x-11,y:n.y-11,width:22,height:22,rx:4,fill:n.id === offline ? '#f2ede4' : '#23211e',stroke:'#23211e'}) : svg('circle',{cx:n.x,cy:n.y,r:4+Math.sqrt(n.population)/10,fill:unreachable ? '#f0ddd4' : '#faf7f2',stroke:unreachable ? '#a94f32' : '#6b6862','stroke-width':1.5});
      shape.append(svg('title',{},n.name + (hospital ? (n.id === offline ? ': offline' : ': operating') : ': '+fmt(n.population)+' residents')));map.append(shape);
      if(hospital || unreachable) map.append(svg('text',{x:n.x,y:n.y+4,'text-anchor':'middle','font-size':hospital ? 12 : 11,'font-weight':700,fill:hospital && n.id !== offline ? '#fff' : '#a94f32'},hospital ? (n.id === offline ? '×' : 'H') : '×'));
    });
    const node = M.nodes[selected], time = result.dist[selected], destination = M.nodes[result.target[selected]];
    $('route-summary').textContent = node.name + ' · ' + fmt(node.population) + ' residents. Dry: ' + dry.dist[selected] + ' min. ' + (Number.isFinite(time) ? 'Now: ' + time + ' min to ' + destination.name + ' (' + (time-dry.dist[selected]) + ' min added). ' + (time <= limit ? 'Within' : 'Outside') + ' the ' + limit + '-minute threshold.' : 'Now: isolated. No route to an operating hospital.');
    const activeBar = Math.round(level / .2);
    Array.from($('bars').children).forEach((button,i) => {
      const coverage = M.metrics(M.solve(i*.2,depth,offline),limit).coverage;
      button.style.setProperty('--coverage',coverage+'%');
      button.setAttribute('aria-label',(i*.2).toFixed(1)+' m: '+coverage.toFixed(1)+' percent within '+limit+' minutes');
      button.setAttribute('aria-pressed',String(i === activeBar));
      button.title = button.getAttribute('aria-label'); button.firstChild.textContent = Math.round(coverage)+'%';
    });
  }
  for(let i=0;i<=12;i++) {
    const button = document.createElement('button'); button.type = 'button';button.append(document.createElement('span'));
    button.addEventListener('click',() => {$('level').value=(i*.2).toFixed(2);update();});$('bars').append(button);
  }
  ['level','depth','limit','hospital','community'].forEach(id => $(id).addEventListener('input',update));
  $('reset').addEventListener('click',() => {
    $('level').value='.8';$('depth').value='0.30';$('limit').value='30';$('hospital').value='-1';$('community').value='28';update();
  });
  update();$('interactive').hidden=false;
})();
