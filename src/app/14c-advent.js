/* Adventný stromček: zapne sa sám 1. 12. (celý december). Ukážka: localStorage bystrik.advday = číslo dňa. */
const ADV_ORN = ['⛄', '🔔', '🍪', '🦌', '⭐', '🎅', '🧦', '🍭', '🕯️', '🎁', '🧸', '💡', '❄️', '🎀', '🍬', '🔴', '🧤', '🟢', '🐧', '🟡', '🍫', '🛷', '🔵', '🌟'];
const ADV_GAMES = { 3: ['rocket', '🛷', 'Santove sane', 'Hra · leť so saňami ku hviezdam'], 8: ['balloons', '🎈', 'Vianočné gule', 'Hra · praskni správne gule'], 12: ['simon', '💡', 'Svetielka', 'Hra · zopakuj, ako svietia'], 16: ['fish', '🎣', 'Ľadový rybárik', 'Hra · chyť správnu rybku'], 20: ['run', '🦌', 'Sobí beh', 'Hra · beh zasneženým lesom'] };
const ADV_D6 = { 1: 'n1-mikulas', 3: 'e3-sviatky', 4: 'n4-svati' };
let ADVG = null, ADVNEW = -1;
function advDay() { let o = null; try { o = localStorage.getItem('bystrik.advday'); } catch (e) { } if (o) return Math.max(0, Math.min(31, +o || 0)); const d = new Date(); return d.getMonth() === 11 ? d.getDate() : 0; }
const ADV_ON = () => advDay() > 0;
const advOpen = () => Math.min(24, advDay());
function advState(p) { const y = new Date().getFullYear(); if (!p.adv || p.adv.y !== y) p.adv = { y, done: {}, orn: [], pend: [] }; return p.adv; }
const ADVPLAN = {};
function advPlan(g) {
  if (ADVPLAN[g]) return ADVPLAN[g];
  const cm = (t, s) => CURR[t.id] == null ? (s === 'prv' ? 0 : 3) : CURR[t.id];
  const pool = s => (SUBJECTS[s] ? SUBJECTS[s].topics : []).filter(t => t.g === g && cm(t, s) <= 3 && !SEASONAL[t.id] && t.id !== ADV_D6[g] && TOPIC[t.id] && modeOk(TOPIC[t.id], 'quiz')).sort((a, b) => cm(a, s) - cm(b, s)).map(t => t.id).filter((id, i, a) => a.indexOf(id) === i);
  const L = { mat: pool('mat'), sjl: pool('sjl'), prv: pool('prv') }, ix = { mat: 0, sjl: 0, prv: 0 }, rot = ['mat', 'sjl', 'prv']; let r = 0;
  const next = () => { for (let k = 0; k < 3; k++) { const s = rot[(r + k) % 3]; if (L[s].length) { r = (r + k + 1) % 3; const id = L[s][ix[s] % L[s].length]; ix[s]++; return id; } } return null; };
  const out = [null];
  for (let d = 1; d <= 24; d++) {
    if (d === 24) out.push({ k: 'mix' });
    else if (ADV_GAMES[d]) out.push({ k: 'game', g: ADV_GAMES[d] });
    else if (d === 6 && ADV_D6[g] && TOPIC[ADV_D6[g]]) out.push({ k: 'topic', id: ADV_D6[g] });
    else { const id = next(); out.push(id ? { k: 'topic', id } : { k: 'game', g: ADV_GAMES[12] }); }
  }
  return (ADVPLAN[g] = out);
}
function advInfo(g, d) { const it = advPlan(g)[d]; if (!it) return { i: '🎄', n: '', s: '' };
  if (it.k === 'mix') return { i: '🌟', n: 'Veľký vianočný kvíz', s: 'Mix z celého decembra' };
  if (it.k === 'game') return { i: it.g[1], n: it.g[2], s: it.g[3] };
  const t = TOPIC[it.id]; return { i: t.icon, n: t.name, s: (SUBJECTS[t.s] || {}).name || '' }; }
