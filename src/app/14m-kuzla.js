/* --- Kreslené kúzla: dieťa prstom nakreslí číslicu, písmeno alebo tvar správnym ťahom a vec ožije --- */
const KZ_ARC = (cx, cy, rx, ry, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const KZ = {
  '0': { s: [KZ_ARC(50, 50, 28, 40, -90, -450)], k: 'num' },
  '1': { s: [[[30, 30], [55, 10], [55, 90]]], k: 'num' },
  '2': { s: [[[25, 28], [35, 14], [55, 10], [72, 20], [72, 38], [55, 58], [25, 90], [78, 90]]], k: 'num' },
  '3': { s: [[[28, 18], [50, 10], [70, 20], [70, 38], [50, 48], [72, 60], [72, 80], [50, 92], [26, 82]]], k: 'num' },
  '4': { s: [[[60, 10], [22, 65], [80, 65]], [[62, 35], [62, 92]]], k: 'num' },
  '5': { s: [[[32, 10], [28, 45], [50, 40], [70, 52], [70, 76], [50, 90], [26, 82]], [[32, 10], [74, 10]]], k: 'num' },
  '6': { s: [[[68, 14], [48, 10], [30, 30], [26, 62], [36, 86], [56, 90], [72, 74], [66, 54], [48, 50], [30, 62]]], k: 'num' },
  '7': { s: [[[25, 12], [75, 12], [40, 90]]], k: 'num' },
  '8': { s: [[[50, 48], [30, 32], [34, 14], [50, 10], [66, 14], [70, 32], [50, 48], [28, 66], [32, 86], [50, 92], [68, 86], [72, 66], [50, 48]]], k: 'num' },
  '9': { s: [[[70, 34], [60, 14], [44, 10], [30, 22], [32, 40], [50, 46], [70, 34], [70, 60], [60, 90]]], k: 'num' },
  S: { s: [[[72, 20], [55, 10], [34, 14], [28, 30], [46, 46], [66, 56], [72, 74], [56, 90], [32, 88], [24, 78]]], e: '🐍', n: 'had', w: 'Hadík sa plazí!' },
  C: { s: [[[72, 22], [56, 10], [34, 14], [24, 40], [26, 66], [40, 88], [60, 90], [74, 78]]], e: '🌙', n: 'mesiac', w: 'Rozžiaril sa mesiac!' },
  O: { s: [KZ_ARC(50, 50, 36, 40, -90, -450)], e: '🍩', n: 'šiška', w: 'Mňam, šiška!' },
  V: { s: [[[22, 12], [50, 90], [78, 12]]], e: '🐦', n: 'vtáčik', w: 'Vtáčik roztiahol krídla!' },
  Z: { s: [[[24, 14], [76, 14], [24, 88], [76, 88]]], e: '⚡', n: 'blesk', w: 'Zablyslo sa!' },
  M: { s: [[[18, 90], [22, 12], [50, 60], [78, 12], [82, 90]]], e: '🏔️', n: 'hory', w: 'Vyrástli hory!' },
  L: { s: [[[30, 10], [30, 88], [76, 88]]], e: '🦒', n: 'žirafa', w: 'Žirafa natiahla krk!' },
  T: { s: [[[18, 12], [82, 12]], [[50, 12], [50, 90]]], e: '🌳', n: 'strom', w: 'Vyrástol strom!' },
  A: { s: [[[16, 90], [50, 10], [84, 90]], [[30, 60], [70, 60]]], e: '🏠', n: 'domček', w: 'Postavil sa domček!' },
  trojuholník: { s: [[[50, 12], [16, 84], [84, 84], [50, 12]]], e: '⛰️', n: 'kopec', w: 'Vyrástol kopec!', closed: 1 },
  štvorec: { s: [[[20, 20], [20, 80], [80, 80], [80, 20], [20, 20]]], e: '🎁', n: 'darček', w: 'Čaká ťa darček!', closed: 1 },
  kruh: { s: [KZ_ARC(50, 50, 38, 38, -90, -450)], e: '☀️', n: 'slniečko', w: 'Vyšlo slniečko!', closed: 1 }
};
const KZ_NUMOBJ = ['⭐', '🍎', '🎈', '🦆'];
function kzPlan(g) { const digits = '0123456789'.split(''), letters = 'SCOVZMLTA'.split(''), shapes = ['trojuholník', 'štvorec', 'kruh']; const pk = (a, n) => shuffle(a.slice()).slice(0, n); const set = g <= 1 ? [...pk(digits.filter(d => d !== '0'), 3), ...pk(letters, 2), ...pk(shapes, 1)] : g === 2 ? [...pk(digits, 2), ...pk(letters, 3), ...pk(shapes, 1)] : [...pk(digits, 2), ...pk(letters, 2), ...pk(shapes, 2)]; return shuffle(set); }
let KZS = null;
function startMagic(bonus) { const p = P(); KZS = { list: kzPlan(p.grade || 1).slice(0, bonus ? 1 : 99), i: 0, miss: 0, strokes: [], ok: false }; sfx('whoosh'); go('magic', {}, 'u'); }
const kzName = g => KZ[g].k === 'num' ? `číslicu ${g}` : KZ[g].closed ? g : `písmeno ${g}`;
/* geometria: prevzorkovanie a porovnanie */
function kzLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function kzRes(pts, n = 32) { if (pts.length < 2) return Array(n).fill(pts[0] || [0, 0]); const L = kzLen(pts), step = L / (n - 1); const out = [pts[0]]; let acc = 0, i = 1, prev = pts[0]; while (out.length < n && i < pts.length) { const cur = pts[i]; const d = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]); if (acc + d >= step && d > 0) { const t = (step - acc) / d; const q = [prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])]; out.push(q); prev = q; acc = 0; } else { acc += d; prev = cur; i++; } } while (out.length < n) out.push(pts[pts.length - 1]); return out; }
function kzNorm(strokes) { const all = strokes.flat(); const xs = all.map(p => p[0]), ys = all.map(p => p[1]); const x0 = Math.min(...xs), y0 = Math.min(...ys); const w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; const s = 100 / Math.max(w, h, 1); const ox = (100 - w * s) / 2, oy = (100 - h * s) / 2; return strokes.map(st => st.map(([x, y]) => [(x - x0) * s + ox, (y - y0) * s + oy])); }
const kzDist = (a, b) => a.reduce((t, p, i) => t + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) / a.length;
function kzCheck(g, user) {
  const T = KZ[g]; if (user.length !== T.s.length) return { ok: false, why: T.s.length === 1 ? 'Skús to jedným ťahom, bez zdvihnutia prsta.' : `Toto sa kreslí na ${T.s.length} ťahy. Sleduj čísla pri zelených bodkách.` };
  const U = kzNorm(user).map(s => kzRes(s)), M = kzNorm(T.s).map(s => kzRes(s)); let worst = 0, rev = false;
  for (let k = 0; k < M.length; k++) { let d = kzDist(U[k], M[k]); const dr = kzDist(U[k].slice().reverse(), M[k]);
    if (T.closed) { for (let sh = 0; sh < 32; sh += 2) { const rot = U[k].slice(sh).concat(U[k].slice(0, sh)); d = Math.min(d, kzDist(rot, M[k]), kzDist(rot.slice().reverse(), M[k])); } }
    else if (dr < d * .6 && dr < 20) rev = true; worst = Math.max(worst, d); }
  if (rev) return { ok: false, why: 'Kreslíš opačným smerom. Začni pri zelenej bodke.' };
  return worst < 13.5 ? { ok: true } : { ok: false, why: 'Skoro! Skús ísť presnejšie po bodkách.' };
}
/* predloha: bodkovaná cesta, zelený začiatok s číslom ťahu, šípky smeru */
function kzGuide(g) { const T = KZ[g]; const map = ([x, y]) => [30 + x * 2.4, 30 + y * 2.4]; let s = '';
  T.s.forEach((st, k) => { const P2 = st.map(map); s += `<polyline points="${P2.map(p => p.join(',')).join(' ')}" fill="none" stroke="#C9B9F2" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><polyline points="${P2.map(p => p.join(',')).join(' ')}" fill="none" stroke="#7C66D6" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" stroke-linejoin="round"/>`;
    const R = kzRes(P2, 6); for (let i = 1; i < 5; i++) { const [x, y] = R[i], [x2, y2] = R[i + 1]; const a = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI; s += `<path d="M-6 -6 L4 0 L-6 6" fill="none" stroke="#7C66D6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"/>`; }
    const [sx, sy] = P2[0]; s += `<circle class="kzstart" cx="${sx}" cy="${sy}" r="13" fill="#3E9A5A" stroke="#fff" stroke-width="3"/><text x="${sx}" y="${sy + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="sans-serif">${k + 1}</text>`; });
  return `<svg class="kzguide" viewBox="0 0 300 300" aria-hidden="true">${s}</svg>`; }
