/* --- Moja kniha objavov: za zvládnutú tému si dieťa vyplní stránku (nálepka, veta „Dnes viem…“, pečiatka), kniha sa listuje a dá sa vytlačiť --- */
const BK_TAPE = ['#F6C343', '#79BCEB', '#F29BB0', '#9FE3B0', '#B9A9F2'];
const BK_MOOD = [['😊', 'Bolo to ľahké'], ['🙂', 'Akurát'], ['😅', 'Dalo to zabrať']];
const bookOf = p => (p.book = p.book || []);
function bookWait(p) { const have = new Set(bookOf(p).map(x => x.id)); return Object.entries(p.topics || {}).filter(([id, ts]) => TOPIC[id] && TOPIC[id].g > 0 && !have.has(id) && (ts.stars >= 2 || ts.mastered)).sort((a, b) => (b[1].last || 0) - (a[1].last || 0)).map(([id]) => id); }
function bkSentences(t) {
  const out = []; const seen = new Set();
  for (let k = 0; k < 20 && out.length < 3; k++) {
    let q; try { q = makeQuestion(t, 'quiz'); } catch (e) { break; } if (!q || q.html || !q.text) continue;
    const a = String(q.full || q.answer); let s;
    if (/=\s*\?/.test(q.text)) s = q.text.replace(/\?/, a);
    else if (/_{2,}|…/.test(q.text) && q.text.length < 80) s = q.text.replace(/\s*(_{2,}|…)/, ' ' + a);
    else s = `${q.text.replace(/\s+$/, '')} ${/[?:]$/.test(q.text.trim()) ? '' : '–'} ${a}`.replace(/\s+/g, ' ');
    if (s.length > 110 || seen.has(s)) continue; seen.add(s); out.push(s);
  }
  const tn = t.name.replace(/[?!.]+$/, ''); const fb = [`Viem riešiť úlohy z témy „${tn}“.`, `Téma „${tn}“ mi už ide.`, `Viem viac ako včera: ${tn}.`]; for (const x of fb) if (out.length < 3) out.push(x);
  return out;
}
let BKW = null, BKP = 0;
function bookWrite(id) { const t = TOPIC[id]; if (!t) return; BKW = { id, opts: bkSentences(t), s: null, own: '', mood: 1, tape: Math.floor(Math.random() * BK_TAPE.length) }; sfx('whoosh'); go('bookw', {}, 'u'); }
const bkSticker = t => `<span class="bksticker" aria-hidden="true"><span>${t.icon || '📘'}</span></span>`;
function bkPage(x, i, p) {
  const t = TOPIC[x.id]; if (!t) return ''; const d = new Date(x.t); const m = BK_MOOD[x.m] || BK_MOOD[1];
  return `<article class="bkpage" style="--tape:${BK_TAPE[x.c % BK_TAPE.length]}"><i class="bktape" aria-hidden="true"></i><span class="bkno">${i + 1}</span>${bkSticker(t)}<small class="bksub">${esc(SUBJECTS[t.s] ? SUBJECTS[t.s].name : '')} · ${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}</small><h2>${esc(t.name)}</h2><p class="bklead">Dnes viem, že…</p><p class="bkhand">${esc(x.s)}</p><span class="bkstamp" aria-label="${m[1]}"><b>${m[0]}</b><small>${m[1]}</small></span><span class="bkbear" aria-hidden="true">${bearSvg('')}</span></article>`;
}
VIEWS.book = () => {
  const p = P(); const bk = bookOf(p); const wait = bookWait(p); const n = bk.length; BKP = Math.max(0, Math.min(BKP, n));
  const cover = `<article class="bkpage bkcover"><span class="bkcorner" aria-hidden="true"></span><b class="bkct">Moja kniha objavov</b><span class="bkcbear" aria-hidden="true">${bearSvg('cheer')}</span><span class="bkcn">${esc(p.name)}</span><small>${n} ${plural(n, 'stránka', 'stránky', 'stránok')}</small></article>`;
  const cur = BKP === 0 ? cover : bkPage(bk[BKP - 1], BKP - 1, p);
  const waitCard = wait.length ? `<button class="card bkwait press" data-a="bk-write" data-id="${wait[0]}"><span class="bkwi">${TOPIC[wait[0]].icon || '📘'}</span><span class="grow"><b>Nová stránka čaká</b><small>${esc(TOPIC[wait[0]].name)}${wait.length > 1 ? ` a ďalšie (${wait.length - 1})` : ''}</small></span><span class="bkgo">Vyplniť</span></button>` : `<p class="muted b" style="text-align:center">Novú stránku si vyplníš, keď zvládneš tému aspoň na 2 hviezdy.</p>`;
  return `${topbar('back-games')}<main class="view bkview"><h1>Moja kniha objavov</h1>${waitCard}
  <div class="bkbook"><div class="bkflip" id="bkflip">${cur}</div></div>
  <div class="bknav"><button class="iconbtn press" data-a="bk-turn" data-d="-1" ${BKP ? '' : 'disabled'} aria-label="Späť">◀</button><span>${BKP === 0 ? 'Obal' : `Stránka ${BKP} z ${n}`}</span><button class="iconbtn press" data-a="bk-turn" data-d="1" ${BKP < n ? '' : 'disabled'} aria-label="Ďalej">▶</button></div>
  ${n ? '<button class="btn block" data-a="bk-print">Vytlačiť knihu pre rodičov</button>' : ''}</main>${nav('me')}
  <div class="bkprint" aria-hidden="true"><h1>Moja kniha objavov – ${esc(p.name)}</h1>${bk.map((x, i) => bkPage(x, i, p)).join('')}</div>`;
};
VIEWS.bookw = () => {
  const p = P(); const t = TOPIC[BKW.id]; const ok = !!(BKW.s || BKW.own.trim());
  return `<main class="view nonav bkw"><div class="qtop"><button class="iconbtn press" data-a="nav" data-v="book" aria-label="Zavrieť">✕</button><div class="ckhead"><b>Nová stránka</b><small class="muted b">${esc(t.name)}</small></div></div>
  <article class="bkpage edit" style="--tape:${BK_TAPE[BKW.tape]}"><i class="bktape" aria-hidden="true"></i>${bkSticker(t)}<h2>${esc(t.name)}</h2><p class="bklead">Dnes viem, že…</p><p class="bkhand ${ok ? '' : 'ph'}">${esc(BKW.own.trim() || BKW.s || 'Vyber vetu nižšie')}</p></article>
  <section class="bkstep"><b>1. Čo si sa naučil${p.av.gender === 'd' ? 'a' : ''}?</b>${BKW.opts.map((s, i) => `<button class="bkopt press${BKW.s === s && !BKW.own.trim() ? ' on' : ''}" data-a="bk-pick" data-i="${i}">${esc(s)}</button>`).join('')}${p.grade >= 2 ? `<input class="bkown" id="bkown" maxlength="90" placeholder="Alebo napíš vlastnú vetu" value="${esc(BKW.own)}" oninput="window.bysBkOwn(this.value)">` : ''}</section>
  <section class="bkstep"><b>2. Aké to bolo?</b><div class="bkmoods">${BK_MOOD.map(([e, n], i) => `<button class="bkmood press${BKW.mood === i ? ' on' : ''}" data-a="bk-mood" data-i="${i}"><span>${e}</span>${n}</button>`).join('')}</div></section>
  <section class="bkstep"><b>3. Farba pásky</b><div class="bktapes">${BK_TAPE.map((c, i) => `<button class="bktp press${BKW.tape === i ? ' on' : ''}" data-a="bk-tape" data-i="${i}" style="background:${c}" aria-label="Páska ${i + 1}"></button>`).join('')}</div></section>
  <button class="btn primary block" data-a="bk-save" id="bksave" ${ok ? '' : 'disabled'}>Vlepiť do knihy</button></main>`;
};
window.bysBkOwn = v => { if (!BKW) return; BKW.own = v; const h = $('.bkpage.edit .bkhand'); if (h) { h.textContent = v.trim() || BKW.s || 'Vyber vetu nižšie'; h.classList.toggle('ph', !(v.trim() || BKW.s)); } const b = $('#bksave'); if (b) b.disabled = !(v.trim() || BKW.s); };
ACT['bk-write'] = d => bookWrite(d.id);
ACT['bk-pick'] = d => { BKW.s = BKW.opts[+d.i]; BKW.own = ''; sfx('tap'); render(null); };
ACT['bk-mood'] = d => { BKW.mood = +d.i; sfx('pop'); render(null); };
ACT['bk-tape'] = d => { BKW.tape = +d.i; sfx('tap'); render(null); };
ACT['bk-save'] = () => { const p = P(); const s = (BKW.own.trim() || BKW.s || '').slice(0, 110); if (!s) return; bookOf(p).push({ id: BKW.id, t: Date.now(), s, m: BKW.mood, c: BKW.tape }); p.coins = (p.coins || 0) + 5; save(); BKW = null; BKP = bookOf(p).length; sfx('pop'); go('book', {}, 'b'); setTimeout(() => { const pg = $('#bkflip .bkpage'); if (pg) pg.classList.add('fresh'); try { confetti(70, .4); } catch (e) { } hint('Stránka je vo vašej knihe! +5 slniečok'); }, 80); };
ACT['bk-turn'] = d => { const p = P(); const n = bookOf(p).length; const nx = Math.max(0, Math.min(n, BKP + +d.d)); if (nx === BKP) return; const f = $('#bkflip'); sfx('flip'); if (f && !document.documentElement.classList.contains('lite')) { f.classList.add(+d.d > 0 ? 'outL' : 'outR'); setTimeout(() => { BKP = nx; render(null); const g = $('#bkflip'); if (g) g.classList.add(+d.d > 0 ? 'inR' : 'inL'); }, 260); } else { BKP = nx; render(null); } };
ACT['bk-print'] = () => { sfx('tap'); document.documentElement.classList.add('bkprinting'); setTimeout(() => { try { window.print(); } catch (e) { toast('Tlač tu nie je dostupná.'); } setTimeout(() => document.documentElement.classList.remove('bkprinting'), 800); }, 100); };
function bookCardMe(p) { const n = bookOf(p).length; const w = bookWait(p).length; return `<button class="card gcard bkme press" data-a="nav" data-v="book"><span class="gmini bkmini"><span class="bkmb"></span></span><span class="gtx"><b>Kniha objavov</b><small>${w ? `${w} ${plural(w, 'nová stránka čaká', 'nové stránky čakajú', 'nových stránok čaká')}` : `${n} ${plural(n, 'stránka', 'stránky', 'stránok')}`}</small></span>${w ? `<em>${w}</em>` : ''}</button>`; }
function bookResCard(r) { const p = P(); const id = r.retry && r.retry.length === 1 ? r.retry[0] : null; if (!id || !bookWait(p).includes(id)) return ''; return `<button class="card rs2garden bkres press" data-a="bk-write" data-id="${id}"><span class="bkwi">${TOPIC[id].icon || '📘'}</span><span class="gtx"><small style="color:#7C66D6">Kniha objavov</small><b>Vyplň novú stránku o tom, čo vieš</b></span><span class="rs2go">Vyplniť</span></button>`; }
