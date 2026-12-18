/* --- Spoločný orchester: lesné pódium, zvieratká-muzikanti, skladanie melódie na 8 kamienkoch; nástroje odomykajú správne odpovede, takty rytmická rozcvička (slabiky / násobky); v nedeľu koncert pre rodinu --- */
const OR_INS = [
  { id: 'drum', a: '🐻', n: 'Bystrík', i: '🥁', t: 'bubon', need: 0, c: '#FF7A3D', perc: 1 },
  { id: 'xylo', a: '🦔', n: 'Ježko', i: '🎵', t: 'xylofón', need: 20, c: '#FFC233' },
  { id: 'guit', a: '🐰', n: 'Zajko', i: '🎸', t: 'gitara', need: 80, c: '#5FD3A0' },
  { id: 'trum', a: '🐿️', n: 'Veverička', i: '🎺', t: 'trúbka', need: 180, c: '#8FB6FF' },
  { id: 'pian', a: '🦉', n: 'Sovička', i: '🎹', t: 'klavír', need: 320, c: '#C79BFF' }
];
const OR_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5'], OR_STEP = .24, OR_BARS = 4;
function orOf(p) {
  if (!p.orch) p.orch = { bars: 1, song: OR_INS.map((x, k) => { const b = Array.from({ length: OR_BARS }, () => Array(8).fill(0)); if (k === 0) b[0] = [1, 0, 2, 0, 1, 0, 2, 0]; if (k === 1) b[0] = [1, 0, 3, 0, 5, 0, 3, 0]; return b; }), cw: '', rd: '' };
  return p.orch;
}
const orCorrect = p => (p.stats && p.stats.correct) || 0;
const orOpen = (p, k) => orCorrect(p) >= OR_INS[k].need;
/* zvuky nástrojov */
function orSound(k, v, when = 0) {
  if (!v) return; const f = TN[OR_NOTES[v - 1]];
  try {
    if (k === 0) { if (v === 1) { tone(130, .28, 'sine', .38, when, 48); tone(70, .2, 'triangle', .12, when); } else air(.09, .09, when, 1800, 3600); }
    else if (k === 1) mar(f, when, .16, .5);
    else if (k === 2) { tone(f / 2, .7, 'triangle', .13, when, f / 2 * .996); tone(f, .25, 'sine', .04, when); }
    else if (k === 3) { tone(f, .32, 'square', .035, when, f * 1.004); tone(f, .32, 'sine', .07, when); }
    else piano(f / 2, when, .11, 1);
  } catch (e) { }
}
let ORC = { bar: 0, play: 0, step: -1, tm: 0, concert: 0 };
function orStop() { clearInterval(ORC.tm); ORC.tm = 0; ORC.play = 0; ORC.step = -1; $$('.orcol.on').forEach(e => e.classList.remove('on')); $$('.ormus.hop').forEach(e => e.classList.remove('hop')); const b = $('.orplay'); if (b) b.innerHTML = '▶ Zahrať'; }
function orLeaf(k) {
  const st = $('.orstage'), m = $(`.ormus[data-k="${k}"]`); if (!st || !m || document.documentElement.classList.contains('lite')) return;
  const r = st.getBoundingClientRect(), q = m.getBoundingClientRect(); const s = document.createElement('i'); s.className = 'orleaf'; s.textContent = Math.random() < .5 ? '♪' : '♫';
  s.style.cssText = `left:${q.left - r.left + q.width / 2}px;top:${q.top - r.top + 10}px;color:${OR_INS[k].c};--dx:${(Math.random() * 60 - 30) | 0}px;--rot:${(Math.random() * 80 - 40) | 0}deg`;
  st.appendChild(s); setTimeout(() => s.remove(), 1500);
}
/* prehrávanie: bars = ktoré takty, loops = koľkokrát, done = po skončení */
function orPlay(bars, loops = 1, done) {
  const p = P(), o = orOf(p); orStop(); ac(); ORC.play = 1; let n = 0; const total = bars.length * 8 * loops;
  const b = $('.orplay'); if (b) b.innerHTML = '■ Stop';
  const tick = () => {
    if (!['orch'].includes(UI.view)) { orStop(); return; }
    if (n >= total) { orStop(); if (done) done(); return; }
    const bar = bars[Math.floor(n / 8) % bars.length], st = n % 8;
    if (!ORC.concert && bar !== ORC.bar) { ORC.bar = bar; $$('.ortab').forEach(t => t.classList.toggle('on', +t.dataset.v === bar)); orFillGrid(); }
    $$('.orcol').forEach(c => c.classList.toggle('on', +c.dataset.s === st));
    OR_INS.forEach((x, k) => { if (!orOpen(p, k)) return; const v = o.song[k][bar][st]; const m = $(`.ormus[data-k="${k}"]`); if (v) { orSound(k, v); if (m) { m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); } if (Math.random() < .55) orLeaf(k); } });
    n++;
  };
  tick(); ORC.tm = setInterval(tick, OR_STEP * 1000);
}
function orCell(k, v) { const x = OR_INS[k]; if (!v) return '<i class="ordot"></i>'; if (x.perc) return `<i class="ordot ${v === 1 ? 'bum' : 'clap'}"></i>`; return `<i class="ordot n" style="--y:${(5 - v) * 5}px"></i>`; }
function orFillGrid() { const p = P(), o = orOf(p); $$('.orcell').forEach(c => { const k = +c.dataset.k, s = +c.dataset.s; const v = o.song[k][ORC.bar][s]; c.innerHTML = orCell(k, v); c.classList.toggle('set', !!v); }); }
function orStageHTML(p, big) {
  const night = big;
  return `<section class="orstage${big ? ' big' : ''}"><svg class="orbg" viewBox="0 0 390 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="orsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#2B2468' : '#BFE6FA'}"/><stop offset="1" stop-color="${night ? '#5B4A9E' : '#FFF0C9'}"/></linearGradient></defs><rect width="390" height="230" fill="url(#orsky)"/>${night ? '<circle cx="330" cy="40" r="16" fill="#FFF3C4"/><g fill="#fff" opacity=".8"><circle cx="40" cy="30" r="1.5"/><circle cx="120" cy="18" r="1.2"/><circle cx="210" cy="40" r="1.6"/><circle cx="270" cy="16" r="1.1"/><circle cx="80" cy="60" r="1"/></g>' : '<circle cx="335" cy="38" r="18" fill="#FFD95A"/>'}
  <g fill="${night ? '#2E5A3E' : '#7DBB5C'}"><path d="M0 150 Q20 70 40 150Z"/><path d="M30 150 Q55 50 80 150Z"/><path d="M310 150 Q335 60 360 150Z"/><path d="M345 150 Q370 80 390 150Z"/></g><g fill="${night ? '#24492F' : '#5E9E44'}"><path d="M-10 160 Q12 90 34 160Z"/><path d="M356 160 Q378 96 400 160Z"/></g>
  <path d="M0 150 Q195 128 390 150 V230 H0Z" fill="${night ? '#3D6B47' : '#9ED36E'}"/><path d="M38 168 H352 L372 214 H18Z" fill="#B97A45"/><path d="M38 168 H352 L356 176 H34Z" fill="#D9995C"/><g stroke="#9A6235" stroke-width="1.5" opacity=".6"><path d="M28 190 H362"/><path d="M22 204 H368"/></g>
  <path d="M60 34 Q195 70 330 34" stroke="#7A5A3A" stroke-width="1.5" fill="none"/>${['#FF7A3D', '#FFC233', '#5FD3A0', '#8FB6FF', '#FF8FA6', '#FFC233', '#5FD3A0'].map((c, i) => { const x = 80 + i * 38, y = 34 + Math.sin((i + .5) / 7 * Math.PI) * 22; return `<path d="M${x - 8} ${y - 2} L${x + 8} ${y - 2} L${x} ${y + 14}Z" fill="${c}"/>`; }).join('')}</svg>
  ${big ? '<i class="orcur l"></i><i class="orcur r"></i>' : ''}
  <div class="ormusrow">${OR_INS.map((x, k) => { const op = orOpen(p, k); return `<div class="ormus${op ? '' : ' lock'}" data-k="${k}" style="--c:${x.c}"><span class="ora">${k === 0 ? bearSvg('') : x.a}</span><span class="ori">${op ? x.i : '🔒'}</span><small>${op ? x.n : `ešte ${x.need - orCorrect(p)}`}</small></div>`; }).join('')}</div></section>`;
}
VIEWS.orch = () => {
  const p = P(), o = orOf(p); if (ORC.bar >= o.bars) ORC.bar = 0;
  if (ORC.concert) return `<main class="view nonav orview concert">${orStageHTML(p, 1)}<section class="orcon"><b>${ORC.concert === 2 ? 'Bravo! 👏' : 'Koncert pre rodinu'}</b><small>${ORC.concert === 2 ? 'Celá rodina tlieska. Orchester sa klania.' : 'Posaďte sa a počúvajte…'}</small>${ORC.concert === 2 ? '<button class="btn primary block" data-a="or-cend">Ďakujeme!</button>' : '<button class="btn block" data-a="or-cend">Ukončiť koncert</button>'}</section></main>`;
  const open = OR_INS.map((x, k) => k).filter(k => orOpen(p, k));
  const nextI = OR_INS.find((x, k) => !orOpen(p, k));
  const sun = new Date().getDay() === 0;
  const rows = open.map(k => { const x = OR_INS[k]; return `<div class="orrow" style="--c:${x.c}"><span class="orlab">${x.i}</span>${Array.from({ length: 8 }, (_, s) => `<button class="orcell press orcol${s % 2 ? '' : ' beat'}" data-a="or-cell" data-k="${k}" data-s="${s}" aria-label="${x.t} ${s + 1}"></button>`).join('')}</div>`; }).join('');
  return `<main class="view orview">${topbar('back-games')}<header class="orhead"><b>Spoločný orchester</b><small>Ťukaj na kamienky a zlož pesničku pre celú rodinu.</small></header>
  ${orStageHTML(p, 0)}
  <div class="ortabs">${Array.from({ length: OR_BARS }, (_, b) => b < o.bars ? `<button class="ortab press${b === ORC.bar ? ' on' : ''}" data-a="or-bar" data-v="${b}">Takt ${b + 1}</button>` : `<button class="ortab lock press" data-a="or-warm">🔒 ${b + 1}</button>`).join('')}</div>
  <section class="card orgrid">${rows}<p class="orhelp">${open.length > 1 ? 'Ťukaj opakovane – kamienok mení výšku tónu. Bubon: bum, tlesk, ticho.' : 'Bubon: bum, tlesk, ticho. Ďalší muzikanti prídu za správne odpovede.'}</p>
  <div class="orbtns"><button class="btn primary orplay" data-a="or-play">▶ Zahrať</button><button class="btn" data-a="or-clear">Vymazať takt</button></div></section>
  ${o.bars < OR_BARS ? `<button class="card orwarm press" data-a="or-warm"><span class="orwi">🥁</span><span class="grow"><b>Rytmická rozcvička</b><small>3 rytmy = nový takt pesničky (${o.bars}/${OR_BARS})</small></span><span class="pogo">Hrať</span></button>` : `<button class="card orwarm press" data-a="or-warm"><span class="orwi">🥁</span><span class="grow"><b>Rytmická rozcvička</b><small>Všetky takty máš. Trénuj rytmus ďalej!</small></span><span class="pogo">Hrať</span></button>`}
  <button class="card orfam press${sun ? ' sun' : ''}" data-a="or-concert"><span class="orwi">👨‍👩‍👧</span><span class="grow"><b>${sun ? 'Nedeľný koncert!' : 'Zahrať rodine'}</b><small>${o.cw === weekId() ? 'Tento týždeň už zaznel. Môžeš zahrať znova.' : 'Zavolaj rodinu – orchester zahrá celú pesničku. +10 bodov raz za týždeň.'}</small></span></button>
  ${nextI ? `<p class="ornext">${nextI.a} ${nextI.n} príde hrať na ${nextI.t}, keď budeš mať ${nextI.need} správnych odpovedí (teraz ${orCorrect(p)}).</p>` : ''}</main>${nav('me')}`;
};
AFTER.orch = () => { if (!ORC.concert) orFillGrid(); if (ORC.concert === 1 && !ORC.play) { const p = P(), o = orOf(p); setTimeout(() => { if (UI.view !== 'orch' || ORC.concert !== 1) return; orPlay(Array.from({ length: o.bars }, (_, i) => i), o.bars < 2 ? 3 : 2, () => { ORC.concert = 2; const pp = P(), oo = orOf(pp); if (oo.cw !== weekId()) { oo.cw = weekId(); gain(pp, 10); logAct('orch', null, 1, 1); save(); } render(null); air(1.6, .08, 0, 900, 2600); air(1.4, .06, .3, 1200, 3000); try { confetti(90, .4); } catch (e) { } say('Bravo! Krásny koncert.'); }); }, 1400); } };
ACT['orch'] = () => { ORC.concert = 0; go('orch', {}, 'u'); };
ACT['or-cell'] = (d, el) => { const p = P(), o = orOf(p); const k = +d.k, s = +d.s; const x = OR_INS[k]; const row = o.song[k][ORC.bar]; row[s] = (row[s] + 1) % (x.perc ? 3 : 6); const v = row[s]; const c = el || $(`.orcell[data-k="${k}"][data-s="${s}"]`); if (c) { c.innerHTML = orCell(k, v); c.classList.toggle('set', !!v); } if (v) { ac(); orSound(k, v); } save(); };
ACT['or-bar'] = d => { ORC.bar = +d.v; $$('.ortab').forEach(t => t.classList.toggle('on', +t.dataset.v === ORC.bar)); orFillGrid(); sfx('tap'); if (!ORC.play) orPlay([ORC.bar], 1); };
ACT['or-play'] = () => { if (ORC.play) { orStop(); return; } const o = orOf(P()); orPlay(o.bars > 1 ? Array.from({ length: o.bars }, (_, i) => i) : [ORC.bar], o.bars > 1 ? 1 : 2); };
ACT['or-clear'] = () => { const o = orOf(P()); o.song.forEach(r => r[ORC.bar] = Array(8).fill(0)); save(); orFillGrid(); sfx('whoosh'); };
ACT['or-concert'] = () => { orStop(); ORC.concert = 1; render(null); sfx('whoosh'); };
ACT['or-cend'] = () => { orStop(); ORC.concert = 0; render(null); };
/* --- Rytmická rozcvička --- */
const OR_WORDS = [['🌳', 'strom', 'strom'], ['🐶', 'pes', 'pes'], ['🐘', 'slon', 'slon'], ['🏠', 'dom', 'dom'], ['🐟', 'ryba', 'ry-ba'], ['🦉', 'sova', 'so-va'], ['🐸', 'žaba', 'ža-ba'], ['🦊', 'líška', 'líš-ka'], ['🍌', 'banán', 'ba-nán'], ['🥕', 'mrkva', 'mrk-va'], ['🦔', 'ježko', 'jež-ko'], ['🐻', 'medveď', 'med-veď'], ['🍉', 'melón', 'me-lón'], ['🍓', 'jahoda', 'ja-ho-da'], ['🦒', 'žirafa', 'ži-ra-fa'], ['🍒', 'čerešne', 'če-reš-ne'], ['🚗', 'autíčko', 'au-tíč-ko'], ['🍅', 'paradajka', 'pa-ra-daj-ka'], ['🐢', 'korytnačka', 'ko-ryt-nač-ka'], ['🚂', 'lokomotíva', 'lo-ko-mo-tí-va']];
let ORR = null;
function orTask(g, kind) {
  if (kind === 'syl') { const pool = OR_WORDS.filter(w => g <= 1 ? w[2].split('-').length <= 4 : true); const w = pool[Math.floor(Math.random() * pool.length)]; return { k: 'syl', w, n: w[2].split('-').length }; }
  const n = g === 3 ? 2 + Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 4); const len = g === 3 ? 12 : 16; const start = g === 3 ? 1 : 1 + Math.floor(Math.random() * 3) * len;
  const nums = Array.from({ length: len }, (_, i) => start + i); return { k: 'mul', n, nums, ans: nums.filter(v => v % n === 0) };
}
function startOrWarm() { const p = P(), g = p.grade || 1; const kinds = g <= 2 ? ['syl', 'syl', 'syl'] : g === 3 ? ['syl', 'mul', 'mul'] : ['mul', 'mul', 'mul']; ORR = { t: kinds.map(k => orTask(g, k)), i: 0, miss: 0, taps: 0, sel: [], state: 'play', tries: 0 }; orStop(); sfx('whoosh'); go('orchr', {}, 'u'); }
VIEWS.orchr = () => {
  const r = ORR.t[ORR.i]; const dots = ORR.t.map((_, i) => `<i class="${i < ORR.i ? 'ok' : i === ORR.i ? 'cur' : ''}"></i>`).join('');
  const done = ORR.state === 'ok' || ORR.state === 'shown';
  let body;
  if (r.k === 'syl') {
    body = `<section class="orrq"><span class="orrw">${r.w[0]}</span><b>${done ? r.w[2].split('-').map(s => `<span class="orsy">${esc(s)}</span>`).join('<i>·</i>') : esc(r.w[1])}</b><small>${done ? `${r.n} ${plural(r.n, 'slabika', 'slabiky', 'slabík')} = ${r.n} ${plural(r.n, 'úder', 'údery', 'úderov')}` : 'Vytlieskaj slovo na bubne – za každú slabiku jeden úder.'}</small></section>
    <div class="orbeats">${Array.from({ length: Math.max(ORR.taps, done ? r.n : 0) }, (_, i) => `<i class="${done ? (i < r.n ? 'ok' : 'x') : ''}"></i>`).join('') || '<em>Ťukni na bubon</em>'}</div>
    <button class="ordrum press" data-a="orr-tap" ${done ? 'disabled' : ''} aria-label="Bubon">${bearSvg(ORR.state === 'ok' ? 'cheer' : '')}<span>🥁</span></button>
    ${done ? '' : `<div class="orbtns"><button class="btn" data-a="orr-reset" ${ORR.taps ? '' : 'disabled'}>Znova</button><button class="btn primary" data-a="orr-check" ${ORR.taps ? '' : 'disabled'}>Hotovo</button></div>`}`;
  } else {
    body = `<section class="orrq"><span class="orrw">🎵</span><b>Rytmus čísla ${r.n}</b><small>${done ? `Násobky ${r.n}: ${r.ans.join(', ')}` : `Ťukni na každý kamienok, ktorý je násobkom ${r.n}. Tam zaznie bubon.`}</small></section>
    <div class="ormul" style="--cols:4">${r.nums.map(v => { const on = ORR.sel.includes(v), a = r.ans.includes(v); const cls = done ? (a ? (on || ORR.state === 'shown' ? ' ok' : '') : on ? ' x' : '') : on ? ' on' : ''; return `<button class="ormst press${cls}" data-a="orr-sel" data-v="${v}" ${done ? 'disabled' : ''}>${v}</button>`; }).join('')}</div>
    ${done ? '' : `<div class="orbtns"><button class="btn primary block" data-a="orr-check" ${ORR.sel.length ? '' : 'disabled'}>▶ Zahrať rytmus</button></div>`}`;
  }
  return `<main class="view nonav orview orr"><div class="qtop"><button class="iconbtn press" data-a="orr-quit" aria-label="Ukončiť">✕</button><div class="ckhead"><b>Rytmická rozcvička</b><span class="ckdots">${dots}</span></div><button class="iconbtn press" data-a="orr-say" aria-label="Povedať nahlas">🔊</button></div>
  ${body}${done ? `<button class="btn primary block" data-a="orr-next">${ORR.i + 1 >= ORR.t.length ? 'Hotovo' : 'Ďalej'}</button>` : ''}</main>`;
};
AFTER.orchr = () => { if (!ORR.said) { ORR.said = 1; setTimeout(() => ACT['orr-say'](), 350); } };
ACT['orr-say'] = () => { const r = ORR.t[ORR.i]; say(r.k === 'syl' ? `${r.w[1]}. Vytlieskaj slovo ${r.w[1]} na bubne.` : `Ťukni na všetky násobky čísla ${r.n}.`); };
ACT['orr-tap'] = () => { if (ORR.state !== 'play') return; ac(); orSound(0, 1); ORR.taps = Math.min(8, ORR.taps + 1); const b = $('.orbeats'); if (b) b.innerHTML = Array.from({ length: ORR.taps }, () => '<i></i>').join(''); $$('.orrq ~ .orbtns .btn').forEach(x => x.disabled = false); const d = $('.ordrum'); if (d) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); } };
ACT['orr-reset'] = () => { ORR.taps = 0; render(null); };
ACT['orr-sel'] = d => { const v = +d.v; const i = ORR.sel.indexOf(v); if (i >= 0) ORR.sel.splice(i, 1); else { ORR.sel.push(v); ac(); orSound(0, 1); } render(null); };
function orrRes(ok) {
  const r = ORR.t[ORR.i];
  if (ok) { ORR.state = 'ok'; render(null); sfx('ok'); buzz(15); say(r.k === 'syl' ? r.w[2].replace(/-/g, ', ') : 'Krásny rytmus!'); }
  else { ORR.miss++; ORR.tries++; if (ORR.tries >= 2) { ORR.state = 'shown'; render(null); sfx('no'); say(r.k === 'syl' ? `${r.w[2].replace(/-/g, ', ')}. To je ${r.n} ${plural(r.n, 'úder', 'údery', 'úderov')}.` : `Násobky ${r.n} sú ${r.ans.join(', ')}.`); } else { sfx('no'); hint(r.k === 'syl' ? 'Skús to ešte raz – povedz slovo pomaly a tlieskaj.' : 'Niečo nesedí. Skontroluj kamienky a zahraj znova.'); if (r.k === 'syl') { ORR.taps = 0; render(null); } } }
}
ACT['orr-check'] = () => {
  const r = ORR.t[ORR.i]; if (ORR.state !== 'play') return;
  if (r.k === 'syl') return orrRes(ORR.taps === r.n);
  ORR.state = 'busy'; ac(); r.nums.forEach((v, i) => { const on = ORR.sel.includes(v); orSound(0, on ? 1 : 2, i * .2); setTimeout(() => { const b = $(`.ormst[data-v="${v}"]`); if (b) { b.classList.add('beat'); setTimeout(() => b.classList.remove('beat'), 180); } }, i * 200); });
  setTimeout(() => { if (!ORR) return; ORR.state = 'play'; const ok = ORR.sel.length === r.ans.length && r.ans.every(v => ORR.sel.includes(v)); orrRes(ok); }, r.nums.length * 200 + 150);
};
ACT['orr-next'] = () => {
  ORR.i++; ORR.taps = 0; ORR.sel = []; ORR.state = 'play'; ORR.tries = 0; ORR.said = 0;
  if (ORR.i >= ORR.t.length) {
    const p = P(), o = orOf(p); const before = p.xp; const first = o.rd !== today(); const xp = first ? Math.max(10, 25 - ORR.miss * 3) : 5; o.rd = today(); const nb = o.bars < OR_BARS; if (nb) o.bars++;
    gain(p, xp); logAct('orch', null, ORR.t.length, ORR.t.length + ORR.miss); touchStreak(p); checkBadges(p); save(); const mi = ORR.miss; ORR = null; ORC.bar = nb ? o.bars - 1 : ORC.bar;
    go('result', { kind: 'orch', correct: null, total: null, miss: mi, bar: nb ? o.bars : 0, xp, bonus: 0, before, after: p.xp, back: { v: 'orch', p: {} } }, 'u'); return;
  }
  sfx('whoosh'); render(null);
};
ACT['or-warm'] = () => startOrWarm();
ACT['orr-quit'] = () => { ORR = null; go('orch', {}, 'b'); };
function orchCardMe(p) { const o = orOf(p); const sun = new Date().getDay() === 0; const n = OR_INS.filter((x, k) => orOpen(p, k)).length; return `<button class="card gcard orme press${sun ? ' sun' : ''}" data-a="orch"><span class="gmini ormini">🎶</span><span class="gtx"><b>Spoločný orchester</b><small>${sun && o.cw !== weekId() ? 'Dnes je nedeľný koncert pre rodinu!' : `${n} ${plural(n, 'muzikant', 'muzikanti', 'muzikantov')} · ${o.bars} ${plural(o.bars, 'takt', 'takty', 'taktov')}`}</small></span>${sun && o.cw !== weekId() ? '<em>🎵</em>' : ''}</button>`; }
