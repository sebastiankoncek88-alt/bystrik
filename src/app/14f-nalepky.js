/* --- Nová nálepka: nový úspech sa ukáže ako veľká nálepka cez celú obrazovku --- */
const STK_TIER = ['Bronzová', 'Strieborná', 'Zlatá']; const STKQ = []; let STKNEW = null;
const achToast = achPop;
achPop = function (a, k, custom) { if (custom) return achToast(a, k, custom); STKQ.push([a, k]); stkNext(0); };
function stkSticker(a, k, cls = '') { return `<span class="stk t${k + 1} ${cls}" aria-hidden="true"><span class="stkin"><span class="stki">${a.i}</span></span><span class="stkrib">${STK_TIER[k]}</span></span>`; }
function stkNext(n) {
  if (!STKQ.length || $('.stkfs')) return;
  if ($('.over') || (typeof PENDING !== 'undefined' && PENDING.length) || ['quiz', 'game', 'pin', 'parent'].includes(UI.view) || (typeof PARENT_OK !== 'undefined' && PARENT_OK)) { if (n < 80) setTimeout(() => stkNext(n + 1), 900); else STKQ.length = 0; return; }
  const [a, k] = STKQ.shift(); const p = P(); const left = Math.max(1, ACH.reduce((s, x) => s + achTier(p, x), 0) - STKQ.length);
  const w = document.createElement('div'); w.className = 'over stkfs'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Nová nálepka');
  const tw = [[14, 22, 20, '#FCD86F', 0], [80, 26, 16, '#fff', .5], [22, 58, 14, '#fff', .9], [78, 56, 22, '#FCD86F', .3], [50, 16, 12, '#F29BB0', 1.1]].map(([x, y, s, c, d]) => `<svg class="stktw" style="left:${x}%;top:${y}%;animation-delay:${d}s" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" fill="${c}"/></svg>`).join('');
  w.innerHTML = `${tw}<div class="stkbox"><span class="stktag">Nová nálepka!</span><div class="stkdrop">${stkSticker(a, k)}</div><h2>${esc(a.n)}</h2><p>${esc(a.d)}: ${a.t[k]}<br>Je to tvoja ${left}. nálepka z ${ACH.length * 3}.</p><span class="stkcoin">+${ACH_COINS[k]} ${COIN}</span></div><div class="stkbtns"><button class="btn primary block" data-a="stk-stick" data-id="${a.id}">Nalepiť do albumu</button><button class="btn ghost block stklater" data-a="stk-later">Neskôr</button></div>`;
  document.body.appendChild(w); sfx('level'); buzz([20, 40, 20]); try { setTimeout(() => sfx('pop'), 650); } catch (e) { }
  try { say(`Nová nálepka: ${a.n}!`); } catch (e) { }
}
function stkClose(then) { const w = $('.stkfs'); if (!w) return then && then(); w.classList.add('out'); setTimeout(() => { w.remove(); if (then) then(); setTimeout(() => stkNext(0), 400); }, 260); }
ACT['stk-later'] = () => { sfx('tap'); stkClose(); };
ACT['stk-stick'] = d => {
  const s = $('.stkfs .stk'); STKNEW = d.id; sfx('whoosh');
  if (s && !document.documentElement.classList.contains('lite')) s.classList.add('stkgo');
  setTimeout(() => stkClose(() => { if (STKQ.length) return; RTAB = 'badges'; go('rewards', {}, 'f'); setTimeout(() => { const b = $('.bd.stknew'); if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 350); setTimeout(() => { STKNEW = null; }, 4000); }), 520);
};