/* ktorý otvorený, ešte nesplnený deň patrí téme (pre označenie v úli a započítanie) */
function advDayOf(p, id) { if (!ADV_ON()) return 0; const st = advState(p), pl = advPlan(p.grade); for (let d = advOpen(); d >= 1; d--) if (!st.done[d] && pl[d] && pl[d].k === 'topic' && pl[d].id === id) return d; return 0; }
function advTodo(p) { const st = advState(p), o = advOpen(); if (!st.done[o]) return o; for (let d = 1; d <= o; d++) if (!st.done[d]) return d; return 0; }
function advStart(d) {
  const p = P(), st = advState(p); if (!ADV_ON()) return;
  if (d > advOpen()) { hint(`Toto okienko sa otvorí ${d}. decembra. Bystrík sa už teší!`); sfx('no'); return; }
  if (st.done[d]) { hint('Hotovo! Táto ozdoba už je tvoja.'); return; }
  const it = advPlan(p.grade)[d]; const back = { v: 'advent', p: {} }; sfx('tap');
  if (it.k === 'game') { ADVG = { d, t: Date.now() }; return startGame(it.g[0]); }
  if (it.k === 'mix') { const ids = advPlan(p.grade).filter(x => x && x.k === 'topic').map(x => x.id); startQuiz(shuffle(ids.slice()).slice(0, 8), 'quiz', back, { total: 10 }); Q.adv = d; return; }
  startQuiz([it.id], 'quiz', back); Q.adv = d;
}
function advQuizDone(p) { if (!ADV_ON() || !Q || !Q.total) return; const d = Q.adv || (Q.topicIds.length === 1 ? advDayOf(p, Q.topicIds[0]) : 0); if (!d || advState(p).done[d]) return;
  if (Q.correct / Q.total >= .6) advGrant(p, d); else setTimeout(() => hint('Skoro! Na vianočnú ozdobu treba aspoň 3 z 5. Skús to ešte raz!'), 1600); }
