const ICO_BACK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
/* --- Bystríkova hvezdáreň: správne odpovede = hviezdy, dieťa ich spája do vlastných súhvezdí --- */
const SKY_TPL = {
  5: [[[10, 60], [30, 20], [60, 10], [90, 30], [70, 72]], [[10, 30], [40, 8], [72, 28], [62, 72], [20, 70]]],
  6: [[[5, 50], [25, 18], [55, 12], [85, 25], [95, 60], [60, 72]], [[15, 15], [50, 5], [86, 20], [72, 55], [35, 75], [8, 50]]],
  7: [[[5, 42], [25, 10], [55, 22], [85, 8], [96, 46], [66, 76], [30, 66]], [[10, 72], [18, 32], [45, 10], [76, 20], [95, 52], [70, 76], [44, 54]]]
};
const SKY_ADJ = ['Veľký', 'Malý', 'Lietajúci', 'Trblietavý', 'Bystrý', 'Usmiaty', 'Nočný', 'Strieborný', 'Zlatý', 'Tajomný'];
const SKY_NOUN = { mat: ['Plusák', 'Násobkovec', 'Počtár', 'Medveď', 'Drak', 'Kalkulák'], sjl: ['Písmenkár', 'Slabikár', 'Ypsilon', 'Sokol', 'Ježko', 'Básnik'], prv: ['Objaviteľ', 'Lesník', 'Jeleň', 'Delfín', 'Zajac', 'Bocian'], ang: ['Drak', 'Delfín', 'Sokol', 'Cestovateľ'] };
const SKY_COL = { mat: '#FCD86F', sjl: '#FFB8CF', prv: '#9FE3B0', ang: '#B9A9F2' };
const skyOf = p => (p.sky = p.sky || {});
const skyN = c => 5 + (c >= 20 ? 1 : 0) + (c >= 40 ? 1 : 0);
function skyPts(id, n) { const r = seeded('sky' + id); const t = SKY_TPL[n][r() < .5 ? 0 : 1]; const flip = r() < .5; return t.map(([x, y]) => [flip ? 100 - x : x, y]); }
function skyData(p) {
  const sky = skyOf(p); const done = [], wait = [];
  for (const id in p.topics || {}) {
    const t = TOPIC[id], ts = p.topics[id]; if (!t || !(t.g > 0)) continue;
    if (sky[id]) { const rev = (p.review || []).filter(x => x.id === id && x.due <= dayStart(0)).length; done.push({ id, t, s: sky[id], n: sky[id].l.reduce((m, [a, b]) => Math.max(m, a + 1, b + 1), 0), rev }); }
    else if ((ts.correct || 0) >= 6) wait.push({ id, t, n: skyN(ts.correct) });
  }
  done.sort((a, b) => a.s.t - b.s.t); wait.sort((a, b) => (p.topics[b.id].correct || 0) - (p.topics[a.id].correct || 0));
  const total = Object.entries(p.topics || {}).reduce((a, [id, v]) => a + (TOPIC[id] ? v.correct || 0 : 0), 0);
  return { done, wait, total };
}
/* hviezda so žiarou */
const skyStar = (x, y, r, c, cls = '') => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r * 3.2}" fill="${c}" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="${c}" opacity=".26"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/></g>`;
function skyHull(pts) {
  const P2 = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (P2.length < 3) return '';
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const q of P2) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of P2.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const h = lo.slice(0, -1).concat(up.slice(0, -1)); const cx = h.reduce((a, q) => a + q[0], 0) / h.length, cy = h.reduce((a, q) => a + q[1], 0) / h.length;
  const e = h.map(([x, y]) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; return [x + dx / d * 12, y + dy / d * 12]; });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = ''; const m0 = mid(e[e.length - 1], e[0]); s = `M${m0[0].toFixed(1)} ${m0[1].toFixed(1)}`;
  e.forEach((q, i) => { const m = mid(q, e[(i + 1) % e.length]); s += ` Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }); return s + 'Z';
}
let SKYFRESH = null;
VIEWS.sky = () => {
  const p = P(); const D = skyData(p); const items = D.done.concat(D.wait.slice(0, 2).map(x => ({ ...x, pend: 1 })));
  const rows = Math.max(2, Math.ceil(items.length / 2)); const hy = 110 + rows * 150 + 230; const H = hy + 240;
  const r = seeded('bg' + p.id); let bg = ''; for (let i = 0; i < 70; i++) { const x = (r() * 390).toFixed(0), y = (70 + r() * (H - 300)).toFixed(0); bg += `<circle class="sktw" cx="${x}" cy="${y}" r="${(.5 + r()).toFixed(1)}" fill="#fff" style="animation-delay:${(r() * 3).toFixed(1)}s;animation-duration:${(2 + r() * 2).toFixed(1)}s"/>`; }
  let g = '', labels = '';
  items.forEach((x, i) => {
    const col = i % 2, row = Math.floor(i / 2); const ox = col ? 214 : 34, oy = 110 + row * 150 + (col ? 46 : 0); const sc = 1.4;
    const pts = skyPts(x.id, x.n).map(([a, b]) => [ox + a * sc, oy + b * sc * .9]); const c = x.rev ? '#FFB4A8' : SKY_COL[x.t.s] || '#FCD86F';
    if (x.pend) { g += pts.map(([a, b]) => skyStar(a, b, 3.8, '#BFE3FF', 'skpend')).join(''); labels += `<button class="sklab skl-new press" data-a="sky-connect" data-id="${x.id}" style="left:${(ox - 6) / 3.9}%;top:${oy + 92}px"><b>${x.n} nových hviezd</b><small>${esc(x.t.name)} · spoj ich</small></button>`; return; }
    const fresh = SKYFRESH === x.id; const hull = skyHull(pts);
    g += `<g class="skc${x.rev ? ' skblink' : ''}${fresh ? ' skfresh' : ''}">${hull ? `<path class="skhull" d="${hull}" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 5" opacity="${fresh ? .7 : .3}"/>` : ''}${x.s.l.map(([a, b]) => pts[a] && pts[b] ? `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity=".8"/>` : '').join('')}${pts.map(([a, b]) => skyStar(a, b, 2.8, c)).join('')}</g>`;
    labels += x.rev ? `<button class="sklab skl-rev press" data-a="sky-rev" data-id="${x.id}" style="left:${(ox - 6) / 3.9}%;top:${oy + 92}px"><b>Bliká: zopakuj</b><small>${esc(x.t.name)} · 3 otázky</small></button>` : `<button class="sklab press" data-a="sky-tip" data-id="${x.id}" style="left:${(ox - 6) / 3.9}%;top:${oy + 92}px"><b>${esc(x.s.n)}</b><small>${esc(x.t.name)}</small></button>`;
  });
  const hill = `<path d="M0 ${hy + 40} C90 ${hy} 200 ${hy + 16} 260 ${hy - 4} C320 ${hy - 22} 360 ${hy - 10} 390 ${hy - 14} V${H} H0Z" fill="#26306A"/><path d="M0 ${hy + 80} C120 ${hy + 50} 230 ${hy + 70} 390 ${hy + 46} V${H} H0Z" fill="#1D2552"/>
  <g transform="translate(316 ${hy - 20})"><rect x="-26" y="10" width="52" height="40" fill="#2B3466" stroke="#0B1030" stroke-width="2.4"/><path d="M-30 12 C-30 -22 30 -22 30 12Z" fill="#C9D3E0" stroke="#0B1030" stroke-width="2.4"/><path d="M2 -8 L26 -30" stroke="#C9D3E0" stroke-width="7" stroke-linecap="round"/><rect x="-8" y="28" width="14" height="22" rx="7" fill="#FCD86F" stroke="#0B1030" stroke-width="2"/></g>
  <g transform="translate(214 ${hy + 6}) rotate(-32)"><rect x="-6" y="-8" width="64" height="16" rx="6" fill="#C9744A" stroke="#0B1030" stroke-width="2.4"/><rect x="54" y="-11" width="12" height="22" rx="4" fill="#E0A26E" stroke="#0B1030" stroke-width="2.4"/><circle cx="66" cy="0" r="6" fill="#9BD3FF" opacity=".8"/></g><path d="M208 ${hy + 30} L194 ${hy + 80} M208 ${hy + 30} L222 ${hy + 80} M208 ${hy + 30} V${hy + 82}" stroke="#8A5530" stroke-width="4" stroke-linecap="round"/>`;
  const svg = `<svg class="sksvg" viewBox="0 0 390 ${H}" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><rect width="390" height="${H}" fill="#141040"/><path d="M-40 260 C80 160 260 220 440 120" stroke="#2A2C66" stroke-width="80" fill="none" opacity=".35"/>${bg}<line class="skshoot" x1="300" y1="70" x2="340" y2="50" stroke="#fff" stroke-width="2" stroke-linecap="round"/>${g}${hill}</svg>`;
  const nw = D.wait.length;
  const card = nw ? `<button class="card skcard press" data-a="sky-connect" data-id="${D.wait[0].id}"><span class="skci"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><line x1="8" y1="24" x2="17" y2="9" stroke="#FCD86F" stroke-width="2"/><line x1="17" y1="9" x2="27" y2="20" stroke="#FCD86F" stroke-width="2"/><circle cx="8" cy="24" r="3.4" fill="#fff"/><circle cx="17" cy="9" r="3.4" fill="#fff"/><circle cx="27" cy="20" r="3.4" fill="#fff"/></svg></span><span class="grow"><b>Spoj nové súhvezdie</b><small>${D.wait[0].n} hviezd z témy ${esc(D.wait[0].t.name)}</small></span><span class="skgo">Spojiť</span></button>`
    : `<div class="card skcard"><span class="skci">${bearSvg('')}</span><span class="grow"><b>${D.done.length ? 'Všetky hviezdy sú spojené' : 'Obloha čaká na prvé hviezdy'}</b><small>${D.done.length ? 'Uč sa ďalej a zapáliš nové.' : 'Odpovedz správne aspoň na 6 otázok z jednej témy.'}</small></span></div>`;
  return `<main class="view skview nopad"><div class="skwrap" style="height:${H}px">${svg}${labels}<div class="skbear" style="top:${hy - 70}px">${bearSvg('')}</div></div>
  <div class="sktop"><button class="iconbtn press" data-a="back-games" aria-label="Späť">${ICO_BACK}</button><div><h1>Bystríkova hvezdáreň</h1><small>${D.total} ${plural(D.total, 'hviezda', 'hviezdy', 'hviezd')} · ${D.done.length} ${plural(D.done.length, 'súhvezdie', 'súhvezdia', 'súhvezdí')}</small></div></div>
  <div class="skdock">${card}</div></main>${nav('me')}`;
};
AFTER.sky = () => { if (SKYFRESH) { const f = SKYFRESH; SKYFRESH = null; const el = $('.skfresh'); if (el) { el.scrollIntoView({ block: 'center' }); try { confetti(80, .35); sfx('level'); } catch (e) { } } const s = skyOf(P())[f]; if (s) setTimeout(() => hint(`Súhvezdie ${s.n} ožilo!`), 500); } };
/* --- spájanie --- */
let SKC = null;
function skyNames(t) { const r = Math.random; const nn = SKY_NOUN[t.s] || SKY_NOUN.ang; const out = new Set(); while (out.size < 3) out.add(SKY_ADJ[Math.floor(r() * SKY_ADJ.length)] + ' ' + nn[Math.floor(r() * nn.length)]); return [...out]; }
function skyLinked(n, l) { if (!l.length) return false; const adj = Array.from({ length: n }, () => []); l.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); }); const seen = new Set([0]); const q = [0]; while (q.length) { const v = q.shift(); adj[v].forEach(w => { if (!seen.has(w)) { seen.add(w); q.push(w); } }); } return seen.size === n; }
VIEWS.skyc = () => {
  const t = TOPIC[SKC.id]; const ok = skyLinked(SKC.pts.length, SKC.links);
  const names = SKC.names.map(n => `<button class="skname press${SKC.name === n ? ' on' : ''}" data-a="sky-name" data-n="${esc(n)}">${esc(n)}</button>`).join('');
  return `<main class="view skview skcview nopad"><div class="sktop"><button class="iconbtn press" data-a="nav" data-v="sky" aria-label="Zavrieť">✕</button><div><h1>Spoj hviezdy prstom</h1><small>${esc(t.name)} · ${SKC.pts.length} hviezd</small></div></div>
  <svg id="skcsvg" class="skcsvg" viewBox="0 0 340 300" aria-label="Hviezdy na spojenie">${skcDraw()}</svg>
  <div class="sktip">${ok ? 'Súhvezdie je spojené! Teraz mu daj meno.' : 'Potiahni prstom od hviezdy k hviezde. Každá hviezda je otázka, ktorú už vieš.'}${SKC.links.length ? ' <button class="sklink" data-a="sky-reset">Začať znova</button>' : ''}</div>
  <section class="skname-sheet${ok ? ' ready' : ''}"><div class="skq">${bearSvg(ok ? 'cheer' : '')}<div><b>Ako sa bude volať?</b><small>Keď ho dokončíš, súhvezdie ožije.</small></div></div><div class="sknames">${names}<button class="skname alt press" data-a="sky-more">Iné mená</button></div><button class="btn primary block" data-a="sky-done" ${ok && SKC.name ? '' : 'disabled'}>Hotovo, pomenovať</button></section></main>`;
};
function skcDraw() { const c = SKY_COL[TOPIC[SKC.id].s] || '#FCD86F'; const deg = SKC.pts.map((_, i) => SKC.links.some(l => l.includes(i))); return `<g id="skl">${SKC.links.map(([a, b]) => { const A = SKC.pts[a], B = SKC.pts[b]; return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${c}" stroke-width="12" stroke-linecap="round" opacity=".18"/><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`; }).join('')}</g><line id="skdrag" stroke="#fff" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" x1="0" y1="0" x2="0" y2="0" opacity="0"/>${SKC.pts.map(([x, y], i) => skyStar(x, y, 4.4, deg[i] ? c : '#fff', 'skst' + (SKC.cur === i ? ' cur' : ''))).join('')}`; }
function skyConnect(id) { const p = P(); const ts = p.topics[id]; if (!TOPIC[id] || !ts) return; const n = skyN(ts.correct || 0); SKC = { id, pts: skyPts(id, n).map(([x, y]) => [30 + x * 2.8, 40 + y * 2.8]), links: [], cur: null, names: skyNames(TOPIC[id]), name: null }; sfx('whoosh'); go('skyc', {}, 'u'); }
AFTER.skyc = () => {
  const sv = $('#skcsvg'); if (!sv) return; const rd = $('.skname-sheet.ready'); if (rd) setTimeout(() => rd.scrollIntoView({ block: 'end', behavior: 'smooth' }), 120); const toS = e => { const m = sv.getScreenCTM(); if (!m) return [0, 0]; const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [pt.x, pt.y]; };
  const near = ([x, y]) => { let b = -1, bd = 30; SKC.pts.forEach(([a, c], i) => { const d = Math.hypot(a - x, c - y); if (d < bd) { bd = d; b = i; } }); return b; };
  const redraw = () => { sv.innerHTML = skcDraw(); };
  const add = (a, b) => { if (a === b || SKC.links.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return false; SKC.links.push([a, b]); sfx('pop'); buzz(10); return true; };
  let down = false;
  sv.addEventListener('pointerdown', e => { const i = near(toS(e)); if (i < 0) return; e.preventDefault(); try { sv.setPointerCapture(e.pointerId); } catch (x) { } down = true; if (SKC.cur != null && SKC.cur !== i) { add(SKC.cur, i); } SKC.cur = i; sfx('tap'); redraw(); });
  sv.addEventListener('pointermove', e => { if (!down || SKC.cur == null) return; e.preventDefault(); const q = toS(e); const i = near(q); if (i >= 0 && i !== SKC.cur) { add(SKC.cur, i); SKC.cur = i; redraw(); } const d = $('#skdrag'); if (d) { const A = SKC.pts[SKC.cur]; d.setAttribute('x1', A[0]); d.setAttribute('y1', A[1]); d.setAttribute('x2', q[0]); d.setAttribute('y2', q[1]); d.setAttribute('opacity', '1'); } });
  const up = () => { if (!down) return; down = false; const d = $('#skdrag'); if (d) d.setAttribute('opacity', '0'); if (skyLinked(SKC.pts.length, SKC.links)) { SKC.cur = null; if (!SKC.name) SKC.name = SKC.names[0]; sfx('star'); render(null); } };
  sv.addEventListener('pointerup', up); sv.addEventListener('pointercancel', up);
};
ACT['sky-connect'] = d => skyConnect(d.id);
ACT['sky-reset'] = () => { SKC.links = []; SKC.cur = null; sfx('back'); render(null); };
ACT['sky-name'] = d => { SKC.name = d.n; sfx('tap'); render(null); };
ACT['sky-more'] = () => { SKC.names = skyNames(TOPIC[SKC.id]); SKC.name = SKC.names[0]; sfx('pop'); render(null); };
ACT['sky-done'] = () => { const p = P(); if (!SKC || !skyLinked(SKC.pts.length, SKC.links)) return; skyOf(p)[SKC.id] = { n: SKC.name || SKC.names[0], l: SKC.links, t: Date.now() }; p.coins = (p.coins || 0) + 5; save(); SKYFRESH = SKC.id; SKC = null; go('sky', {}, 'b'); };
ACT['sky-tip'] = d => { const p = P(); const s = skyOf(p)[d.id]; if (!s) return; sfx('star'); hint(`${s.n} – súhvezdie z témy ${TOPIC[d.id].name}.`); };
ACT['sky-rev'] = d => startQuiz([d.id], 'quiz', { v: 'sky', p: {} });
function skyCardMe(p) { const D = skyData(p); const blink = D.done.filter(x => x.rev).length; return `<button class="card gcard skme press" data-a="nav" data-v="sky"><span class="gmini skmini"><svg width="96" height="38" viewBox="0 0 96 38" aria-hidden="true"><line x1="12" y1="28" x2="34" y2="10" stroke="#FCD86F" stroke-width="2"/><line x1="34" y1="10" x2="58" y2="20" stroke="#FCD86F" stroke-width="2"/><line x1="58" y1="20" x2="84" y2="8" stroke="#FCD86F" stroke-width="2"/>${[[12, 28], [34, 10], [58, 20], [84, 8], [76, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#FCD86F" opacity=".3"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('')}</svg></span><span class="gtx"><b>Hvezdáreň</b><small>${D.wait.length ? `${D.wait.length} ${plural(D.wait.length, 'súhvezdie čaká', 'súhvezdia čakajú', 'súhvezdí čaká')} na spojenie` : blink ? `${blink} ${plural(blink, 'súhvezdie bliká', 'súhvezdia blikajú', 'súhvezdí bliká')}` : `${D.total} ${plural(D.total, 'hviezda', 'hviezdy', 'hviezd')} na oblohe`}</small></span>${D.wait.length + blink ? `<em>${D.wait.length + blink}</em>` : ''}</button>`; }
