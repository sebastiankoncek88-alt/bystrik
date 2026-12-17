/* --- Záhradka vedomostí: každá zvládnutá téma je kvietok, ktorý treba občas poliať (zopakovať) --- */
const GARDEN_WAIT = [0, 3, 7, 14]; /* po koľkých dňoch kvietok vädne podľa štádia */
const GARDEN_COL = { mat: '#5B8DEF', sjl: '#F29BB0', prv: '#FCD86F', ang: '#B79CF2' };
const gStage = ts => !ts ? 0 : ts.mastered || ts.stars >= 3 ? 3 : ts.stars >= 2 ? 2 : ts.stars >= 1 ? 1 : 0;
function gardenLast(p, id) {
  const ts = p.topics[id]; if (ts && ts.last) return ts.last;
  const l = (p.log || []).find(x => x.id === id); return l ? l.t : (ts && ts.mastered) || 0;
}
function gardenPlants(p) {
  const now = Date.now(); const out = [];
  for (const id in p.topics || {}) {
    const t = TOPIC[id], ts = p.topics[id]; if (!t || !(t.g > 0) || !(ts.stars >= 1 || ts.mastered)) continue;
    const stage = gStage(ts);
    const last = gardenLast(p, id); const days = last ? Math.floor((now - last) / DAYMS) : 99;
    const rev = (p.review || []).filter(x => x.id === id && x.due <= dayStart(0)).length;
    const thirsty = days >= GARDEN_WAIT[stage] || rev > 0;
    out.push({ id, t, stage, days, rev, thirsty });
  }
  return out.sort((a, b) => (a.t.s > b.t.s ? 1 : a.t.s < b.t.s ? -1 : 0) || a.t.g - b.t.g || a.t.name.localeCompare(b.t.name, 'sk'));
}
const gardenThirsty = p => gardenPlants(p).filter(x => x.thirsty);
/* kresba kvietku: stage 1 klíček, 2 púčik, 3 kvet; thirsty = zvädnutý s kvapkou */
function plantSvg(stage, col, thirsty, pot) {
  const D = 'stroke="#2F4A24" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const lc = thirsty ? '#A9C46A' : '#4FA34A'; const droop = thirsty ? ' transform="rotate(16)"' : ''; let g = '';
  if (pot) g += '<path d="M-16 0 L16 0 L12 18 L-12 18Z" fill="#C9744A" stroke="#6B3E1E" stroke-width="2" stroke-linejoin="round"/><rect x="-18" y="-4" width="36" height="7" rx="3" fill="#B8653E" stroke="#6B3E1E" stroke-width="2"/>';
  if (stage === 1) g += `<g${droop}><path d="M0 -2 C0 -10 -2 -14 -6 -16 M0 -2 C0 -12 4 -16 8 -16" fill="none" ${D}/><ellipse cx="-7" cy="-17" rx="5" ry="3" fill="${lc}" ${D}/><ellipse cx="8" cy="-17" rx="5" ry="3" fill="${lc}" ${D}/></g>`;
  else if (stage === 2) g += `<g${droop}><path d="M0 -2 V-34" ${D}/><path d="M0 -14 C-12 -14 -16 -22 -14 -26 C-6 -26 0 -20 0 -14Z M0 -22 C12 -22 16 -30 14 -34 C6 -34 0 -28 0 -22Z" fill="${lc}" ${D}/><circle cx="0" cy="-38" r="5.5" fill="${thirsty ? '#D9C9A6' : col}" ${D}/></g>`;
  else { const pc = thirsty ? '#D9C9A6' : col; g += `<g${droop}><path d="M0 -2 V-46" ${D}/><path d="M0 -14 C-14 -14 -18 -24 -16 -28 C-6 -28 0 -22 0 -14Z M0 -24 C14 -24 18 -34 16 -38 C6 -38 0 -32 0 -24Z" fill="${lc}" ${D}/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-58" rx="5" ry="9" fill="${pc}" stroke="#3B2A33" stroke-width="1.6" transform="rotate(${a} 0 -50)"/>`).join('')}<circle cx="0" cy="-50" r="5.5" fill="#FCD86F" stroke="#3B2A33" stroke-width="1.6"/></g>`; }
  if (thirsty) g += '<path class="gdrop" d="M20 -34 C20 -34 14 -26 14 -22 a6 6 0 0 0 12 0 C26 -26 20 -34 20 -34Z" fill="#79BCEB" stroke="#23406E" stroke-width="1.8"/>';
  return g;
}
const plantIcon = (stage, col, thirsty, w = 52, h = 64) => `<svg width="${w}" height="${h}" viewBox="-26 -70 52 90" aria-hidden="true">${plantSvg(stage, col, thirsty, true)}</svg>`;
const gCloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 10 C-40 10 -40 -4 -28 -4 C-28 -18 -8 -20 -4 -10 C2 -22 24 -18 22 -4 C34 -4 34 10 24 10Z" fill="#fff" stroke="#B9DCEF" stroke-width="2"/></g>`;
function gardenScene(list) {
  const per = 5, beds = Math.max(2, Math.ceil(list.length / per)); const H = 150 + beds * 86;
  let s = `<svg class="gscene" viewBox="0 0 390 ${H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="390" height="${H}" fill="#CFEBF8"/>${gCloud(300, 64, .7)}${gCloud(70, 92, .5)}<path d="M0 132 C100 112 220 128 390 116 V${H} H0Z" fill="#A6D86E"/><path d="M0 160 C120 146 260 158 390 150 V${H} H0Z" fill="#8CC75A"/>`;
  s += `<g transform="translate(346 118) rotate(-14) scale(.8)"><path d="M-18 0 H14 L18 26 H-22Z" fill="#408AD3" stroke="#23406E" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 6 L34 -10 L38 -6 L18 14" fill="#408AD3" stroke="#23406E" stroke-width="2.4" stroke-linejoin="round"/><path d="M-18 4 C-30 4 -30 22 -20 22" fill="none" stroke="#23406E" stroke-width="3"/><circle class="gcan" cx="40" cy="0" r="2.5" fill="#79BCEB"/></g>`;
  for (let b = 0; b < beds; b++) { const y = 180 + b * 86; s += `<rect x="14" y="${y}" width="362" height="42" rx="14" fill="#8A5530" stroke="#4A2C18" stroke-width="2.4"/><path d="M34 ${y + 14} q10-6 20 0 M150 ${y + 20} q10-6 20 0 M260 ${y + 14} q10-6 20 0" stroke="#6B3E1E" stroke-width="2" fill="none" stroke-linecap="round"/>`; }
  s += '</svg>';
  const plants = list.map((x, i) => { const b = Math.floor(i / per), k = i % per; const L = (14 + 36 + k * 72.5) / 390 * 100; const T = 180 + b * 86 + 16; return `<button class="gplant press${x.thirsty ? ' dry' : ''}" data-a="garden-plant" data-id="${x.id}" style="left:${L}%;top:${T}px;animation-delay:${i * 50}ms" aria-label="${esc(x.t.name)}${x.thirsty ? ', treba poliať' : ''}"><svg viewBox="-26 -70 52 72" aria-hidden="true">${plantSvg(x.stage, GARDEN_COL[x.t.s] || '#F29BB0', x.thirsty, false)}</svg></button>`; }).join('');
  return `<div class="gwrap" style="height:${H}px">${s}${plants}</div>`;
}
VIEWS.garden = () => {
  const p = P(); const list = gardenPlants(p); const dry = list.filter(x => x.thirsty); const n = list.length;
  const row = x => `<div class="grow2"><span class="gpi">${plantIcon(x.stage, GARDEN_COL[x.t.s] || '#F29BB0', true)}</span><span class="gtx"><b>${esc(x.t.name)}</b><small>${x.rev ? `Bystrík si uložil ${x.rev} ${plural(x.rev, 'tvoju chybu', 'tvoje chyby', 'tvojich chýb')}` : x.days >= 99 ? 'Dávno si to neopakoval' + (p.av.gender === 'd' ? 'a' : '') : `Naposledy pred ${x.days} ${plural(x.days, 'dňom', 'dňami', 'dňami')}`}</small></span><button class="gwater press" data-a="garden-water" data-id="${x.id}">Poliať</button></div>`;
  const legend = [[1, 'nové'], [2, 'rastie'], [3, 'zapamätané']].map(([st, t]) => `<span>${plantIcon(st, '#F29BB0', false, 28, 34)}${t}</span>`).join('');
  return `<main class="view gview2 nopad"><section class="ghero">${gardenScene(list)}<div class="gtop"><button class="iconbtn press" data-a="nav" data-v="me" aria-label="Späť">${ICO_BACK}</button><div><h1>Záhradka vedomostí</h1><small>${n ? `${n} ${plural(n, 'téma', 'témy', 'tém')} si pamätáš` : 'Zatiaľ prázdna'}</small></div></div></section>
  <div class="gbody">${n ? `<p class="gexp">Každá téma, ktorú zvládneš, je kvietok. Keď ju dlho nezopakuješ, začne vädnúť. Poliať znamená 3 krátke otázky.</p><div class="gleg">${legend}</div>
  <div class="sec"><h2>${dry.length ? 'Dnes treba poliať' : 'Všetko je poliate'}</h2><span class="eyebrow">${dry.length || ''}</span></div>
  ${dry.length ? `<div class="glist">${dry.slice(0, 8).map(row).join('')}</div>${dry.length > 8 ? `<p class="muted b" style="text-align:center">a ďalšie (${dry.length - 8}) nájdeš priamo v záhradke</p>` : ''}` : `<div class="card gok">${bearSvg('cheer')}<p class="b">Kvietky sú svieže. Príď zajtra, možno bude niektorý smädný.</p></div>`}`
      : `<div class="card gok">${bearSvg('wave')}<p class="b">Prvý kvietok tu vyrastie, keď zvládneš nejakú tému aspoň na jednu hviezdu.</p><button class="btn primary block" data-a="nav" data-v="learn">Ísť sa učiť</button></div>`}</div></main>${nav('me')}`;
};
const ICO_BACK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
function startWater(id, back) { if (!TOPIC[id]) return; sfx('whoosh'); startQuiz([id], 'water', back || { v: 'garden', p: {} }, { total: 3 }); }
/* po poliatí: zapamätaj si čas a posuň uložené chyby tejto témy */
function waterDone(p, id) {
  const ts = topicStat(p, id); ts.last = Date.now();
  if (Q.correct === Q.total) (p.review || []).forEach(x => { if (x.id === id && x.due <= dayStart(0)) { x.lvl++; x.due = dayStart(REV_STEPS[Math.min(x.lvl, REV_STEPS.length - 1)]); } });
  p.review = (p.review || []).filter(x => x.lvl < REV_STEPS.length);
}
/* karta do Ja */
function gardenCard(p) {
  const list = gardenPlants(p); const dry = list.filter(x => x.thirsty).length; const show = list.slice(0, 6);
  const mini = show.length ? show.map(x => plantIcon(x.stage, GARDEN_COL[x.t.s] || '#F29BB0', x.thirsty, 30, 38)).join('') : plantIcon(1, '#F29BB0', false, 30, 38);
  return `<button class="card gcard press" data-a="nav" data-v="garden"><span class="gmini">${mini}</span><span class="gtx"><b>Záhradka vedomostí</b><small>${!list.length ? 'Prvý kvietok ti vyrastie za zvládnutú tému' : dry ? `${dry} ${plural(dry, 'kvietok treba', 'kvietky treba', 'kvietkov treba')} poliať` : `${list.length} ${plural(list.length, 'kvietok', 'kvietky', 'kvietkov')}, všetky svieže`}</small></span>${dry ? `<em>${dry}</em>` : ''}</button>`;
}
ACT['garden-water'] = d => startWater(d.id);
ACT['garden-plant'] = d => { const p = P(); const x = gardenPlants(p).find(y => y.id === d.id); if (!x) return; if (x.thirsty) return startWater(d.id); sfx('pop'); hint(`${x.t.name}: ${x.stage === 3 ? 'tento kvietok máš zapamätaný' : x.stage === 2 ? 'kvietok rastie, ešte jedna hviezda a rozkvitne' : 'malý klíček, zahraj si tému ešte raz'}.`); };
