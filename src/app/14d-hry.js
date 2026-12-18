/* Hry bez učenia: Pexeso a Skákajúci Bystrík + celoobrazovkové odomknutie hry kľúčom */
const PEX_E = ['🐻', '🦊', '🐸', '🐼', '🦄', '🐙', '🍓', '🍉', '🚀', '⚽', '🌈', '🎈', '🐢', '🦋', '🍩', '🎁'];
function pexNew() { const n = { me: 4, e: 6, h: 8, i: 8 }[GM.d] || 6; const em = shuffle(PEX_E.slice()).slice(0, n); GM.pc = shuffle([...em, ...em]).map(e => ({ e, o: 0, ok: 0 })); GM.pf = []; GM.lockIn = false; }
function pexHTML() { const n = GM.pc.length; return `<div class="pexgrid c${n > 12 ? 4 : n > 8 ? 4 : 4}" id="pexgrid">${GM.pc.map((c, i) => `<button class="pexc ${c.o || c.ok ? 'open' : ''} ${c.ok ? 'ok' : ''}" data-a="pex" data-i="${i}" aria-label="${c.o || c.ok ? c.e : 'Karta'}"><span class="pin"><span class="pfr">${c.e}</span><span class="pbk">🐾</span></span></button>`).join('')}</div>`; }
function pexDraw() { const w = $('#pexwrap'); if (w) w.innerHTML = pexHTML(); }
function pexTap(i) {
  if (!GM || GM.ended || GM.lockIn) return; const c = GM.pc[i]; if (!c || c.o || c.ok) return;
  c.o = 1; GM.pf.push(i); sfx('tap'); const el = $(`#pexgrid [data-i="${i}"]`); if (el) el.classList.add('open');
  if (GM.pf.length < 2) return; const [a, b] = GM.pf; GM.pf = [];
  if (GM.pc[a].e === GM.pc[b].e) { GM.pc[a].ok = GM.pc[b].ok = 1; setTimeout(() => { $$(`#pexgrid [data-i="${a}"], #pexgrid [data-i="${b}"]`).forEach(x => x.classList.add('ok')); gHit(true, el); if (GM.pc.every(x => x.ok)) { GM.score += 2; const s = $('#gscore'); if (s) s.textContent = '⭐ ' + GM.score; hint('Všetky páry! +2 ⭐ Ideme ďalej!', true); try { confetti(60, .4); } catch (e) { } GM.lockIn = true; setTimeout(() => { if (!GM || GM.ended) return; pexNew(); pexDraw(); }, 1100); } }, 260); }
  else { GM.lockIn = true; setTimeout(() => { GM.pc[a].o = GM.pc[b].o = 0; $$(`#pexgrid [data-i="${a}"], #pexgrid [data-i="${b}"]`).forEach(x => x.classList.remove('open')); GM.lockIn = false; }, 850); }
}
/* Skákajúci Bystrík */
function jumpSpawn() {
  const area = $('#jarea'); if (!area || !GM || GM.ended) return; const star = Math.random() < .3;
  const o = document.createElement('span'); o.className = 'jobs' + (star ? ' star' : ''); o.textContent = star ? '⭐' : pick(['🌵', '🪨', '🦔', '🍄', '🪵']); o.dataset.k = star ? 's' : 'o';
  o.style.animationDuration = (2.6 * DF().sp) + 's'; o.addEventListener('animationend', () => o.remove()); area.appendChild(o);
}
function jumpTick() {
  if (!GM || GM.ended) return; const b = $('#jbear'); if (!b) return; const br = b.getBoundingClientRect(); const bx1 = br.left + br.width * .34, bx2 = br.right - br.width * .34, bBot = br.bottom - br.height * .08, bTop = br.top + br.height * .2;
  $$('#jarea .jobs').forEach(o => { if (o.dataset.done) return; const r = o.getBoundingClientRect(); const cx = r.left + r.width / 2;
    const overlap = r.right - 6 > bx1 && r.left + 6 < bx2;
    if (o.dataset.k === 's') { if (overlap && r.bottom > bTop && r.top < bBot) { o.dataset.done = 1; o.classList.add('got'); gHit(true, o); } else if (cx < bx1 - 30) o.dataset.done = 1; return; }
    if (overlap && bBot > r.top + 18) { o.dataset.done = 1; o.classList.add('hit'); b.classList.add('ouch'); setTimeout(() => b.classList.remove('ouch'), 500); gHit(false, o); }
    else if (cx < bx1 - 4) { o.dataset.done = 1; GM.score++; const s = $('#gscore'); if (s) s.textContent = '⭐ ' + GM.score; sfx('pop'); } });
}
function jumpGo() { if (!GM || GM.ended) return; const b = $('#jbear'); if (!b || b.classList.contains('up')) return; b.classList.add('up'); sfx('whoosh'); setTimeout(() => b.classList.remove('up'), 800); }
function newGameView() {
  if (GM.k === 'pexeso') return `<p class="deckinfo">Nájdi dvojice rovnakých obrázkov 🃏</p><div id="pexwrap">${pexHTML()}</div>`;
  if (GM.k === 'jump') return `<section class="jarea" id="jarea" data-a="jump" role="button" aria-label="Skoč"><i class="jsky"></i><span class="jcloud c1">☁️</span><span class="jcloud c2">☁️</span><i class="jground"></i><div class="jbear" id="jbear">${bearSvg('')}</div></section><p class="deckinfo">Ťukni kdekoľvek a Bystrík preskočí prekážku. Zbieraj ⭐!</p>`;
  return '';
}
function newGameStart(k) { if (k === 'pexeso') { GM.left = 90; pexNew(); } if (k === 'jump') { GM.left = 60; } }
function newGameAfter() {
  if (GM.k === 'jump') { (GM.jT || []).forEach(x => { clearTimeout(x); clearInterval(x); }); const J = GM.jT = []; const sp = DF().sp; const loop = () => { if (!GM || GM.ended || UI.view !== 'game') return; jumpSpawn(); const x = setTimeout(loop, (1100 + Math.random() * 1100) * sp); J.push(x); TIMERS.push(x); }; const a = setTimeout(loop, 800), b = setInterval(jumpTick, 40); J.push(a, b); TIMERS.push(a, b); }
}
ACT.pex = d => pexTap(+d.i);
ACT.jump = () => jumpGo();
/* odomknutie hry: kľúč priletí oblúkom, zasunie sa do zámku a otočí, zámok cvakne a odpadne, hra sa rozžiari */
const UNL_SHK = '<svg class="u2lock" viewBox="0 0 110 120" aria-hidden="true"><defs><linearGradient id="u2lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE07A"/><stop offset="1" stop-color="#F2A81D"/></linearGradient><linearGradient id="u2sg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9CED8"/><stop offset=".5" stop-color="#F4F6FA"/><stop offset="1" stop-color="#9AA1AE"/></linearGradient></defs><g class="u2shk"><path d="M30 56 V36 a25 25 0 0 1 50 0 V56" fill="none" stroke="url(#u2sg)" stroke-width="13" stroke-linecap="round"/></g></svg>';
const UNL_BODY = '<svg class="u2lock" viewBox="0 0 110 120" aria-hidden="true"><rect x="12" y="50" width="86" height="66" rx="18" fill="url(#u2lg)" stroke="#B9780A" stroke-width="3"/><rect x="20" y="56" width="70" height="9" rx="4.5" fill="#fff" opacity=".45"/><circle cx="55" cy="80" r="10" fill="#6B4300"/><path d="M50 84 h10 l-2 17 h-6z" fill="#6B4300"/></svg>';
const UNL_KEY = '<svg class="u2key" viewBox="0 0 54 120" aria-hidden="true"><defs><linearGradient id="u2kg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".55" stop-color="#FFC93C"/><stop offset="1" stop-color="#D99A12"/></linearGradient></defs><circle cx="27" cy="22" r="19" fill="url(#u2kg)" stroke="#A86F00" stroke-width="3"/><circle cx="27" cy="22" r="8" fill="none" stroke="#A86F00" stroke-width="3"/><rect x="22" y="38" width="10" height="74" rx="4" fill="url(#u2kg)" stroke="#A86F00" stroke-width="3"/><path d="M32 86 h10 v8 h-10 M32 100 h7 v7 h-7" fill="url(#u2kg)" stroke="#A86F00" stroke-width="3" stroke-linejoin="round"/></svg>';
function unlockAnim(k) {
  const g = GAMES[k]; const ix = Object.keys(GAMES).indexOf(k); const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('lite');
  const o = document.createElement('div'); o.className = 'unl2'; o.style.setProperty('--bg', LUNABG[ix % LUNABG.length]); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Hra odomknutá');
  const cols = ['#FFE58A', '#FFFFFF', '#FF9FC0', '#8FF0C8', '#9FC4FF'];
  o.innerHTML = `<i class="u2rays" aria-hidden="true"></i><i class="u2ring" aria-hidden="true"></i>${Array.from({ length: 26 }, (_, i) => `<i class="u2spark ${i % 3 ? '' : 'st'}" style="--c:${cols[i % cols.length]}" aria-hidden="true"></i>`).join('')}<div class="u2stage"><div class="u2card"><span class="u2ic">${g.i}</span></div><div class="u2lw">${UNL_SHK}${UNL_KEY}${UNL_BODY}</div></div><h2>Odomknuté!</h2><p class="u2n">${g.i} ${esc(g.n)}</p><button class="btn primary u2play" data-a="unl-play" data-g="${k}">▶ Hrať</button><button class="u2x" data-a="unl-close">Neskôr</button>`;
  document.body.appendChild(o);
  const $o = s => o.querySelector(s), A = (el, kf, opt) => el && el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.3,.7,.3,1)', ...opt });
  const key = $o('.u2key'), lock = $o('.u2lw'), shk = $o('.u2shk'), card = $o('.u2card'), ic = $o('.u2ic');
  const finish = () => { A(ic, [{ filter: 'blur(5px) grayscale(.9) brightness(.75)' }, { filter: 'none' }], { duration: 300 }); [['h2', 0], ['.u2n', 80], ['.u2play', 160], ['.u2x', 240]].forEach(([s, d]) => A($o(s), [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: d })); };
  if (reduce || !o.animate) { lock && lock.remove(); finish(); sfx('level'); say('Hra ' + g.n + ' je odomknutá!'); return; }
  sfx('whoosh');
  A(card, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 450 });
  A(lock, [{ transform: 'translateY(30px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, delay: 120, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  /* let kľúča oblúkom zhora sprava, natočí sa hrotom dolu nad kľúčovú dierku */
  A(key, [{ opacity: 0, transform: 'translate(150px,-150px) rotate(-150deg) scale(.6)' }, { opacity: 1, transform: 'translate(120px,-40px) rotate(-90deg) scale(.85)', offset: .35 }, { opacity: 1, transform: 'translate(50px,10px) rotate(-30deg) scale(.95)', offset: .7 }, { opacity: 1, transform: 'translate(0,26px) rotate(0) scale(.9)' }], { duration: 800, delay: 350, easing: 'cubic-bezier(.45,.05,.3,1)' });
  const T = (f, ms) => setTimeout(() => { if (o.isConnected) f(); }, ms);
  /* zasunutie */
  T(() => { sfx('tap'); A(key, [{ transform: 'translate(0,26px) rotate(0) scale(.9)' }, { transform: 'translate(0,44px) rotate(0) scale(.9,.82)' }], { duration: 220, easing: 'ease-in' }); }, 1170);
  /* otočenie kľúča (zúženie = otáča sa okolo svojej osi) + zámok sa zachveje */
  T(() => { buzz(12); A(key, [{ transform: 'translate(0,44px) scale(.9,.82)' }, { transform: 'translate(0,44px) scale(.18,.82)', offset: .5 }, { transform: 'translate(0,44px) scale(-.9,.82)' }], { duration: 380, easing: 'ease-in-out' }); A(lock, [{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 380 }); }, 1420);
  /* cvak: oblúk vyskočí a odklopí sa */
  T(() => { sfx('coin'); buzz([20, 30, 20]); A(shk, [{ transform: 'none' }, { transform: 'translateY(-16px)', offset: .4 }, { transform: 'translate(0,-16px) rotate(38deg)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); shk.style.transformOrigin = '80px 56px'; shk.style.transformBox = 'view-box'; }, 1820);
  /* zámok aj s kľúčom odpadne, výbuch svetla */
  T(() => {
    sfx('level'); A(lock, [{ transform: 'none', opacity: 1 }, { transform: 'translate(30px,340px) rotate(35deg)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.5,0,.8,.4)' }); 
    A($o('.u2ring'), [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(3.4)', opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.2,.7,.3,1)' });
    A($o('.u2rays'), [{ opacity: 0, transform: 'rotate(0) scale(.6)' }, { opacity: 1, transform: 'rotate(40deg) scale(1)' }], { duration: 1600, easing: 'ease-out' });
    A(card, [{ transform: 'scale(1)' }, { transform: 'scale(1.28)', offset: .45 }, { transform: 'scale(1.12)' }], { duration: 650, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    o.querySelectorAll('.u2spark').forEach((sp, i) => { const an = i / 26 * Math.PI * 2 + Math.random() * .3, d = 120 + Math.random() * 120; A(sp, [{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 1, transform: `translate(${Math.cos(an) * d * .7}px,${Math.sin(an) * d * .7}px) scale(1.1)`, offset: .6 }, { opacity: 0, transform: `translate(${Math.cos(an) * d}px,${Math.sin(an) * d + 40}px) scale(.4)` }], { duration: 1000 + Math.random() * 400, easing: 'cubic-bezier(.15,.7,.3,1)' }); });
    try { confetti(120, .4); } catch (e) { }
    finish(); say('Hra ' + g.n + ' je odomknutá!');
  }, 2250);
  T(() => { const r = $o('.u2rays'); if (r) r.animate([{ transform: 'rotate(40deg)' }, { transform: 'rotate(400deg)' }], { duration: 24000, iterations: Infinity }); }, 3850);
}
ACT['unl-close'] = () => { $$('.unl2').forEach(e => e.remove()); JUSTUNL = null; };
ACT['unl-play'] = d => { $$('.unl2').forEach(e => e.remove()); JUSTUNL = null; startGame(d.g); };
