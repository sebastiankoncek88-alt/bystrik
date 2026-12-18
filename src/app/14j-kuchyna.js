/* --- Bystríkova kuchyňa: varenie podľa receptu – počítanie, váženie, zlomky, poradie krokov --- */
const CK_REC = [
  { k: 'pal', e: '🥞', n: 'Palacinky', ing: [['🥚', 'vajíčko', 'vajíčka', 'vajíčok', 'Vajíčka'], ['🥛', 'lyžica mlieka', 'lyžice mlieka', 'lyžíc mlieka', 'Mlieko']], w: 'múky', steps: [['🥚', 'Rozbiť vajíčka do misy'], ['🥛', 'Priliať mlieko a múku'], ['🥄', 'Vymiešať cesto'], ['🍳', 'Upiecť na panvici']], fin: 'pan', cut: '🍎' },
  { k: 'kol', e: '🍰', n: 'Čerešňový koláč', ing: [['🍒', 'čerešňa', 'čerešne', 'čerešní', 'Čerešne'], ['🥚', 'vajíčko', 'vajíčka', 'vajíčok', 'Vajíčka']], w: 'múky', steps: [['🌾', 'Odvážiť múku'], ['🥚', 'Pridať vajíčka'], ['🍒', 'Posypať čerešňami'], ['🔥', 'Upiecť v rúre']], fin: 'oven', cut: '🍰' },
  { k: 'pizza', e: '🍕', n: 'Pizza', ing: [['🍅', 'paradajka', 'paradajky', 'paradajok', 'Paradajky'], ['🧀', 'kúsok syra', 'kúsky syra', 'kúskov syra', 'Syr']], w: 'múky', steps: [['🌾', 'Zamiesiť cesto'], ['🍅', 'Natrieť paradajky'], ['🧀', 'Posypať syrom'], ['🔥', 'Upiecť v rúre']], fin: 'oven', cut: '🍕' },
  { k: 'sal', e: '🥗', n: 'Ovocný šalát', ing: [['🍓', 'jahoda', 'jahody', 'jahôd', 'Jahody'], ['🍌', 'banán', 'banány', 'banánov', 'Banány']], w: 'hrozna', steps: [['🍓', 'Umyť ovocie'], ['🍌', 'Ošúpať banán'], ['🔪', 'Nakrájať na kúsky'], ['🥄', 'Premiešať v miske']], fin: 'mix', cut: '🍎' }
];
let CK = null;
const ckR = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const ckIt = (ing, n) => `${n} ${plural(n, ing[1], ing[2], ing[3])}`;
function ckPlan(g, rc) {
  const st = []; const [i1, i2] = rc.ing;
  if (g <= 1) { st.push({ t: 'tap', ing: i1, n: ckR(2, 5) }); st.push({ t: 'tap', ing: i2, n: ckR(2, 5) }); }
  else if (g === 2) { const n = ckR(5, 9), h = ckR(1, n - 2); st.push({ t: 'tap', ing: i1, n: n - h, have: h, need: n }); const w = [10, 20, 50]; st.push({ t: 'scale', w, target: ckR(3, 9) * 10 }); }
  else { const per = ckR(2, g >= 4 ? 6 : 4), fr = ckR(2, g >= 4 ? 8 : 5); const ans = per * fr; st.push({ t: 'opt', ing: i2, q: `Na 1 porciu treba ${ckIt(i2, per)}. Varíme pre ${fr} ${plural(fr, 'kamaráta', 'kamarátov', 'kamarátov')}. Koľko ich treba spolu?`, a: ans, opts: shuffle([...new Set([ans, ans + per, ans - per > 0 ? ans - per : ans + 2 * per, ans + 1])]).slice(0, 4) });
    st.push({ t: 'scale', w: g >= 4 ? [50, 100, 200, 500] : [50, 100, 200], target: g >= 4 ? ckR(5, 19) * 50 : ckR(2, 9) * 50 }); st.push({ t: 'cut', n: g >= 4 ? [3, 4, 8][ckR(0, 2)] : [2, 4][ckR(0, 1)] }); }
  st.push({ t: 'order', steps: rc.steps.slice(0, g <= 1 ? 3 : 4) }); st.push({ t: 'fin', f: rc.fin });
  return st;
}
function startCook() { const p = P(); const rc = CK_REC[Math.floor(Math.random() * CK_REC.length)]; CK = { rc, st: ckPlan(p.grade || 1, rc), i: 0, miss: 0, bowl: [], tap: 0, sc: [], ord: [], fin: 0 }; ckPrep(); sfx('whoosh'); go('cook', {}, 'u'); setTimeout(ckSay, 600); }
const ckCur = () => CK && CK.st[CK.i];
function ckText(s) {
  const rc = CK.rc;
  if (s.t === 'tap') return s.have ? `V mise už ${s.have < 5 && s.have > 1 ? 'sú' : 'je'} ${ckIt(s.ing, s.have)}. Potrebujeme ${s.need}. Pridaj toľko, koľko chýba.` : `Daj do misy ${ckIt(s.ing, s.n)}. Ťukaj na ingredienciu.`;
  if (s.t === 'opt') return s.q;
  if (s.t === 'scale') return `Naváž presne ${s.target} gramov ${rc.w}. Pridávaj závažia na váhu.`;
  if (s.t === 'cut') return `Rozdeľ ${rc.cut === '🍎' ? 'jablko' : rc.cut === '🍰' ? 'koláč' : 'pizzu'} na ${s.n} rovnaké časti. Ktorý obrázok je správny?`;
  if (s.t === 'order') return 'Zoraď kroky receptu. Ťukaj od prvého po posledný.';
  return s.f === 'pan' ? 'Ťukni na panvicu, keď je palacinka zlatistá!' : s.f === 'oven' ? 'Ťukni na rúru, keď je to krásne upečené!' : 'Ťukaj na misku a premiešaj šalát!';
}
function ckSay() { const s = ckCur(); if (s) say(ckText(s)); }
const ckPie = (n, ok, k) => { let s = `<svg viewBox="-30 -30 60 60" width="84" height="84" aria-hidden="true"><circle r="26" fill="${CK.rc.k === 'pizza' ? '#F4C26B' : CK.rc.k === 'kol' ? '#F2D0A4' : '#E8562A'}" stroke="#3B2A33" stroke-width="2"/>`; if (ok) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; s += `<line x1="0" y1="0" x2="${(Math.cos(a) * 26).toFixed(1)}" y2="${(Math.sin(a) * 26).toFixed(1)}" stroke="#3B2A33" stroke-width="2"/>`; } } else { const cuts = k ? [-90, 30, 100, 200].slice(0, n) : [-90, -20, 80].slice(0, Math.max(2, n - 1)); cuts.forEach(d => { const a = d * Math.PI / 180; s += `<line x1="${(Math.cos(a) * 6).toFixed(1)}" y1="${(Math.sin(a) * 6).toFixed(1)}" x2="${(Math.cos(a) * 26).toFixed(1)}" y2="${(Math.sin(a) * 26).toFixed(1)}" stroke="#3B2A33" stroke-width="2"/>`; }); } return s + '</svg>'; };
function ckBody(s) {
  const rc = CK.rc;
  if (s.t === 'tap') return `<div class="ckbench"><button class="ckjar press" data-a="ck-add"><span>${s.ing[0]}</span><small>${esc(s.ing[4])}</small></button><div class="ckbowl" id="ckbowl"><span class="ckpile">${CK.bowl.join('')}</span>${ckBowlSvg()}</div></div><div class="ckrow"><button class="btn" data-a="ck-undo" ${CK.tap ? '' : 'disabled'}>Vybrať</button><button class="btn primary" data-a="ck-check">Hotovo</button></div>`;
  if (s.t === 'opt') return `<div class="ckbench one"><div class="ckbowl">${ckBowlSvg()}</div></div><div class="ckopts">${s.opts.map(o => `<button class="ckopt press" data-a="ck-opt" data-v="${o}">${o}</button>`).join('')}</div>`;
  if (s.t === 'scale') { const sum = CK.sc.reduce((a, b) => a + b, 0); const max = s.target * 1.6; const ang = Math.min(1, sum / max) * 150 - 75;
    return `<div class="ckscale"><svg viewBox="0 0 200 150" aria-hidden="true"><rect x="40" y="96" width="120" height="44" rx="12" fill="#C9D3E0" stroke="#3B2A33" stroke-width="3"/><circle cx="100" cy="118" r="18" fill="#fff" stroke="#3B2A33" stroke-width="2.4"/><line id="ckneedle" x1="100" y1="118" x2="100" y2="104" stroke="#E8562A" stroke-width="3" stroke-linecap="round" style="transform:rotate(${ang}deg);transform-origin:100px 118px"/><rect x="30" y="80" width="140" height="14" rx="7" fill="#8A97AB" stroke="#3B2A33" stroke-width="3"/></svg><div class="ckpan">${CK.sc.map((w, i) => `<button class="ckw on press" data-a="ck-wrm" data-i="${i}" style="--h:${14 + Math.log2(w / 10 + 1) * 5}px">${w} g</button>`).join('')}</div><b class="cksum${sum === s.target ? ' ok' : sum > s.target ? ' over' : ''}">${sum} g z ${s.target} g</b></div><div class="ckws">${s.w.map(w => `<button class="ckw press" data-a="ck-wadd" data-w="${w}" style="--h:${14 + Math.log2(w / 10 + 1) * 5}px">${w} g</button>`).join('')}</div><div class="ckrow one"><button class="btn primary" data-a="ck-wok" ${sum ? '' : 'disabled'}>Hotovo</button></div>`; }
  if (s.t === 'cut') { if (!s.opts) s.opts = shuffle([0, 1, 2]); return `<div class="ckcuts">${s.opts.map(v => `<button class="ckcut press" data-a="ck-cut" data-v="${v}">${ckPie(s.n, v === 0, v === 2)}</button>`).join('')}</div>`; }
  if (s.t === 'order') { if (!s.sh) s.sh = shuffle(s.steps.map((_, i) => i)); return `<div class="ckord">${s.sh.map(i => { const k = CK.ord.indexOf(i); return `<button class="ckstep press${k >= 0 ? ' on' : ''}" data-a="ck-ord" data-i="${i}"><em>${k >= 0 ? k + 1 : ''}</em><span>${s.steps[i][0]}</span>${esc(s.steps[i][1])}</button>`; }).join('')}</div>`; }
  const f = s.f; return `<div class="ckfin ${f}${CK.fin ? ' done' : ''}">${f === 'mix' ? `<button class="ckmix press" data-a="ck-fin" aria-label="Premiešať">${ckBowlSvg()}<span class="ckpile">${'🍓🍌🍇🍎'.repeat(1)}</span></button><div class="ckprog"><i style="width:${Math.min(100, CK.fin * 20)}%"></i></div>`
    : f === 'pan' ? `<button class="ckpanb press" data-a="ck-fin" aria-label="Panvica"><svg viewBox="0 0 220 120" aria-hidden="true"><rect x="150" y="54" width="68" height="14" rx="7" fill="#3B2A33"/><ellipse cx="86" cy="62" rx="80" ry="40" fill="#4A4458" stroke="#3B2A33" stroke-width="3"/><ellipse cx="86" cy="58" rx="66" ry="30" fill="#2A2533"/><ellipse class="ckcake" cx="86" cy="58" rx="54" ry="24" ${CK.fin ? `style="fill:${['', '#F2C873', '#E0A33E', '#7A4520'][CK.fin]};animation:none"` : ''}/></svg></button>`
      : `<button class="ckovenb press" data-a="ck-fin" aria-label="Rúra"><svg viewBox="0 0 200 160" aria-hidden="true"><rect x="10" y="10" width="180" height="140" rx="16" fill="#E9EEF5" stroke="#3B2A33" stroke-width="3"/><rect x="28" y="44" width="144" height="92" rx="10" fill="#3B2A33"/><rect class="ckglow" x="34" y="50" width="132" height="80" rx="8"/><circle cx="40" cy="27" r="7" fill="#8A97AB"/><circle cx="64" cy="27" r="7" fill="#8A97AB"/><ellipse class="ckcake" cx="100" cy="104" rx="48" ry="14" ${CK.fin ? `style="fill:${['', '#F2C873', '#E0A33E', '#7A4520'][CK.fin]};animation:none"` : ''}/></svg></button>`}${CK.fin && f !== 'mix' ? `<div class="ckserve">${rc.e}</div>` : ''}</div>`;
}
function ckBowlSvg() { return '<svg class="ckbowlsvg" viewBox="0 0 160 80" aria-hidden="true"><path d="M8 20 H152 C150 56 120 76 80 76 C40 76 10 56 8 20Z" fill="#F4F1FA" stroke="#3B2A33" stroke-width="3" stroke-linejoin="round"/><path d="M8 20 H152" stroke="#3B2A33" stroke-width="3"/><path d="M24 34 C36 56 60 66 84 66" stroke="#D9D2EA" stroke-width="5" fill="none" stroke-linecap="round"/></svg>'; }
VIEWS.cook = () => {
  const s = ckCur(); const rc = CK.rc; const steps = CK.st.map((x, i) => `<i class="${i < CK.i ? 'ok' : i === CK.i ? 'cur' : ''}"></i>`).join('');
  return `<main class="view nonav ckview"><div class="qtop"><button class="iconbtn press" data-a="quit-cook" aria-label="Ukončiť">✕</button><div class="ckhead"><b>${rc.e} ${esc(rc.n)}</b><span class="ckdots">${steps}</span></div></div>
  <section class="ckask"><span class="ckbear">${bearSvg(CK.fin ? 'cheer' : 'think')}</span><div><small>Krok ${CK.i + 1} z ${CK.st.length}</small><b>${esc(CK.fin && s.t === 'fin' ? (s.f === 'mix' && CK.fin < 5 ? ckText(s) : 'Mňam! Bystrík ochutnáva…') : ckText(s))}</b></div><button class="dtsay press" data-a="ck-say" aria-label="Prečítať nahlas">🔊</button></section>
  <section class="ckstage">${ckBody(s)}</section>${CK.fin && s.t === 'fin' && (s.f !== 'mix' || CK.fin >= 5) ? '<button class="btn primary block" data-a="ck-end">Podávať Bystríkovi</button>' : ''}</main>`;
};
AFTER.cook = () => { const s = ckCur(); if (s && s.t === 'fin' && s.f !== 'mix' && !CK.fin) { CK.t0 = Date.now(); } };
function ckPrep() { const s = ckCur(); if (s && s.t === 'tap' && s.have) CK.bowl = Array(s.have).fill(s.ing[0]); }
function ckNext(ok = true) { if (ok) { sfx('ok'); buzz(15); } CK.i++; CK.bowl = CK.bowl.slice(-8); CK.tap = 0; CK.sc = []; CK.ord = []; ckPrep(); render(null); setTimeout(ckSay, 350); }
function ckBad(msg, el) { CK.miss++; sfx('no'); buzz([20, 30, 20]); if (el) { el.classList.remove('ckbad'); void el.offsetWidth; el.classList.add('ckbad'); } hint(msg); }
ACT['cook'] = d => { CK_BACK = d && d.from === 'games' ? 'games' : 'kutik'; startCook(); };
ACT['ck-say'] = () => ckSay();
let CK_BACK = 'kutik';
ACT['quit-cook'] = () => { CK = null; go(CK_BACK, {}, 'b'); };
ACT['ck-add'] = (d, el) => { const s = ckCur(); if (CK.tap >= 15) return; CK.tap++; CK.bowl.push(s.ing[0]); sfx('pop'); const pile = $('.ckpile'); if (pile) { pile.innerHTML = CK.bowl.join(''); pile.classList.remove('drop'); void pile.offsetWidth; pile.classList.add('drop'); } const u = $('[data-a="ck-undo"]'); if (u) u.disabled = false; };
ACT['ck-undo'] = () => { if (!CK.tap) return; CK.tap--; CK.bowl.pop(); sfx('tap'); render(null); };
ACT['ck-check'] = (d, el) => { const s = ckCur(); if (CK.tap === s.n) { hint(`Áno, ${ckIt(s.ing, CK.tap)}!`); return ckNext(); } ckBad(CK.tap < s.n ? `Máš ${CK.tap}. Treba ešte trochu viac.` : `Máš ${CK.tap}. To je priveľa, jedno vyber.`, el); };
ACT['ck-opt'] = (d, el) => { const s = ckCur(); if (+d.v === s.a) { for (let k = 0; k < Math.min(6, s.a); k++) CK.bowl.push(s.ing[0]); hint(`Správne, ${s.a}!`); return ckNext(); } ckBad('Skús to ešte raz. Pomôže násobenie.', el); };
ACT['ck-wadd'] = d => { CK.sc.push(+d.w); sfx('pop'); render(null); };
ACT['ck-wrm'] = d => { CK.sc.splice(+d.i, 1); sfx('tap'); render(null); };
ACT['ck-wok'] = (d, el) => { const s = ckCur(); const sum = CK.sc.reduce((a, b) => a + b, 0); if (sum === s.target) { hint(`Presne ${s.target} gramov!`); return ckNext(); } ckBad(sum < s.target ? `Je to ${sum} g. Ešte chýba ${s.target - sum} g.` : `Je to ${sum} g. To je o ${sum - s.target} g viac.`, el); };
ACT['ck-cut'] = (d, el) => { const s = ckCur(); if (+d.v === 0) { hint(`Áno, ${s.n} rovnaké časti!`); return ckNext(); } ckBad('Pozri sa, či sú všetky časti rovnako veľké.', el); };
ACT['ck-ord'] = (d, el) => { const s = ckCur(); const i = +d.i; if (CK.ord.includes(i)) return; if (i === CK.ord.length) { CK.ord.push(i); sfx('tap'); say(s.steps[i][1]); if (CK.ord.length === s.steps.length) { hint('Recept je v správnom poradí!'); return setTimeout(() => ckNext(), 500); } return render(null); } ckBad('Tento krok príde neskôr. Čo sa robí skôr?', el); };
ACT['ck-fin'] = (d, el) => {
  const s = ckCur(); if (s.f === 'mix') { if (CK.fin >= 5) return; CK.fin++; sfx('bub'); el.classList.remove('stir'); void el.offsetWidth; el.classList.add('stir'); const pr = $('.ckprog i'); if (pr) pr.style.width = CK.fin * 20 + '%'; if (CK.fin >= 5) { sfx('level'); try { confetti(80, .4); } catch (e) { } setTimeout(() => render(null), 400); } return; }
  if (CK.fin) return; const t = (Date.now() - (CK.t0 || Date.now())) / 1000; CK.fin = t < 2.2 ? 1 : t < 5 ? 2 : 3;
  hint(CK.fin === 2 ? 'Dokonale upečené!' : CK.fin === 1 ? 'Trošku bledé, ale chutné.' : 'Trošku pripálené, ale Bystrík to zje!'); sfx(CK.fin === 2 ? 'level' : 'ok'); if (CK.fin === 2) try { confetti(100, .4); } catch (e) { }
  render(null);
};
ACT['ck-end'] = () => { const p = P(); const b = bearInit(p); b.fed = Date.now(); b.care = Date.now(); b.asleep = false; try { bearLoveUp(p, 1); } catch (e) { } const before = p.xp; const xp = Math.max(20, 45 - CK.miss * 4) + (CK.fin === 2 ? 5 : 0); gain(p, xp); logAct('cook', null, CK.st.length, CK.st.length + CK.miss); touchStreak(p); checkBadges(p); save(); sfx('yum'); const rc = CK.rc, mi = CK.miss; CK = null; go('result', { kind: 'cook', dish: rc.e + ' ' + rc.n, correct: null, total: null, miss: mi, xp, bonus: 0, before, after: p.xp, back: { v: 'kutik', p: {} } }, 'u'); };
