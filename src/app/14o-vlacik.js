/* --- Bystríkov vláčik: za hviezdy dieťa dostáva koľajnice a stanice, stavia trať; raz za týždeň vyskúša rodiča a vláčik vyrazí --- */
const TR_W = 6, TR_H = 8, TR_DEPOT = [0, 7];
const TR_EDGE = { h: 'WE', v: 'NS', es: 'ES', ws: 'WS', ne: 'NE', nw: 'NW', sh: 'WE', sv: 'NS', D: 'E' };
const TR_PAL = ['h', 'v', 'es', 'ws', 'ne', 'nw'];
const TR_D = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }, TR_OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
const trOf = p => (p.train = p.train || { cells: {}, bonus: 6, fam: '', sel: 'h' });
function trStock(p) { const t = trOf(p); const stars = Object.entries(p.topics || {}).reduce((a, [id, v]) => a + (TOPIC[id] ? Math.min(3, v.stars || 0) : 0), 0); const st = Object.entries(p.topics || {}).filter(([id, v]) => TOPIC[id] && (v.mastered || v.stars >= 3)).length; const placed = Object.values(t.cells); const usedR = placed.filter(x => x !== 'sh' && x !== 'sv').length, usedS = placed.length - usedR; return { rails: Math.max(0, stars + (t.bonus || 0) - usedR), stations: Math.max(0, st - usedS), stars }; }
function trPath(t) {
  const pts = [[...TR_DEPOT]]; let [x, y] = TR_DEPOT, d = 'E'; const seen = new Set(); let loop = false, stops = [];
  for (let k = 0; k < 60; k++) { const [dx, dy] = TR_D[d]; x += dx; y += dy; if (x < 0 || y < 0 || x >= TR_W || y >= TR_H) break; if (x === TR_DEPOT[0] && y === TR_DEPOT[1]) { loop = true; pts.push([x, y]); break; } const c = t.cells[x + ',' + y]; if (!c) break; const e = TR_EDGE[c]; const back = TR_OPP[d]; if (!e.includes(back)) break; const key = x + ',' + y + d; if (seen.has(key)) break; seen.add(key); pts.push([x, y]); if (c === 'sh' || c === 'sv') stops.push(pts.length - 1); d = e.replace(back, ''); if (!d) break; }
  return { pts, loop, stops };
}
function trPiece(c) {
  const rail = (d) => `<path d="${d}" fill="none" stroke="#C9A27A" stroke-width="22" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="#8A5530" stroke-width="16" stroke-dasharray="3 6"/><path d="${d}" fill="none" stroke="#7E8A9E" stroke-width="12" stroke-opacity="1"/><path d="${d}" fill="none" stroke="#C9A27A" stroke-width="7"/>`;
  const P = { h: 'M0 28 H56', v: 'M28 0 V56', es: 'M56 28 Q28 28 28 56', ws: 'M0 28 Q28 28 28 56', ne: 'M28 0 Q28 28 56 28', nw: 'M28 0 Q28 28 0 28', sh: 'M0 28 H56', sv: 'M28 0 V56', D: 'M28 28 H56' };
  let s = rail(P[c]);
  if (c === 'sh' || c === 'sv') s += `<g transform="translate(${c === 'sh' ? '28 8' : '10 28'})"><rect x="-12" y="-10" width="24" height="16" rx="3" fill="#E8562A" stroke="#3B2A33" stroke-width="2"/><path d="M-14 -10 L0 -20 L14 -10Z" fill="#B33A15" stroke="#3B2A33" stroke-width="2" stroke-linejoin="round"/></g>`;
  if (c === 'D') s += `<rect x="4" y="10" width="26" height="36" rx="4" fill="#7C66D6" stroke="#3B2A33" stroke-width="2"/><path d="M2 12 L17 0 L32 12Z" fill="#4E3BA8" stroke="#3B2A33" stroke-width="2"/>`;
  return `<svg viewBox="0 0 56 56" aria-hidden="true">${s}</svg>`;
}
const TR_ANIM = ['🦔', '🐿️', '🐰', '🦉', '🦊', '🐞', '🦆'];
VIEWS.train = () => {
  const p = P(); const t = trOf(p); const S = trStock(p); const path = trPath(t); const onPath = new Set(path.pts.map(([x, y]) => x + ',' + y));
  let grid = ''; for (let y = 0; y < TR_H; y++) for (let x = 0; x < TR_W; x++) { const k = x + ',' + y; const dep = x === TR_DEPOT[0] && y === TR_DEPOT[1]; const c = dep ? 'D' : t.cells[k]; grid += `<button class="trc${c ? ' on' : ''}${onPath.has(k) && c ? ' path' : ''}" data-a="tr-cell" data-k="${k}" ${dep ? 'disabled' : ''} aria-label="Políčko ${x + 1}, ${y + 1}">${c ? trPiece(c) : ''}</button>`; }
  const pal = TR_PAL.map(c => `<button class="trp press${t.sel === c ? ' on' : ''}" data-a="tr-sel" data-c="${c}" aria-label="Koľajnica">${trPiece(c)}</button>`).join('') + `<button class="trp press st${t.sel === 'sh' || t.sel === 'sv' ? ' on' : ''}" data-a="tr-sel" data-c="${t.sel === 'sh' ? 'sv' : 'sh'}" aria-label="Stanica" ${S.stations ? '' : 'disabled'}>${trPiece(t.sel === 'sv' ? 'sv' : 'sh')}<em>${S.stations}</em></button>`;
  const famDone = t.fam === weekId();
  return `${topbar('back-games')}<main class="view trview"><div class="trhead"><h1>Bystríkov vláčik</h1><span class="trstock"><b>${S.rails}</b> koľajníc · <b>${S.stations}</b> ${plural(S.stations, 'stanica', 'stanice', 'staníc')}</span></div>
  <p class="trtip">Ťukni na diel dole a potom na políčko. Ťuk na položený diel ho vráti. Trať začína pri fialovej stanici.</p>
  <section class="trmap" id="trmap" style="--w:${TR_W};--h:${TR_H}"><svg class="trbg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="#A6D86E"/><path d="M60 0 C55 30 80 50 70 100 L100 100 V0Z" fill="#8CC75A"/><circle cx="20" cy="20" r="6" fill="#93CC5E"/></svg>${grid}<div class="trtrain" id="trtrain" aria-hidden="true"><div class="trcars"><span>🚃</span><span>🚃</span><span class="trloco">🚂</span></div></div></section>
  <div class="trpal">${pal}</div>
  <div class="ckrow"><button class="btn" data-a="tr-run" ${path.pts.length > 2 ? '' : 'disabled'}>Spustiť vláčik</button><button class="btn primary" data-a="tr-fam" ${famDone ? 'disabled' : ''}>${famDone ? 'Rodič už tento týždeň hral' : 'Vyskúšaj rodiča'}</button></div>
  <p class="muted b" style="font-size:.88rem;text-align:center">Koľajnice dostávaš za hviezdy v kvízoch, stanice za zvládnuté témy. Za hru s rodičom sú 3 koľajnice navyše.</p></main>${nav('me')}`;
};
ACT['tr-sel'] = d => { const t = trOf(P()); t.sel = d.c; save(); sfx('tap'); render(null); };
ACT['tr-cell'] = (d, el) => { const p = P(); const t = trOf(p); const S = trStock(p); const k = d.k;
  if (t.cells[k]) { delete t.cells[k]; save(); sfx('back'); return render(null); }
  const st = t.sel === 'sh' || t.sel === 'sv'; if (st ? !S.stations : !S.rails) { sfx('no'); return hint(st ? 'Stanice dostaneš za zvládnuté témy.' : 'Koľajnice ti došli. Zbieraj hviezdy v kvízoch!'); }
  t.cells[k] = t.sel; save(); sfx('pop'); buzz(10); render(null); const c = $(`[data-k="${k}"]`); if (c) c.classList.add('fresh'); };