function advGameDone(p, gm) { const a = gm.adv; if (!a || !ADV_ON() || advState(p).done[a.d]) return; if (gm.score >= 3) advGrant(p, a.d); else setTimeout(() => hint('Skoro! Na ozdobu treba aspoň 3 body. Skús to ešte raz!'), 1600); }
function advGrant(p, d) { const st = advState(p); st.done[d] = Date.now(); st.pend.push(ADV_ORN[d - 1]); save(); setTimeout(() => advPopup(ADV_ORN[d - 1], 0), 3000); }
function advPopup(e, n) {
  if (document.querySelector('.over') || (typeof PENDING !== 'undefined' && PENDING.length) || UI.view === 'quiz' || UI.view === 'game') { if (n < 60) setTimeout(() => advPopup(e, n + 1), 900); return; }
  const o = document.createElement('div'); o.className = 'over advover';
  o.innerHTML = `<div class="card box advbox"><i class="advsnow" aria-hidden="true"></i><span class="advbig">${e}</span><h2>Získal(a) si ozdobu!</h2><p class="b muted">Zaves ju na svoj stromček, kam chceš.</p><button class="btn primary block" data-a="adv-hang">🎄 Zavesiť na stromček</button><button class="btn block" data-a="ov-close">Neskôr</button></div>`;
  document.body.appendChild(o); sfx('level'); try { confetti(90, .35); } catch (x) { } say('Získal si vianočnú ozdobu! Zaves ju na stromček.');
}
/* stromček (SVG 360 × 400) */
/* stromček podľa kresby (pôvodné súradnice kresby → scéna 360 × 400) */
const ADV_S = .6, ADV_TX = 180 - 380 * .6, ADV_TY = 374 - 527 * .6;
const ADV_TREE = 'M378 58 C392 92 404 124 430 148 C452 160 486 158 497 170 C503 180 490 187 474 186 C458 190 444 184 432 182 C456 206 500 236 542 252 C576 265 592 280 584 293 C576 304 554 299 540 301 C520 305 500 299 482 299 C520 330 578 360 624 380 C662 396 664 426 640 434 Q618 452 592 446 Q566 464 538 456 Q510 470 482 461 Q454 472 428 463 Q400 474 372 464 Q344 474 318 463 Q290 472 262 461 Q234 470 208 458 Q182 466 158 452 Q128 456 112 436 C98 414 122 392 160 374 C208 352 248 326 278 300 C258 303 232 306 206 301 C178 296 166 284 178 272 C208 254 288 214 330 182 C312 185 288 187 274 183 C256 177 257 165 270 158 C302 140 344 112 378 58Z';
function advOnTree(x, y) { const lx = (x - ADV_TX) / ADV_S, ly = (y - ADV_TY) / ADV_S; try { const el = document.getElementById('advtol'); if (el && el.isPointInFill) return el.isPointInFill(new DOMPoint(lx, ly)); } catch (e) { } if (ly < 70 || ly > 455) return false; const w = 45 + (ly - 60) * .68; return Math.abs(lx - 380) <= w; }
function advTreeSvg(st, id, mini) {
  const n = st.orn.length; const uid = id || 'm';
  /* ihličie: oblúčiky v rôznych odtieňoch */
  const NC = ['#2C7A3C', '#3E9A48', '#5CBF5A', '#7DD27A', '#1F5E2E'];
  const needles = [[378, 118], [355, 152], [402, 160], [330, 205], [372, 208], [420, 200], [300, 245], [342, 248], [388, 245], [432, 240], [468, 248], [262, 300], [300, 305], [340, 300], [382, 302], [424, 298], [462, 302], [500, 298], [244, 352], [284, 356], [326, 350], [370, 356], [414, 352], [456, 356], [498, 350], [540, 356], [214, 408], [256, 412], [300, 406], [344, 412], [388, 406], [432, 412], [476, 406], [520, 412], [562, 406], [598, 412]]
    .map(([x, y], k) => `<path d="M${x - 11} ${y} q11 12 22 0" stroke="${NC[(k * 7) % 5]}" stroke-width="${k % 3 ? 3 : 3.6}" fill="none" stroke-linecap="round" opacity="${k % 4 ? .85 : 1}"/>`).join('');
  /* sneh leží na vrchu koncov vetiev, s cencúľmi */
  const snow = (d, drips) => `<path d="${d}" fill="#FFFFFF"/><path d="${d}" fill="#DDE8FA" transform="translate(0 3)" opacity=".55"/><path d="${d}" fill="#FFFFFF"/>${drips || ''}`;
  const drip = (x, y, h) => `<path d="M${x - 5} ${y} Q${x - 4} ${y + h} ${x} ${y + h + 4} Q${x + 4} ${y + h} ${x + 5} ${y}Z" fill="#FFFFFF"/>`;
  const SNOW = [
    snow('M366 74 Q378 50 390 74 Q384 80 378 77 Q372 81 366 74Z'),
    snow('M262 162 Q280 142 316 140 Q328 142 322 150 Q300 156 282 168 Q268 174 262 162Z', drip(282, 167, 8) + drip(300, 158, 5)),
    snow('M440 150 Q468 144 494 162 Q500 172 490 174 Q470 166 448 164 Q436 160 440 150Z', drip(478, 170, 9)),
    snow('M178 270 Q200 246 248 242 Q262 244 256 254 Q226 264 204 280 Q184 290 178 270Z', drip(200, 280, 12) + drip(224, 266, 7)),
    snow('M500 250 Q540 252 580 280 Q588 292 576 292 Q548 280 512 268 Q494 262 500 250Z', drip(560, 288, 10) + drip(536, 278, 6)),
    snow('M114 418 Q140 396 186 398 Q206 404 196 414 Q160 418 132 440 Q110 446 114 418Z', drip(150, 428, 14) + drip(176, 418, 8)),
    snow('M560 392 Q610 386 644 414 Q650 428 636 428 Q604 416 572 410 Q552 404 560 392Z', drip(618, 424, 10)),
    snow('M300 456 Q340 444 384 452 Q392 462 376 464 Q340 462 310 468 Q294 468 300 456Z', drip(344, 464, 12)),
    snow('M330 318 Q360 306 400 314 Q414 322 400 326 Q370 324 344 330 Q326 330 330 318Z', drip(368, 326, 9)),
  ].join('');
  const hl = '<path d="M140 380 Q200 340 268 306" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/><path d="M516 262 l22 8 M600 384 l22 9" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
  const trunk = '<path d="M326 460 L438 460 L436 528 L325 528Z" fill="#6B4423" stroke="#2A1A0C" stroke-width="2"/><path d="M345 470 q-6 20 0 50 M372 466 q6 24 0 58 M412 470 q-6 22 2 52" stroke="#4A2E16" stroke-width="2" fill="none" opacity=".7"/><path d="M392 500 l8 -10 l8 10 l-8 10Z" fill="none" stroke="#4A2E16" stroke-width="2" opacity=".7"/>';
  /* svetielka a reťaz – orezané na tvar stromu */
  let lights = '';
  if (n >= 8) lights += '<path d="M300 170 Q380 200 460 172 M220 286 Q380 330 560 284 M150 400 Q380 450 630 398" fill="none" stroke="#FFC233" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>';
  if (n >= 3) { const c = ['#FFE27A', '#FF8A9B', '#8FE3FF', '#B9FFB0']; [[300, 460, 168, 8, 18], [214, 560, 286, 11, 26], [160, 620, 398, 14, 30], [258, 520, 230, 9, 16], [190, 590, 340, 12, 22]].forEach(([x1, x2, y0, k, sag], ri) => { for (let i = 0; i <= k; i++) { const tt = i / k, x = x1 + (x2 - x1) * tt, y = y0 + Math.sin(tt * Math.PI) * sag; const col = c[(i + ri) % 4]; lights += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="${col}" opacity=".22" class="advbulb" style="animation-delay:${((i + ri) % 4) * .3}s"/><circle class="advbulb" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${col}" stroke="rgba(0,0,0,.15)" style="animation-delay:${((i + ri) % 4) * .3}s"/>`; } }); }
  const star = `<g class="${n >= 24 ? 'advstar on' : 'advstar'}"><path d="M378 6 L390 32 L418 34 L396 52 L404 80 L378 64 L352 80 L360 52 L338 34 L366 32Z" fill="${n >= 24 ? '#FFD24A' : '#fff'}" opacity="${n >= 24 ? 1 : .22}" stroke="${n >= 24 ? '#E0A200' : 'none'}" stroke-width="3"/></g>`;
  const tree = `<g transform="translate(${ADV_TX} ${ADV_TY}) scale(${ADV_S})"><ellipse cx="380" cy="530" rx="200" ry="16" fill="#000" opacity=".16"/>${trunk}<path id="${id ? 'advtol' : ''}" d="${ADV_TREE}" fill="url(#advtg${uid})" stroke="#16391F" stroke-width="2.5" stroke-linejoin="round"/><path d="${ADV_TREE}" fill="url(#advts${uid})"/><g clip-path="url(#advtc${uid})">${needles}${hl}${lights}</g>${SNOW}${star}</g>`;
  const pres = n >= 15 ? '<g class="advpres"><rect x="232" y="352" width="34" height="28" rx="3" fill="#E5484D"/><rect x="246" y="352" width="6" height="28" fill="#FFD24A"/><rect x="230" y="346" width="38" height="8" rx="2" fill="#C8323A"/><rect x="274" y="360" width="26" height="20" rx="3" fill="#4C86F7"/><rect x="284" y="360" width="5" height="20" fill="#fff"/><rect x="96" y="356" width="30" height="24" rx="3" fill="#22A65A"/><rect x="108" y="356" width="6" height="24" fill="#FFD24A"/></g>' : '';
  const orn = st.orn.map((o, ix) => `<g class="advorn ${ix === ADVNEW ? 'new' : ''}" style="animation-delay:${(ix % 5) * .3}s"><line x1="${o.x}" y1="${o.y - 16}" x2="${o.x}" y2="${o.y - 7}" stroke="#FFE27A" stroke-width="1.5"/><text x="${o.x}" y="${o.y + 9}" font-size="22" text-anchor="middle">${o.e}</text></g>`).join('');
  const bg = mini ? '' : `${Array.from({ length: 26 }, (_, i) => `<circle class="advtw" cx="${(i * 71) % 360}" cy="${8 + (i * 43) % 230}" r="${i % 3 ? 1.1 : 1.8}" fill="#fff" style="animation-delay:${(i % 6) * .5}s"/>`).join('')}<g class="advshoot"><path d="M0 0 L-46 -14" stroke="url(#advsh)" stroke-width="2.4" stroke-linecap="round"/><circle r="2.4" fill="#fff"/></g><circle class="advmoon" cx="300" cy="62" r="34" fill="#FFF3C4" opacity=".12"/><circle cx="300" cy="62" r="18" fill="#FFF3C4"/><g fill="#163E5C" opacity=".8"><path d="M10 312 l20 -60 l20 60z"/><path d="M42 306 l15 -44 l15 44z"/><path d="M296 306 l17 -50 l17 50z"/><path d="M326 310 l14 -40 l14 40z"/></g><path d="M0 310 Q90 284 180 304 T360 298 L360 400 L0 400Z" fill="#DCE6FF"/><path d="M0 346 Q120 324 220 342 T360 336 L360 400 L0 400Z" fill="#fff"/>`;
  return `<svg ${id ? `id="${id}"` : ''} class="advsvg" viewBox="0 0 360 400" role="img" aria-label="Vianočný stromček, ${n} ozdôb"><defs><linearGradient id="advsh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="advtg${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2FA65A"/><stop offset="1" stop-color="#1E8A45"/></linearGradient><linearGradient id="advts${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient><clipPath id="advtc${uid}"><path d="${ADV_TREE}"/></clipPath></defs>${bg}${mini ? '<ellipse cx="180" cy="388" rx="150" ry="14" fill="#fff" opacity=".9"/>' : ''}${tree}${pres}${orn}</svg>`;
}
const advNext = n => [[3, 'Svetielka'], [8, 'Zlatá reťaz'], [15, 'Darčeky'], [24, 'Zlatá hviezda']].find(x => n < x[0]);
function advCard(p) {
  if (!ADV_ON()) return ''; const st = advState(p), n = st.orn.length, td = advTodo(p), pend = st.pend.length; const inf = td ? advInfo(p.grade, td) : null;
  return `<section class="card advcard press" data-a="nav" data-v="advent"><i class="advlights" aria-hidden="true">${'<b></b>'.repeat(9)}</i><div class="advmini">${advTreeSvg(st, '', 1)}</div><div class="advtx"><span class="eyebrow">🎄 Môj stromček · ${n}/24</span>${pend ? `<b>Máš ozdobu ${st.pend[0]}!</b><small>Ťukni a zaves ju na stromček.</small><span class="btn small primary advpulse">🎄 Zavesiť</span>` : td ? `<b>${inf.i} ${esc(inf.n)}</b><small>${td === advOpen() ? 'Dnešná vianočná téma' : 'Doháňaš ' + td + '. december'} · odmena ${ADV_ORN[td - 1]}</small><button class="btn small primary" data-a="adv-start" data-d="${td}">▶ Hrať</button>` : `<b>Dnes je hotovo! ✓</b><small>${advOpen() < 24 ? 'Zajtra čaká ďalšia ozdoba.' : 'Stromček je hotový. Veselé Vianoce!'}</small>`}</div></section>`;
}
function advStrip(p) { if (!ADV_ON()) return ''; const st = advState(p), n = Object.keys(st.done).length, td = advTodo(p); return `<button class="card advstrip press" data-a="nav" data-v="advent"><i class="advlights" aria-hidden="true">${'<b></b>'.repeat(9)}</i><span class="advsi">🎄</span><span class="grow"><b>Vianočné témy ${n}/24</b><small>${td ? 'Dnes: ' + esc(advInfo(p.grade, td).n) : 'Dnes máš hotovo ✓'}</small></span><span class="advso">${td ? ADV_ORN[td - 1] : '✓'}</span></button>`; }
const ADV_SC = { mat: ['#4C86F7', 'Matematika'], sjl: ['#E5484D', 'Slovenčina'], prv: ['#22A65A', 'Prvouka'], x: ['#C98A00', 'Hra'] };
VIEWS.advent = () => {
  const p = P(), st = advState(p), n = st.orn.length, o = advOpen(), nx = advNext(n), pl = advPlan(p.grade); const toX = Math.max(0, 24 - advDay());
  const days = []; for (let d = 1; d <= 24; d++) { const inf = advInfo(p.grade, d), it = pl[d] || {}, done = !!st.done[d], lock = d > o, now = d === o && !done;
    const sc = it.k === 'topic' ? ADV_SC[(TOPIC[it.id] || {}).s] || ADV_SC.prv : ADV_SC.x;
    days.push(`<button class="advdc ${done ? 'done' : lock ? 'lock' : now ? 'now' : 'miss'} ${it.k !== 'topic' ? 'sp' : ''}" style="--c:${sc[0]};--i:${d}" data-a="adv-start" data-d="${d}" aria-label="${d}. december, ${esc(inf.n)}${done ? ', hotovo' : lock ? ', zatiaľ zamknuté' : ''}"><span class="dn">${d}</span><span class="di">${inf.i}</span><span class="dt"><b>${esc(inf.n)}</b><small>${it.k === 'mix' ? 'Veľký kvíz' : sc[1]} · ozdoba ${ADV_ORN[d - 1]}</small></span>${done ? '<em class="dok">✓</em>' : lock ? '<em class="dlk">🔒</em>' : now ? '<em class="dnow">DNES</em>' : ''}</button>`); }
  const flakes = Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-duration:${6 + (i % 5) * 1.6}s;animation-delay:${-(i * .7) % 9}s;--s:${.5 + (i % 4) * .25}"></i>`).join('');
  return `${topbar('home')}<main class="view advview"><section class="advstage ${n >= 24 ? 'party' : ''}"><div class="advsnow" aria-hidden="true">${flakes}</div>${advTreeSvg(st, 'advsvg')}<div class="advhud"><span class="chip"><b>${n} ${plural(n, 'ozdoba', 'ozdoby', 'ozdôb')}</b><small>${nx ? nx[1] + ' pri ' + nx[0] + ' ozdobách' : 'Stromček je hotový! 🎉'}</small></span><span class="chip r"><b>${Math.min(advDay(), 31)}. december</b><small>${toX ? 'do Vianoc ' + toX + ' ' + plural(toX, 'deň', 'dni', 'dní') : 'Veselé Vianoce! 🎄'}</small></span></div><span class="advbear">${bearSvg('cheer')}</span>${st.pend.length ? `<div class="advhand" id="advhand" role="button" aria-label="Ozdoba, potiahni ju na stromček">${st.pend[0]}</div>` : ''}</section>
  <div class="advbub"><span class="say">${bearSvg('')}</span><span>${st.pend.length ? '👆 Potiahni ozdobu na stromček, alebo ťukni na miesto na stromčeku, kam ju chceš dať.' : n ? 'Krásny stromček! Za ďalšiu vianočnú tému dostaneš novú ozdobu.' : 'Stromček je zatiaľ prázdny. Vyber si vianočnú tému a získaj prvú ozdobu!'}</span></div>
  <section class="advlist"><h3>📅 Vianočné témy</h3><div class="advleg"><span><i style="background:#4C86F7"></i>Matematika</span><span><i style="background:#E5484D"></i>Slovenčina</span><span><i style="background:#22A65A"></i>Prvouka</span><span><i style="background:#FFC233"></i>Hra / veľký kvíz</span></div><div class="advdgrid">${days.join('')}</div><p class="advnote">Každý deň sa otvorí nové okienko. Zmeškané môžeš dobehnúť.</p></section></main>${nav('advent')}`;
};
function advHang(x, y) {
  const p = P(), st = advState(p); if (!st.pend.length) return false;
  if (!advOnTree(x, y)) { hint('Daj ozdobu priamo na stromček. 🎄'); sfx('no'); return false; }
  const e = st.pend.shift(); st.orn.push({ e, x: Math.round(x), y: Math.round(y) }); ADVNEW = st.orn.length - 1; save(); sfx('pop'); try { sfx('chest'); } catch (er) { }
  const n = st.orn.length; render(null); setTimeout(() => { ADVNEW = -1; }, 1200);
  const ms = { 3: 'Stromček sa rozsvietil! Pribudli svetielka. ✨', 8: 'Pribudla zlatá reťaz! 🌟', 15: 'Pod stromčekom sú darčeky! 🎁', 24: 'Zlatá hviezda! Veselé Vianoce! 🎄' }[n];
  if (ms) { setTimeout(() => hint(ms), 500); try { confetti(120, .3); } catch (er) { } if (n === 24) try { fireworks(); } catch (er) { } }
  return true;
}
AFTER.advent = () => {
  const sv = $('#advsvg'); if (!sv) return; const toSvg = (x, y) => { const pt = sv.createSVGPoint(); pt.x = x; pt.y = y; return pt.matrixTransform(sv.getScreenCTM().inverse()); };
  sv.addEventListener('click', e => { if (!advState(P()).pend.length) return; const q = toSvg(e.clientX, e.clientY); advHang(q.x, q.y); });
  const h = $('#advhand'); if (!h) return; let sx = 0, sy = 0, drag = false;
  h.addEventListener('pointerdown', e => { drag = true; try { h.setPointerCapture(e.pointerId); } catch (er) { } sx = e.clientX; sy = e.clientY; h.classList.add('drag'); e.preventDefault(); });
  h.addEventListener('pointermove', e => { if (drag) h.style.transform = `translate(${e.clientX - sx}px,${e.clientY - sy}px) scale(1.2)`; });
  const up = () => { if (!drag) return; drag = false; h.classList.remove('drag'); const r = h.getBoundingClientRect(); const q = toSvg(r.left + r.width / 2, r.top + r.height / 2); if (!advHang(q.x, q.y)) h.style.transform = ''; };
  h.addEventListener('pointerup', up); h.addEventListener('pointercancel', () => { drag = false; h.style.transform = ''; h.classList.remove('drag'); });
};
ACT['adv-start'] = d => advStart(+d.d);
ACT['adv-hang'] = () => { document.querySelectorAll('.over').forEach(e => e.remove()); go('advent', {}, 'f'); };
