/* --- Bonusové úlohy v učení: v polovici kvízu príde jedna zaujímavá úloha, potom kvíz pokračuje ---
   mat: Most, Pošta, Spoj hviezdy · sjl: Kúzla, Detektív · prv: Detektív, Pošta
   Hotové hry (Most, Kúzla, Detektív) sa spustia skrátene; po konci volajú bonusEnd(). */
let BONUS = null;
const BONUS_DEF = {
  balance: { e: '⚖️', n: 'Balansujúci most', d: 'Pomôž Bystríkovi vyrovnať dosku.' },
  post: { e: '✉️', n: 'List od zvieratka', d: 'Prišiel list s úlohou. Pomôž zvieratku!' },
  stars: { e: '🔭', n: 'Spoj hviezdy', d: 'Ťukaj na hviezdy v správnom poradí.' },
  magic: { e: '🪄', n: 'Kreslené kúzlo', d: 'Nakresli prstom kúzlo a niečo ožije.' },
  detect: { e: '🔍', n: 'Detektív', d: 'Vypočuj si stopu a nájdi vec v parku.' }
};
function bonusKinds(s, g) { return s === 'mat' ? ['balance', 'post', 'stars'] : s === 'sjl' ? (g <= 2 ? ['magic', 'detect'] : ['detect', 'post']) : ['detect', 'post', 'stars']; }
/* volá sa v nextStep: v polovici kvízu raz za kvíz (len bežné učenie, nie test ani opakovanie) */
function bonusMaybe() {
  if (!Q || Q.bonus || !['quiz', 'go', 'daily'].includes(Q.mode) || Q.total < 6 || Q.i !== Math.floor(Q.total / 2) || DATA.settings.bonus === false) return false;
  const t = TOPIC[Q.cur && Q.cur.topic] || TOPIC[Q.topicIds[0]]; const s = (t && t.s) || 'mat'; const g = P().grade || 1;
  const last = P().bonusLast; const ks = bonusKinds(s, g).filter(k => k !== last); const k = pick(ks.length ? ks : bonusKinds(s, g));
  Q.bonus = 1; bonusIntro(k); return true;
}
function bonusIntro(k) {
  const b = BONUS_DEF[k]; const o = document.createElement('div'); o.className = 'over bnover';
  o.innerHTML = `<div class="card box bnbox"><i class="bnrays" aria-hidden="true"></i><span class="bntag">🎁 BONUSOVÁ ÚLOHA</span><span class="bnic">${b.e}</span><h2>${b.n}</h2><p class="b">${b.d}</p><button class="btn primary block" data-a="bonus-go" data-k="${k}">▶ Poďme na to</button></div>`;
  document.body.appendChild(o); sfx('chest'); say('Bonusová úloha! ' + b.d);
}
ACT['bonus-go'] = d => { document.querySelectorAll('.bnover').forEach(e => e.remove()); bonusStart(d.k); };
function bonusStart(k) {
  const p = P(); BONUS = { k, miss: 0 }; p.bonusLast = k; save();
  if (k === 'balance') return startBalance(true);
  if (k === 'magic') return startMagic(true);
  if (k === 'detect') return startDetect(true);
  if (k === 'post') return pbStart();
  if (k === 'stars') return slStart();
}
/* koniec bonusu: malá odmena a späť do kvízu na ďalšiu otázku */
function bonusEnd(miss) {
  const b = BONUS; BONUS = null; if (!b) return;
  const p = P(); const xp = Math.max(4, 12 - (miss || 0) * 2); gain(p, xp); if (Q) Q.xp = (Q.xp || 0) + xp; save();
  if (!Q) return go('learn', {}, 'b');
  go('quiz', {}, 'b'); setTimeout(() => { try { hint(`Bonus hotový! +${xp} bodov. Ideme ďalej. 🎉`, true); } catch (e) { } }, 300);
}
/* ---------- Pošta (bonus): krátky list so slovnou úlohou ---------- */
let PB = null;
function pbStart() {
  const p = P(); const r = Math.random; const a = pick(PO_AN); const s = (TOPIC[Q && Q.cur && Q.cur.topic] || {}).s;
  let q = s === 'mat' || !s ? poMath(p, a, r) : (poQuiz(p, r) || poMath(p, a, r));
  PB = { a, q, opts: shuffle(q.options.slice()), wrong: [], ok: false }; sfx('whoosh'); go('pbonus', {}, 'u');
}
VIEWS.pbonus = () => {
  const { a, q } = PB;
  return `<main class="view nonav pbview"><div class="qtop"><button class="iconbtn press" data-a="bonus-skip" aria-label="Preskočiť">✕</button><div class="ckhead"><b>🎁 Bonus: list</b></div></div>
  <section class="pbletter ${PB.ok ? 'sent' : ''}"><div class="pbfrom"><span class="pbe">${a.e}</span><div><small>List od</small><b>${esc(a.n)}</b></div><button class="speak press" data-a="pb-say" aria-label="Prečítať nahlas">🔊</button></div><p class="pbtxt">Milý Bystrík,<br>${esc(q.txt)}</p><span class="pbstamp" aria-hidden="true">${a.e}</span></section>
  <div class="opts">${PB.opts.map((o, i) => `<button class="opt press ${PB.ok && o === q.answer ? 'right' : PB.wrong.includes(o) ? 'wrong' : ''}" data-a="pb-ans" data-i="${i}" ${PB.ok || PB.wrong.includes(o) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
  ${PB.ok ? `<button class="btn primary block press" data-a="bonus-done">✉️ Odoslať odpoveď</button>` : ''}</main>`;
};
AFTER.pbonus = () => { if (!PB.said && (P().grade || 1) <= 2) { PB.said = 1; setTimeout(() => ACT['pb-say'](), 350); } };
ACT['pb-say'] = () => { if (PB) say(PB.q.txt); };
ACT['pb-ans'] = d => {
  if (!PB || PB.ok) return; const o = PB.opts[+d.i];
  if (o === PB.q.answer) { PB.ok = true; sfx('coin'); buzz(10); render(null); hint(pick(['Správne! Zvieratko sa poteší.', 'Výborne! Tak to je.', 'Presne tak!']), true); return; }
  PB.wrong.push(o); BONUS && BONUS.miss++; sfx('no'); buzz([30, 30]);
  if (PB.wrong.length >= 2) { PB.ok = true; hint('Správne je ' + PB.q.answer + '. Nabudúce to dáš!'); }
  render(null);
};
ACT['bonus-done'] = () => {
  const L = $('.pbletter'); if (L && !L.classList.contains('fly')) { L.classList.add('fly'); sfx('whoosh'); setTimeout(() => { const m = BONUS ? BONUS.miss : 0; PB = null; bonusEnd(m); }, 750); return; }
};
ACT['bonus-skip'] = () => { PB = null; SL = null; bonusEnd(3); };
/* ---------- Spoj hviezdy: ťukaj na hviezdy v poradí čísel (aj v Prvých čiarach) ---------- */
let SL = null;
const SL_TPL = [[[8, 62], [24, 26], [50, 12], [76, 26], [92, 62], [50, 86]], [[10, 20], [30, 50], [12, 82], [50, 66], [88, 82], [70, 50], [90, 20]], [[10, 70], [26, 30], [50, 52], [74, 30], [90, 70]], [[14, 18], [50, 10], [86, 18], [74, 56], [50, 88], [26, 56]], [[8, 50], [28, 20], [50, 44], [72, 20], [92, 50], [72, 80], [28, 80]]];
const SL_NAMES = ['Veľký medveď', 'Lietajúci drak', 'Malá korunka', 'Strieborný kôň', 'Hviezdna loďka', 'Zlatý motýľ', 'Usmiaty mesiačik', 'Bystrý sokol'];
function slSeq(g, n) {
  const st = g <= 1 ? pick([1, 1, 2]) : g === 2 ? pick([2, 5, 10]) : g === 3 ? pick([3, 4, 5, 10]) : pick([25, 50, 100]);
  const a = g <= 1 ? R(0, 20 - st * (n - 1) > 0 ? 20 - st * (n - 1) : 0) : st * R(0, g === 2 ? 4 : 3);
  const down = g >= 2 && Math.random() < .3; const s = Array.from({ length: n }, (_, i) => a + st * i); return down ? s.reverse() : s;
}
function slStart(from) {
  const g = P().grade || 1; const pts = pick(SL_TPL); const flip = Math.random() < .5; const P2 = pts.map(([x, y]) => [flip ? 100 - x : x, y]);
  const seq = slSeq(g, P2.length); SL = { pts: P2, seq, i: 0, miss: 0, name: pick(SL_NAMES), from: from || 'bonus' }; sfx('whoosh'); go('stars', {}, 'u');
}
function slSvg() {
  const { pts, seq, i } = SL; const done = i >= pts.length;
  const lines = pts.slice(1, i).map((p, k) => `<line x1="${pts[k][0]}" y1="${pts[k][1]}" x2="${p[0]}" y2="${p[1]}" class="slline"/>`).join('') + (done ? `<line x1="${pts[pts.length - 1][0]}" y1="${pts[pts.length - 1][1]}" x2="${pts[0][0]}" y2="${pts[0][1]}" class="slline last"/>` : '');
  const stars = pts.map((p, k) => `<g class="slst ${k < i ? 'on' : ''} ${k === i ? 'nx' : ''}" data-a="sl-tap" data-k="${k}"><circle cx="${p[0]}" cy="${p[1]}" r="9" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="${k < i ? 3.4 : 2.6}" class="slcore"/><text x="${p[0]}" y="${p[1] - 5.5}" class="sllab">${fmt(seq[k])}</text></g>`).join('');
  return `<svg class="slsky ${done ? 'done' : ''}" viewBox="0 0 100 100" aria-label="Hviezdy na spojenie">${lines}${stars}</svg>`;
}
VIEWS.stars = () => {
  const done = SL.i >= SL.pts.length; const asc = SL.seq[1] > SL.seq[0];
  return `<main class="view nonav slview"><div class="qtop"><button class="iconbtn press" data-a="${SL.from === 'bonus' ? 'bonus-skip' : 'sl-quit'}" aria-label="Zavrieť">✕</button><div class="ckhead"><b>${SL.from === 'bonus' ? '🎁 Bonus: ' : ''}Spoj hviezdy</b></div></div>
  <p class="slq">${done ? `✨ Súhvezdie <b>${esc(SL.name)}</b> svieti!` : `Ťukaj od <b>${fmt(SL.seq[0])}</b> ${asc ? 'hore' : 'dolu'}: ${fmt(SL.seq[0])}, ${fmt(SL.seq[1])}, …`}</p>
  <section class="slbox">${slSvg()}</section>
  ${done ? `<button class="btn primary block press" data-a="sl-done">▶ Pokračovať</button>` : ''}</main>`;
};
AFTER.stars = () => { if (!SL.said) { SL.said = 1; say(`Spoj hviezdy. Začni číslom ${SL.seq[0]}.`); } };
ACT['sl-tap'] = (d, el) => {
  if (!SL || SL.i >= SL.pts.length) return; const k = +d.k;
  if (k === SL.i) { SL.i++; sfx('pop'); buzz(8); if (SL.i >= SL.pts.length) { sfx('level'); try { confetti(80, .3); } catch (e) { } say('Súhvezdie ' + SL.name + ' svieti!'); } render(null); return; }
  if (k < SL.i) return; SL.miss++; if (BONUS && SL.from === 'bonus') BONUS.miss++; sfx('no'); buzz([30, 30]); if (el) { el.classList.remove('shake'); void el.getBoundingClientRect(); el.classList.add('shake'); }
  hint(`Teraz hľadáme ${fmt(SL.seq[SL.i])}.`);
};
ACT['sl-done'] = () => { const f = SL.from; const m = SL.miss; if (f === 'bonus') { SL = null; return bonusEnd(m); } if (f === 'write') { const p = P(); gain(p, Math.max(4, 12 - m * 2)); save(); SL = null; return go('write', {}, 'b'); } SL = null; go('learn', {}, 'b'); };
ACT['sl-quit'] = () => { const f = SL && SL.from; SL = null; go(f === 'write' ? 'write' : 'learn', {}, 'b'); };
