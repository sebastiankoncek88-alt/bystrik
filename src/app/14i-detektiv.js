/* --- Hlasový detektív: Bystrík stratil med; stopy znejú nahlas, dieťa hľadá vec v obrázku s lupou --- */
const DT_OBJ = [
  { k: 'pes', e: '🐶', n: 'pes', en: 'dog', t: ['zviera', 'nohy'], s: 1, at: [[18, 80]] },
  { k: 'macka', e: '🐱', n: 'mačka', en: 'cat', t: ['zviera', 'nohy'], s: 2, at: [[62, 86]] },
  { k: 'vtak', e: '🐦', n: 'vtáčik', en: 'bird', t: ['zviera', 'lieta', 'perie'], s: 2, at: [[74, 12]] },
  { k: 'motyl', e: '🦋', n: 'motýľ', en: 'butterfly', t: ['zviera', 'lieta', 'hmyz'], s: 2, at: [[50, 22]] },
  { k: 'jablko', e: '🍎', n: 'jablko', en: 'apple', t: ['jedlo', 'strom'], s: 2, at: [[10, 22], [24, 14], [30, 30]] },
  { k: 'dazdnik', e: '☂️', n: 'dáždnik', en: 'umbrella', t: ['dazd'], s: 2, at: [[88, 68]] },
  { k: 'bicykel', e: '🚲', n: 'bicykel', en: 'bike', t: ['kolesa'], s: 3, at: [[40, 92]] },
  { k: 'lopta', e: '⚽', n: 'lopta', en: 'ball', t: ['hracka', 'okruhle'], s: 2, at: [[30, 74]] },
  { k: 'balon', e: '🎈', n: 'balón', en: 'balloon', t: ['hracka', 'okruhle'], s: 2, at: [[66, 30], [74, 36]] },
  { k: 'zmrzlina', e: '🍦', n: 'zmrzlina', en: 'ice cream', t: ['jedlo', 'studene'], s: 3, at: [[88, 84]] },
  { k: 'ryba', e: '🐟', n: 'ryba', en: 'fish', t: ['zviera', 'plava'], s: 2, at: [[64, 60]] },
  { k: 'kacka', e: '🦆', n: 'kačka', en: 'duck', t: ['zviera', 'plava', 'perie', 'lieta'], s: 2, at: [[48, 54]] },
  { k: 'slnecnica', e: '🌻', n: 'slnečnica', en: 'sunflower', t: ['kvet'], s: 3, at: [[92, 46]] },
  { k: 'hrib', e: '🍄', n: 'hríb', en: 'mushroom', t: ['les'], s: 1, at: [[8, 62]] },
  { k: 'slimak', e: '🐌', n: 'slimák', en: 'snail', t: ['zviera', 'ulita'], s: 2, at: [[22, 94]] },
  { k: 'vcela', e: '🐝', n: 'včela', en: 'bee', t: ['zviera', 'lieta', 'hmyz', 'med'], s: 2, at: [[82, 36]] }
];
const DT_TAG = { lieta: 'Nájdi niečo, čo vie lietať.', plava: 'Nájdi zvieratko, ktoré pláva vo vode.', hmyz: 'Nájdi hmyz.', nohy: 'Nájdi zvieratko so štyrmi nohami.', jedlo: 'Nájdi niečo, čo sa dá zjesť.', strom: 'Nájdi niečo, čo rastie na strome.', dazd: 'Nájdi vec, ktorá ťa ochráni pred dažďom.', kolesa: 'Nájdi vec, ktorá má kolesá.', studene: 'Nájdi niečo studené a sladké.', kvet: 'Nájdi kvet, ktorý sa otáča za slnkom.', ulita: 'Nájdi zvieratko, ktoré nosí domček na chrbte.', med: 'Nájdi zvieratko, ktoré robí med. Bystrík ho má veľmi rád!', perie: 'Nájdi zvieratko, ktoré má perie.', okruhle: 'Nájdi hračku, ktorá je okrúhla.', les: 'Nájdi niečo, čo rastie v lese pod stromami.' };
let DT = null;
function dtClues(g) {
  const pick1 = a => a[Math.floor(Math.random() * a.length)]; const used = new Set(); const out = [];
  const ok = ans => ans.length && ans.some(k => !used.has(k));
  const mk = {
    tag: () => { const tg = pick1(Object.keys(DT_TAG).filter(t => g >= 2 || t !== 'hmyz')); const ans = DT_OBJ.filter(o => o.t.includes(tg)).map(o => o.k); return { q: DT_TAG[tg], ans }; },
    first: () => { const o = pick1(DT_OBJ); const L = o.n[0].toUpperCase(); const ans = DT_OBJ.filter(x => x.n[0].toUpperCase() === L).map(x => x.k); return { q: `Nájdi vec, ktorej názov sa začína na písmeno ${L}.`, ans, L }; },
    count: () => { const o = pick1(DT_OBJ.filter(x => x.at.length > 1)); const n = o.at.length; return { q: `Nájdi vec, ktorú v obrázku vidíš ${n === 2 ? 'dvakrát' : 'trikrát'}.`, ans: DT_OBJ.filter(x => x.at.length === n).map(x => x.k) }; },
    syl: () => { const n = pick1([1, 3]); return { q: `Nájdi vec, ktorej názov má ${n === 1 ? 'len jednu slabiku' : 'tri slabiky'}. Vytlieskaj si to!`, ans: DT_OBJ.filter(x => x.s === n).map(x => x.k) }; },
    en: () => { const o = pick1(DT_OBJ); return { q: `Nájdi po anglicky: ${o.en}.`, ans: DT_OBJ.filter(x => x.en === o.en).map(x => x.k), en: o.en }; }
  };
  const plan = g <= 1 ? ['tag', 'first', 'tag', 'count', 'tag'] : g === 2 ? ['tag', 'first', 'syl', 'count', 'tag'] : ['tag', 'en', 'syl', 'first', 'tag'];
  for (const kind of plan) { let c = null; for (let i = 0; i < 20; i++) { const x = mk[kind](); if (ok(x.ans) && !out.some(y => y.q === x.q)) { c = x; break; } } if (!c) c = mk.tag(); c.ans.forEach(k => used.add(k)); out.push(c); }
  return out;
}
function startDetect(bonus) { const p = P(); DT = { clues: dtClues(p.grade || 1).slice(0, bonus ? 2 : 99), i: 0, found: [], miss: 0, done: false }; sfx('whoosh'); go('detect', {}, 'u'); }
const DT_PAW = on => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><g fill="${on ? '#E8562A' : '#D9CFC3'}"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6.5" r="2.2"/><circle cx="14" cy="6.5" r="2.2"/><circle cx="18" cy="10" r="2.2"/></g></svg>`;
function dtScene() {
  const bg = `<svg class="dtbg" viewBox="0 0 100 110" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="110" fill="#CFEBF8"/><path d="M0 40 C30 32 60 38 100 30 V110 H0Z" fill="#A6D86E"/><path d="M0 70 C40 62 70 70 100 64 V110 H0Z" fill="#8CC75A"/>
  <rect x="17" y="30" width="6" height="30" fill="#8A5530" stroke="#4A2C18" stroke-width=".6"/><circle cx="20" cy="22" r="16" fill="#4FA34A" stroke="#2F5E2A" stroke-width=".7"/><circle cx="13" cy="17" r="5" fill="#7CC46A"/>
  <ellipse cx="56" cy="58" rx="22" ry="8" fill="#79BCEB" stroke="#4E9BD6" stroke-width=".7"/><path d="M40 58 q4-2 8 0 M58 61 q4-2 8 0" stroke="#fff" stroke-width=".6" fill="none"/>
  <path d="M30 110 C36 90 44 80 54 72 L62 72 C56 82 50 94 46 110Z" fill="#F3D9AE"/>
  <path d="M70 76 h20 v2 h-20Z M72 78 v6 M88 78 v6" stroke="#8A5530" stroke-width="1.4" fill="#C98A5A"/>
  <g class="dtbush"><circle cx="4" cy="44" r="7" fill="#3E9A5A" stroke="#2F5E2A" stroke-width=".6"/><circle cx="10" cy="46" r="6" fill="#4FA34A" stroke="#2F5E2A" stroke-width=".6"/></g>
  <circle cx="92" cy="8" r="5" fill="#FFE07A" stroke="#F4B23E" stroke-width=".6"/></svg>`;
  const objs = DT_OBJ.map(o => o.at.map(([x, y], j) => `<button class="dto${DT.found.includes(o.k) ? ' got' : ''}" data-k="${o.k}" style="left:${x}%;top:${y / 110 * 100}%;animation-delay:${(x * 7 + y * 3) % 30 / 10}s" aria-label="${o.n}">${o.e}</button>`).join('')).join('');
  return bg + objs;
}
VIEWS.detect = () => {
  const c = DT.clues[Math.min(DT.i, DT.clues.length - 1)];
  const paws = DT.clues.map((_, i) => DT_PAW(i < DT.i || (DT.done && i < DT.clues.length))).join('');
  const note = DT.found.length ? `<div class="dtnote"><b>Zápisník:</b>${DT.found.map(k => { const o = DT_OBJ.find(x => x.k === k); return `<span>${o.e} ${o.n}</span>`; }).join('')}</div>` : '';
  const bar = DT.done ? `<div class="dtbar won"><span class="dtbear">${bearSvg('cheer')}</span><div><b>Prípad vyriešený!</b><p>Našiel${P().av.gender === 'd' ? 'a' : ''} si Bystríkov med. Ďakujem, detektív!</p></div></div><button class="btn primary block" data-a="dt-end">Hotovo</button>`
    : `<div class="dtbar"><span class="dtbear">${bearSvg('think')}</span><div><small>Stopa ${DT.i + 1} z ${DT.clues.length}</small><b id="dtq">${esc(c.q)}</b></div><button class="dtsay press" data-a="dt-say" aria-label="Zopakovať stopu">🔊</button></div>`;
  return `<main class="view nonav dtview"><div class="qtop"><button class="iconbtn press" data-a="quit-detect" aria-label="Ukončiť">✕</button><div class="dthead"><b>Hlasový detektív</b><span class="dtpaws">${paws}</span></div></div>
  <div class="dtscene${DT.done ? ' won' : ''}" id="dtscene">${dtScene()}${DT.done ? '<span class="dthoney">🍯</span>' : ''}<div class="dtlens" id="dtlens" aria-hidden="true"><div class="dtlin" id="dtlin"></div></div></div>
  <p class="dthelp">${DT.done ? '' : 'Drž prst na obrázku a pozeraj lupou. Pusti, keď nájdeš.'}</p>${bar}${note}</main>`;
};
AFTER.detect = () => {
  const sc = $('#dtscene'), lens = $('#dtlens'), lin = $('#dtlin'); if (!sc) return; lin.innerHTML = dtScene(); lin.querySelectorAll('button').forEach(b => { b.disabled = true; b.tabIndex = -1; });
  if (!DT.done && !DT.said) { DT.said = DT.i + 1; setTimeout(() => ACT['dt-say'](), 350); }
  if (DT.done) return;
  let down = false, sx = 0, sy = 0, moved = false;
  const show = e => { const r = sc.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; lin.style.width = r.width + 'px'; lin.style.height = r.height + 'px'; lens.style.left = (x - 64) + 'px'; lens.style.top = (y - 150) + 'px'; lin.style.transform = `translate(${64 - x * 2}px,${64 - y * 2}px) scale(2)`; lens.classList.add('on'); };
  sc.addEventListener('pointerdown', e => { down = true; moved = false; sx = e.clientX; sy = e.clientY; try { sc.setPointerCapture(e.pointerId); } catch (x) { } show(e); });
  sc.addEventListener('pointermove', e => { if (!down) return; if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = true; show(e); });
  const up = e => { if (!down) return; down = false; lens.classList.remove('on'); lens.style.display = 'none'; const el = document.elementFromPoint(e.clientX, e.clientY); lens.style.display = ''; const b = el && el.closest('#dtscene > .dto'); if (b) dtPick(b.dataset.k, b); };
  sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', () => { down = false; lens.classList.remove('on'); });
};
function dtPick(k, el) {
  if (!DT || DT.done || DT.lock) return; const c = DT.clues[DT.i]; const o = DT_OBJ.find(x => x.k === k);
  if (c.ans.includes(k)) {
    DT.lock = true; DT.found.push(k); sfx('ok'); buzz(15); el.classList.add('hit'); try { burst(el, 24); } catch (e) { } say(`Áno! ${o.n}. Stopa nájdená.`);
    setTimeout(() => { DT.lock = false; DT.i++; DT.said = 0; if (DT.i >= DT.clues.length) { DT.done = true; sfx('level'); try { confetti(140, .35); } catch (e) { } setTimeout(() => say('Prípad vyriešený! Našiel si Bystríkov med.'), 300); } render(null); }, 1200);
  } else { DT.miss++; sfx('no'); buzz([20, 30, 20]); el.classList.remove('miss'); void el.offsetWidth; el.classList.add('miss'); say(`To je ${o.n}. Počúvaj ešte raz: ${c.q}`); }
}
ACT['dt-say'] = () => { if (!DT || DT.done) return; const c = DT.clues[DT.i]; say(c.q); const q = $('#dtq'); if (q) { q.classList.remove('pulse'); void q.offsetWidth; q.classList.add('pulse'); } };
ACT['quit-detect'] = () => { DT = null; if (BONUS) return bonusEnd(3); go('games', {}, 'b'); };
ACT['detect'] = () => startDetect();
ACT['dt-end'] = () => { if (BONUS) { const m = DT.miss; DT = null; return bonusEnd(m); } const p = P(); const before = p.xp; const xp = Math.max(15, 40 - DT.miss * 4); gain(p, xp); logAct('detect', null, DT.clues.length, DT.clues.length + DT.miss); touchStreak(p); checkBadges(p); save(); const mi = DT.miss; DT = null; go('result', { kind: 'detect', correct: 5, total: 5 + mi, miss: mi, xp, bonus: 0, before, after: p.xp, back: { v: 'games', p: {} } }, 'u'); };
