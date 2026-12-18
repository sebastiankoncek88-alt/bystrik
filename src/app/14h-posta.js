/* --- Pošta pre Bystríka: každý deň list od zvieratka s úlohou, na druhý deň poďakovanie a suvenír na nástenku --- */
const PO_AN = [
  { e: '🦔', n: 'Ježko Bodliačik', f: 0, it: ['jabĺčko', 'jabĺčka', 'jabĺčok'] },
  { e: '🐿️', n: 'Veverička Ryška', f: 1, it: ['oriešok', 'oriešky', 'orieškov'] },
  { e: '🐰', n: 'Zajko Ušiačik', f: 0, it: ['mrkvička', 'mrkvičky', 'mrkviček'] },
  { e: '🦉', n: 'Sovička Múdrinka', f: 1, it: ['šiška', 'šišky', 'šišiek'] },
  { e: '🦊', n: 'Líška Lila', f: 1, it: ['hríbik', 'hríbiky', 'hríbikov'] },
  { e: '🐜', n: 'Mravček Pracant', f: 0, it: ['lístok', 'lístky', 'lístkov'] },
  { e: '🐞', n: 'Lienka Bodka', f: 1, it: ['jahoda', 'jahody', 'jahôd'] }
];
const PO_GIFT = [['🍎', 'jabĺčko'], ['🍄', 'hríbik'], ['🪶', 'pierko'], ['🌻', 'slnečnica'], ['🍯', 'medík'], ['🎀', 'mašľa'], ['⭐', 'hviezdička'], ['🍓', 'jahoda'], ['🦋', 'motýlik z papiera'], ['🥕', 'mrkva'], ['🐞', 'kamienok s bodkami'], ['🌲', 'malá jedlička']];
const poIt = (a, n) => `${n} ${plural(n, a.it[0], a.it[1], a.it[2])}`;
function poMath(p, a, r) {
  const g = p.grade || 1; const R = (x, y) => x + Math.floor(r() * (y - x + 1)); const v = (m, f) => a.f ? f : m; let kind = 'add', x, y, ans, txt;
  const pickKind = g <= 2 ? (r() < .5 ? 'add' : 'sub') : g === 3 ? ['add', 'sub', 'mul'][R(0, 2)] : ['add', 'sub', 'mul', 'div'][R(0, 3)]; kind = pickKind;
  if (g === 1) { x = R(2, 7); y = R(1, 10 - x); if (kind === 'sub') { x = R(4, 10); y = R(1, x - 1); } }
  else if (g === 2) { x = R(2, 4) * 10 + R(0, 5); y = R(1, 9 - (x % 10)) + (r() < .5 ? 10 : 0); if (kind === 'sub') { x = R(3, 5) * 10 + R(4, 9); y = R(1, x % 10) + (r() < .5 ? 10 : 0); } }
  else if (g === 3) { x = R(20, 70); y = R(10, 29); if (kind === 'mul') { x = R(2, 5); y = R(2, 5); } if (kind === 'sub') { x = R(40, 99); y = R(10, x - 10); } }
  else { x = R(120, 600); y = R(50, 300); if (kind === 'mul') { x = R(3, 9); y = R(3, 9); } if (kind === 'div') { y = R(2, 6); x = y * R(2, 9); } if (kind === 'sub') { x = R(300, 900); y = R(50, x - 100); } }
  if (kind === 'add') { ans = x + y; txt = `Ráno som ${v('našiel', 'našla')} ${poIt(a, x)}. Popoludní som ${v('našiel', 'našla')} ešte ${y}. Koľko ich mám spolu?`; }
  else if (kind === 'sub') { ans = x - y; txt = `${v('Mal', 'Mala')} som ${poIt(a, x)}. ${y} som ${v('dal', 'dala')} kamarátom. Koľko mi ich ostalo?`; }
  else if (kind === 'mul') { ans = x * y; txt = `Mám ${x} ${plural(x, 'košík', 'košíky', 'košíkov')} a v každom ${y < 5 ? 'sú' : 'je'} ${poIt(a, y)}. Koľko ich je spolu?`; }
  else { ans = x / y; txt = `Mám ${poIt(a, x)}. Chcem ich rozdeliť rovnako ${y} kamarátom. Koľko dostane každý?`; }
  const opts = new Set([ans]); for (const d of [1, -1, 2, 10, -2, -10, 3]) { if (opts.size >= 4) break; if (ans + d > 0) opts.add(ans + d); }
  return { txt, answer: String(ans), options: shuffle([...opts].map(String)) };
}
function poQuiz(p, r) {
  const s = r() < .5 ? 'sjl' : 'prv'; let ids = []; try { ids = knownTopics(p, s); } catch (e) { }
  if (!ids.length) ids = (SUBJECTS[s] ? SUBJECTS[s].topics : []).filter(t => t.g === p.grade).map(t => t.id);
  for (let k = 0; k < 8 && ids.length; k++) { const t = TOPIC[ids[Math.floor(r() * ids.length)]]; if (!t) continue; let q; try { q = makeQuestion(t, 'quiz'); } catch (e) { continue; } if (q && q.options && q.options.length >= 2 && !q.input && !q.html && q.text && q.text.length < 140) return { txt: q.text, answer: q.answer, options: q.options.slice(0, 4), ex: q.ex || '', s }; }
  return null;
}
const PO_INTRO = ['V lese sme sa pohádali a nevieme', 'Dostal som hádanku a neviem si rady', 'Bystrík povedal, že ty to určite vieš', 'Potrebujem tvoju pomoc'];
function poLetter(p, d) {
  const r = seeded('post' + p.id + d); const a = PO_AN[Math.floor(r() * PO_AN.length)]; const v = (m, f) => a.f ? f : m;
  let q = r() < .55 ? null : poQuiz(p, r); const math = !q; if (!q) q = poMath(p, a, r);
  const intro = math ? 'Potrebujem tvoju pomoc s počítaním.' : PO_INTRO[Math.floor(r() * PO_INTRO.length)].replace('Dostal', v('Dostal', 'Dostala')) + ':';
  return { a: PO_AN.indexOf(a), intro, txt: q.txt, answer: q.answer, options: q.options, ex: q.ex || '', math, open: 0, done: 0, tries: 0 };
}
function postEnsure(p) {
  const d = today(); p.post = p.post || { board: [] }; const po = p.post; po.board = po.board || [];
  if (po.d !== d) { if (po.l && po.l.done && !po.l.thx) { po.l.thx = 1; const r = seeded('gift' + p.id + d); po.th = { a: po.l.a, g: PO_GIFT[Math.floor(r() * PO_GIFT.length)], open: 0 }; } po.d = d; po.l = poLetter(p, d); }
  return po;
}
const postNew = p => { const po = postEnsure(p); return (!po.l.done ? 1 : 0) + (po.th ? 1 : 0); };
function postHomeCard(p) {
  const po = postEnsure(p); const th = po.th; const l = po.l; if (!th && l.done) return '';
  const a = PO_AN[th ? th.a : l.a]; const t = th ? 'Prišlo ti poďakovanie!' : l.open ? 'List čaká na tvoju odpoveď' : 'Prišiel ti list!';
  return `<button class="card pohome press" data-a="nav" data-v="post"><span class="poenv" aria-hidden="true"><i class="poflap"></i><span class="poan">${a.e}</span></span><span class="grow"><b>${t}</b><small>Od: ${esc(a.n)}</small></span><span class="pogo">Otvoriť</span></button>`;
}
function postCardMe(p) { const po = postEnsure(p); const n = postNew(p); return `<button class="card gcard pome press" data-a="nav" data-v="post"><span class="gmini pomini">${po.board.slice(-4).map(x => `<span>${x.e}</span>`).join('') || '<span>✉️</span>'}</span><span class="gtx"><b>Pošta a nástenka</b><small>${n ? 'Máš nový list' : `${po.board.length} ${plural(po.board.length, 'suvenír', 'suveníry', 'suvenírov')} na nástenke`}</small></span>${n ? `<em>${n}</em>` : ''}</button>`; }
const PO_BOX = `<svg class="pobox" viewBox="0 0 200 170" aria-hidden="true"><rect x="94" y="84" width="14" height="86" fill="#8A5530" stroke="#4A2C18" stroke-width="2.4"/><path d="M40 52 C40 22 160 22 160 52 V96 H40Z" fill="#D63A3A" stroke="#4A2C18" stroke-width="3" stroke-linejoin="round"/><path d="M40 60 H160" stroke="#A62630" stroke-width="3"/><path d="M58 96 V70 a14 14 0 0 1 28 0 V96" fill="#7A1F24" stroke="#4A2C18" stroke-width="2.4"/><g class="poflag"><path d="M150 40 V12" stroke="#4A2C18" stroke-width="4" stroke-linecap="round"/><path d="M150 12 h22 v14 h-22Z" fill="#FCD86F" stroke="#4A2C18" stroke-width="2.4" stroke-linejoin="round"/></g><g class="poletter"><rect x="62" y="58" width="40" height="26" rx="3" fill="#FFF9EE" stroke="#4A2C18" stroke-width="2"/><path d="M62 58 L82 72 L102 58" fill="none" stroke="#4A2C18" stroke-width="2"/></g></svg>`;
VIEWS.post = () => {
  const p = P(); const po = postEnsure(p); const l = po.l, a = PO_AN[l.a];
  const row = (k, an, title, sub, st) => `<button class="card porow press${st ? ' ' + st : ''}" data-a="po-open" data-k="${k}"><span class="poenv sm" aria-hidden="true"><i class="poflap"></i><span class="poan">${an.e}</span></span><span class="grow"><b>${title}</b><small>${sub}</small></span>${st === 'new' ? '<em>Nový</em>' : st === 'sent' ? '<span class="posent">Odoslané ✓</span>' : ''}</button>`;
  const th = po.th ? row('th', PO_AN[po.th.a], `Poďakovanie od: ${esc(PO_AN[po.th.a].n)}`, 'V obálke je malý darček', 'new') : '';
  const today1 = row('l', a, `List od: ${esc(a.n)}`, l.done ? `Zajtra ti ${a.f ? 'odpíše' : 'odpíše'} a pošle suvenír` : l.open ? 'Čaká na tvoju odpoveď' : 'Ešte si ho neotvoril' + (p.av.gender === 'd' ? 'a' : ''), l.done ? 'sent' : l.open ? '' : 'new');
  const board = po.board.length ? `<div class="poboard">${po.board.slice().reverse().map((x, i) => `<div class="popin" style="--r:${((i * 37) % 13) - 6}deg"><i class="pin" aria-hidden="true"></i><span class="pe">${x.e}</span><b>${esc(x.n)}</b><small>od: ${esc(x.f)}</small></div>`).join('')}</div>` : `<div class="poboard empty"><p>Za každú odpoveď ti zvieratká na druhý deň pošlú malý suvenír. Pripneš si ho sem.</p></div>`;
  return `${topbar('back-games')}<main class="view poview"><section class="pohero">${PO_BOX}<div><h1>Pošta pre Bystríka</h1><p>Každý deň príde list od niekoho z lesa. Pomôž mu a odpíš.</p></div></section>
  ${th}${today1}<div class="sec"><h2>Moja nástenka</h2><span class="eyebrow">${po.board.length}</span></div>${board}</main>${nav('me')}`;
};
let POL = null;
VIEWS.letter = () => {
  const p = P(); const po = postEnsure(p); const k = POL || 'l'; const fem = p.av.gender === 'd';
  if (k === 'th' && po.th) { const a = PO_AN[po.th.a]; const [e, n] = po.th.g;
    return `<main class="view nonav lview"><div class="ltop"><button class="iconbtn press" data-a="nav" data-v="post" aria-label="Zavrieť">✕</button><button class="iconbtn press" data-a="po-say" aria-label="Prečítať nahlas">🔊</button></div><div class="lenv"><i class="lflap"></i></div><article class="lpaper"><p class="lhi">${fem ? 'Milá' : 'Milý'} ${esc(p.name)},</p><p>ďakujem ti za pomoc! Vďaka tebe som to ${a.f ? 'zvládla' : 'zvládol'}. Posielam ti malý darček na pamiatku:</p><div class="lgift"><span>${e}</span><b>${n}</b></div><p class="lsig">Tvoj${a.f ? 'a' : ''} ${esc(a.n)} <span>${a.e}</span></p></article><button class="btn primary block lbtn" data-a="po-pin">Pripnúť na nástenku</button></main>`; }
  const l = po.l, a = PO_AN[l.a];
  const opts = l.done ? '' : `<div class="lopts">${l.options.map((o, i) => `<button class="lopt press${l.tries >= 2 && o === l.answer ? ' hint' : ''}" data-a="po-ans" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
  const tail = l.done ? `<div class="lsentcard"><b>Odpoveď odletela!</b><span>Zajtra ti ${esc(a.n)} odpíše.</span></div>` : `<p class="lask">Ťukni na odpoveď a pošli ju.</p>${opts}`;
  return `<main class="view nonav lview"><div class="ltop"><button class="iconbtn press" data-a="nav" data-v="post" aria-label="Zavrieť">✕</button><button class="iconbtn press" data-a="po-say" aria-label="Prečítať nahlas">🔊</button></div><div class="lenv"><i class="lflap"></i></div><article class="lpaper" id="lpaper"><p class="lhi">Ahoj ${esc(p.name)}!</p><p>${esc(l.intro)}</p><p class="lqq">${esc(l.txt)}</p><p>${l.math ? 'Vypočítaš mi to?' : 'Ktorá odpoveď je správna?'}</p><p class="lsig">${esc(a.n)} <span>${a.e}</span></p></article>${tail}</main>`;
};
AFTER.letter = () => { const p = P(); const po = postEnsure(p); if (POL !== 'th' && !po.l.open) { po.l.open = 1; save(); } if (p.grade <= 2 || DATA.settings.autoSay) setTimeout(() => ACT['po-say'](), 900); };
ACT['po-open'] = d => { POL = d.k; sfx('whoosh'); go('letter', {}, 'u'); };
ACT['po-say'] = () => { const p = P(); const po = postEnsure(p); if (POL === 'th' && po.th) { const a = PO_AN[po.th.a]; say(`Ďakujem ti za pomoc! Posielam ti darček: ${po.th.g[1]}. ${a.n}.`); return; } const l = po.l; say(`Ahoj ${p.name}! ${l.intro} ${l.txt}`); };
ACT['po-ans'] = (d, el) => {
  const p = P(); const po = postEnsure(p); const l = po.l; if (l.done) return; const v = l.options[+d.i]; const ok = v === l.answer;
  if (!ok) { l.tries++; save(); sfx('no'); buzz([20, 30, 20]); el.classList.add('bad'); setTimeout(() => el.classList.remove('bad'), 500); hint(l.tries >= 2 ? `Správne je ${l.answer}. Ťukni naň a pošli ho.` : 'Hmm, skontroluj to ešte raz.'); if (l.tries >= 2) render(null); return; }
  l.done = 1; const xp = l.tries ? 8 : 15; gain(p, xp); logAct('post', null, l.tries ? 0 : 1, 1); touchStreak(p); checkBadges(p); save(); sfx('ok'); el.classList.add('good');
  const pap = $('#lpaper'); if (pap && !document.documentElement.classList.contains('lite')) pap.classList.add('lfold');
  const b = document.createElement('div'); b.className = 'lbird'; b.innerHTML = '<span class="lbe">🐦</span><span class="lbl">✉️</span>'; document.body.appendChild(b); setTimeout(() => sfx('whoosh'), 500);
  setTimeout(() => { b.remove(); render(null); hint(`Odpoveď odletela! Zajtra ti ${PO_AN[l.a].n} odpíše.`); try { confetti(60, .4); } catch (e) { } }, 1700);
};
ACT['po-pin'] = () => { const p = P(); const po = postEnsure(p); if (!po.th) return; const a = PO_AN[po.th.a]; po.board.push({ e: po.th.g[0], n: po.th.g[1], f: a.n, t: Date.now() }); po.th = null; save(); sfx('pop'); buzz(15); POL = 'l'; go('post', {}, 'b'); setTimeout(() => { const f = $('.popin'); if (f) f.classList.add('fresh'); }, 60); };