ACT['tr-run'] = () => { const p = P(); const t = trOf(p); trRide(trPath(t), false); };
function trRide(path, gold) {
  const map = $('#trmap'), tr = $('#trtrain'); if (!map || !tr || path.pts.length < 2) return; const r = map.getBoundingClientRect(); const cw = r.width / TR_W, ch = r.height / TR_H; sfx('whoosh');
  const pts = path.pts.map(([x, y]) => [(x + .5) * cw, (y + .5) * ch]); const laps = path.loop ? 2 : 1; const seq = []; for (let l = 0; l < laps; l++) seq.push(...(l ? pts.slice(1) : pts));
  const fr = seq.map((q, i) => { const n = seq[Math.min(i + 1, seq.length - 1)], pv = seq[Math.max(i - 1, 0)]; const a = Math.atan2(n[1] - pv[1], n[0] - pv[0]) * 180 / Math.PI; return { transform: `translate(${q[0]}px,${q[1]}px) rotate(${a}deg)`, offset: i / (seq.length - 1) }; });
  tr.classList.toggle('gold', !!gold); tr.style.display = 'flex'; const an = tr.animate(fr, { duration: 520 * seq.length, easing: 'linear', fill: 'forwards' });
  path.stops.forEach((idx, j) => { setTimeout(() => { const q = pts[idx]; const a = document.createElement('span'); a.className = 'tranim'; a.textContent = TR_ANIM[j % TR_ANIM.length]; a.style.left = q[0] + 'px'; a.style.top = q[1] + 'px'; map.appendChild(a); sfx('pop'); setTimeout(() => a.remove(), 1800); }, 520 * idx); });
  an.onfinish = () => { setTimeout(() => { tr.style.display = 'none'; }, 600); if (path.loop) hint('Okruh! Vláčik prešiel dvakrát dokola.'); };
}
/* --- hra s rodičom --- */
let TRF = null;
function trCands(p) { const out = []; let ids = []; try { ids = knownTopics(p); } catch (e) { } if (!ids.length) ids = ALL_TOPICS.filter(t => t.g === p.grade).map(t => t.id); for (let k = 0; k < 20 && out.length < 3; k++) { const t = TOPIC[ids[Math.floor(Math.random() * ids.length)]]; if (!t) continue; let q; try { q = makeQuestion(t, 'quiz'); } catch (e) { continue; } if (q && q.options && q.options.length >= 2 && !q.input && !q.html && q.text && q.text.length < 110 && !out.some(o => o.q === q.text)) out.push({ q: q.text, a: q.answer, o: q.options.slice(0, 4) }); } return out; }
ACT['tr-fam'] = () => { const p = P(); TRF = { pick: [], c: trCands(p), stage: 'kid', i: 0, ok: 0 }; sfx('whoosh'); go('trainq', {}, 'u'); };
VIEWS.trainq = () => {
  const p = P();
  if (TRF.stage === 'kid') return `<main class="view nonav tqview"><div class="qtop"><button class="iconbtn press" data-a="nav" data-v="train" aria-label="Zavrieť">✕</button><div class="ckhead"><b>Vyskúšaj rodiča</b><small class="muted b">Vyber otázku ${TRF.pick.length + 1} z 5</small></div></div>
    <section class="tqask"><b>Vyber otázku, ktorú dáš rodičovi.</b><small>Zelenou je správna odpoveď. Nikomu ju neprezraď!</small></section>
    <div class="tqlist">${TRF.c.map((c, i) => `<button class="card tqc press" data-a="tq-pick" data-i="${i}"><b>${esc(c.q)}</b><small>Správne: <em>${esc(c.a)}</em></small></button>`).join('')}</div><button class="btn block" data-a="tq-more">Iné otázky</button></main>`;
  if (TRF.stage === 'hand') return `<main class="view nonav tqview tqhand"><span class="tqbig">📱</span><h1>Daj telefón rodičovi</h1><p>Rodič odpovie na ${TRF.pick.length} otázok, ktoré si vybral${p.av.gender === 'd' ? 'a' : ''}. Ak zvládne aspoň 3, vláčik vyrazí so zlatou lokomotívou!</p><button class="btn primary block" data-a="tq-start">Som rodič, začíname</button></main>`;
  if (TRF.stage === 'par') { const q = TRF.pick[TRF.i]; if (!q.sh) q.sh = shuffle(q.o.slice()); return `<main class="view nonav tqview tqpar"><div class="qtop"><span></span><div class="ckhead"><b>Otázka ${TRF.i + 1} z ${TRF.pick.length}</b><small class="muted b">Odpovedá rodič</small></div></div><section class="tqask"><b>${esc(q.q)}</b></section><div class="tqopts">${q.sh.map(o => `<button class="ckopt press" data-a="tq-ans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></main>`; }
  const win = TRF.ok >= 3; return `<main class="view nonav tqview tqhand"><span class="tqbig">${win ? '🏆' : '💪'}</span><h1>Rodič zvládol ${TRF.ok} z ${TRF.pick.length}</h1><p>${win ? 'Vláčik dostal zlatú lokomotívu a vyráža na celú trať! Za hru máš 3 koľajnice navyše.' : 'Nabudúce to rodič určite dá. Aj tak máš 3 koľajnice navyše.'}</p><button class="btn primary block" data-a="tq-done">${win ? 'Pozrieť jazdu' : 'Späť k vláčiku'}</button></main>`;
};
ACT['tq-pick'] = d => { TRF.pick.push(TRF.c[+d.i]); sfx('pop'); if (TRF.pick.length >= 5) TRF.stage = 'hand'; else TRF.c = trCands(P()); render(null); };
ACT['tq-more'] = () => { TRF.c = trCands(P()); sfx('tap'); render(null); };
ACT['tq-start'] = () => { TRF.stage = 'par'; TRF.i = 0; sfx('whoosh'); render(null); };
ACT['tq-ans'] = (d, el) => { const q = TRF.pick[TRF.i]; const ok = d.v === q.a; if (ok) { TRF.ok++; sfx('ok'); el.classList.add('good'); } else { sfx('no'); el.classList.add('ckbad'); } setTimeout(() => { TRF.i++; if (TRF.i >= TRF.pick.length) { TRF.stage = 'end'; const p = P(); const t = trOf(p); t.fam = weekId(); t.bonus = (t.bonus || 0) + 3; gain(p, 15); logAct('train', null, TRF.ok, TRF.pick.length); touchStreak(p); save(); if (TRF.ok >= 3) try { confetti(120, .35); } catch (e) { } } render(null); }, 650); };
ACT['tq-done'] = () => { const gold = TRF && TRF.ok >= 3; TRF = null; go('train', {}, 'b'); if (gold) setTimeout(() => trRide(trPath(trOf(P())), true), 500); };
function trainCardMe(p) { const S = trStock(p); const fam = trOf(p).fam !== weekId(); return `<button class="card gcard trme press" data-a="nav" data-v="train"><span class="gmini trmini">🚂</span><span class="gtx"><b>Bystríkov vláčik</b><small>${S.rails ? `${S.rails} ${plural(S.rails, 'koľajnica čaká', 'koľajnice čakajú', 'koľajníc čaká')}` : fam ? 'Vyskúšaj tento týždeň rodiča' : 'Stavaj trať za hviezdy'}</small></span>${S.rails ? `<em>${S.rails}</em>` : ''}</button>`; }