const KZ_HAT = '<svg class="kzhat" viewBox="0 0 80 70" aria-hidden="true"><path d="M8 58 C20 52 60 52 72 58 C60 64 20 64 8 58Z" fill="#4E3BA8" stroke="#2A2340" stroke-width="2.4"/><path d="M18 56 C26 36 30 20 46 4 C46 20 52 36 62 56Z" fill="#7C66D6" stroke="#2A2340" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 40 l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z M46 26 l1.4 3 3 .4-2.2 2 .6 3-2.8-1.6-2.8 1.6.6-3-2.2-2 3-.4z" fill="#FCD86F"/></svg>';
VIEWS.magic = () => {
  const g = KZS.list[KZS.i]; const T = KZ[g]; const dots = KZS.list.map((_, i) => `<i class="${i < KZS.i ? 'ok' : i === KZS.i ? 'cur' : ''}"></i>`).join('');
  const reward = KZS.ok ? (T.k === 'num' ? `<div class="kzwin">${Array.from({ length: +g }, (_, i) => `<span style="animation-delay:${i * 120}ms">${KZ_NUMOBJ[KZS.i % KZ_NUMOBJ.length]}</span>`).join('') || '<span class="kz0">💨</span>'}</div>` : `<div class="kzwin one"><span>${T.e}</span></div>`) : '';
  return `<main class="view nonav kzview"><div class="qtop"><button class="iconbtn press" data-a="quit-magic" aria-label="Ukončiť">✕</button><div class="ckhead"><b>Kreslené kúzla</b><span class="ckdots">${dots}</span></div><button class="iconbtn press" data-a="kz-say" aria-label="Povedať nahlas">🔊</button></div>
  <section class="kzask"><span class="kzbear">${bearSvg(KZS.ok ? 'cheer' : '')}${KZ_HAT}</span><div><small>Kúzlo ${KZS.i + 1} z ${KZS.list.length}</small><b>${KZS.ok ? (T.k === 'num' ? `Abrakadabra! ${g === '0' ? 'Nula, nič… puf!' : `${g} ${plural(+g, 'kúzielko', 'kúzielka', 'kúzielok')}!`}` : `Abrakadabra! ${esc(T.w)}`) : `Nakresli ${esc(kzName(g))}. Začni pri zelenej bodke.`}</b></div></section>
  <div class="kzpad${KZS.ok ? ' done' : ''}" id="kzpad">${kzGuide(g)}<canvas id="kzc" width="300" height="300" aria-label="Plocha na kreslenie"></canvas>${reward}</div>
  <div class="ckrow">${KZS.ok ? `<button class="btn primary" data-a="kz-next" style="grid-column:1/-1">${KZS.i + 1 >= KZS.list.length ? 'Hotovo' : 'Ďalšie kúzlo'}</button>` : `<button class="btn" data-a="kz-clear">Zmazať</button><button class="btn primary" data-a="kz-check">Čaruj!</button>`}</div></main>`;
};
AFTER.magic = () => {
  const c = $('#kzc'); if (!c) return; if (!KZS.said) { KZS.said = 1; setTimeout(() => ACT['kz-say'](), 400); }
  if (KZS.ok) return; const dpr = Math.min(2, window.devicePixelRatio || 1); c.width = 300 * dpr; c.height = 300 * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); x.lineCap = 'round'; x.lineJoin = 'round';
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height]; };
  const paint = () => { x.clearRect(0, 0, 300, 300); KZS.strokes.forEach(st => { if (st.length < 2) return; x.beginPath(); x.moveTo(st[0][0], st[0][1]); st.forEach(p => x.lineTo(p[0], p[1])); x.shadowColor = '#FCD86F'; x.shadowBlur = 14; x.strokeStyle = '#F4A21E'; x.lineWidth = 14; x.stroke(); x.shadowBlur = 0; x.strokeStyle = '#FFF3C4'; x.lineWidth = 5; x.stroke(); }); };
  let cur = null; paint();
  c.addEventListener('pointerdown', e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (z) { } cur = [pos(e)]; KZS.strokes.push(cur); sfx('tap'); });
  c.addEventListener('pointermove', e => { if (!cur) return; e.preventDefault(); const q = pos(e); const l = cur[cur.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 2) { cur.push(q); paint(); if (Math.random() < .25 && !document.documentElement.classList.contains('lite')) { const s = document.createElement('i'); s.className = 'kzspark'; const r = c.getBoundingClientRect(); s.style.left = (q[0] * r.width / 300) + 'px'; s.style.top = (q[1] * r.height / 300) + 'px'; $('#kzpad').appendChild(s); setTimeout(() => s.remove(), 600); } } });
  const up = () => { if (!cur) return; if (cur.length < 3) KZS.strokes.pop(); cur = null; paint(); if (KZS.strokes.length >= KZ[KZS.list[KZS.i]].s.length) setTimeout(() => ACT['kz-check'](), 250); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
};
ACT['kz-say'] = () => { const g = KZS.list[KZS.i]; const T = KZ[g]; say(KZS.ok ? (T.k === 'num' ? `Abrakadabra! ${g}.` : `Abrakadabra! ${T.w}`) : `Nakresli ${kzName(g)}. Začni pri zelenej bodke a ťahaj podľa šípok.`); };
ACT['kz-clear'] = () => { KZS.strokes = []; sfx('back'); render(null); };
ACT['kz-check'] = () => { if (!KZS || KZS.ok) return; const g = KZS.list[KZS.i]; if (!KZS.strokes.length) return hint('Najprv nakresli kúzlo prstom.'); const r = kzCheck(g, KZS.strokes);
  if (r.ok) { KZS.ok = true; sfx('level'); buzz([20, 40, 20]); try { confetti(70, .45); } catch (e) { } render(null); setTimeout(() => ACT['kz-say'](), 300); return; }
  KZS.miss++; sfx('no'); buzz([20, 30, 20]); hint(r.why); KZS.strokes = []; const pad = $('#kzpad'); if (pad) { pad.classList.remove('ckbad'); void pad.offsetWidth; pad.classList.add('ckbad'); } setTimeout(() => render(null), 450); };
ACT['kz-next'] = () => { KZS.i++; KZS.ok = false; KZS.strokes = []; KZS.said = 0; if (KZS.i >= KZS.list.length) { if (BONUS) { const m = KZS.miss; KZS = null; return bonusEnd(m); } const p = P(); const before = p.xp; const xp = Math.max(15, 40 - KZS.miss * 3); gain(p, xp); logAct('magic', null, KZS.list.length, KZS.list.length + KZS.miss); touchStreak(p); checkBadges(p); save(); const mi = KZS.miss; KZS = null; go('result', { kind: 'magic', correct: null, total: null, miss: mi, xp, bonus: 0, before, after: p.xp, back: { v: 'games', p: {} } }, 'u'); return; } sfx('whoosh'); render(null); };
ACT['quit-magic'] = () => { KZS = null; if (BONUS) return bonusEnd(3); go('games', {}, 'b'); };
ACT['magic'] = () => startMagic();
