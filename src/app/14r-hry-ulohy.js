/* --- Hry: každá má vlastný obrázkový typ úlohy, takmer bez čítania ---
   rocket = spočítaj hviezdy · race = doplň do desiatky · fish = aké je to číslo
   run = najväčšie / najmenšie · frog = pokračuj v rade */
const GQ_FOR = { rocket: 'count', race: 'ten', fish: 'place', run: 'cmp', frog: 'seq' };
function gqOpts(ans, cands) {
  const out = [ans]; for (const c of shuffle(cands)) { if (out.length >= 3) break; if (c >= 0 && !out.includes(c)) out.push(c); }
  let d = 1; while (out.length < 3) { if (!out.includes(ans + d)) out.push(ans + d); d++; }
  return shuffle(out).map(x => fmt(x));
}
const gqFmt = n => fmt(n);
const gqStars = (n, per, cls = '') => { let h = ''; for (let i = 0; i < n; i += per) h += `<span class="gqrow">${'<i>⭐</i>'.repeat(Math.min(per, n - i))}</span>`; return `<div class="gqgrid ${cls}">${h}</div>`; };
function gqCount(g) {
  if (g <= 1) { const n = R(3, (typeof schoolMonth === 'function' && schoolMonth() < 3) ? 8 : 12); return { text: 'Koľko je hviezd?', html: `<b class="gqh">Koľko ⭐?</b>${gqStars(n, 5)}`, answer: gqFmt(n), opts: gqOpts(n, [n - 1, n + 1, n - 2, n + 2]) }; }
  const [r, c] = g === 2 ? [R(2, 4), pick([2, 5, 10])] : g === 3 ? [R(2, 5), R(2, 6)] : [R(3, 6), R(4, 8)];
  const n = r * c; return { text: `${r} riadky po ${c} hviezd`, html: `<b class="gqh">Koľko ⭐?</b>${gqStars(n, c, c > 6 ? 'sm' : '')}`, answer: gqFmt(n), opts: gqOpts(n, [n - c, n + c, n - 1, n + 1, n + r]) };
}
function gqTen(g) {
  if (g <= 2) { const tot = g <= 1 ? 10 : 20; const k = R(g <= 1 ? 2 : 6, tot - 1); const cells = Array.from({ length: tot }, (_, i) => `<i class="${i < k ? 'on' : ''}"></i>`); const fr = []; for (let i = 0; i < tot; i += 10) fr.push(`<span class="gqten">${cells.slice(i, i + 10).join('')}</span>`);
    return { text: `Koľko chýba do ${tot}?`, html: `<b class="gqh">Koľko chýba do ${tot}?</b><div class="gqtens">${fr.join('')}</div>`, answer: gqFmt(tot - k), opts: gqOpts(tot - k, [tot - k - 1, tot - k + 1, k]) }; }
  const unit = g === 3 ? 10 : 100, tot = unit * 10, k = R(1, 9); const ans = (10 - k) * unit;
  return { text: `Koľko chýba do ${fmt(tot)}?`, html: `<b class="gqh">Koľko chýba do ${fmt(tot)}?</b><div class="gqbars">${Array.from({ length: 10 }, (_, i) => `<i class="${i < k ? 'on' : ''}"><small>${unit}</small></i>`).join('')}</div>`, answer: gqFmt(ans), opts: gqOpts(ans, [ans - unit, ans + unit, k * unit]) };
}
function gqPlace(g) {
  if (g <= 1) { const a = R(1, 5), b = R(1, 5); const e = pick(['🍎', '🍓', '🐟', '🌼', '🍪']); return { text: `${a} a ${b}`, html: `<b class="gqh">Koľko je spolu?</b><div class="gqsum"><span>${e.repeat(a)}</span><em>+</em><span>${e.repeat(b)}</span></div>`, answer: gqFmt(a + b), opts: gqOpts(a + b, [a + b - 1, a + b + 1, a, b]) }; }
  const parts = g === 2 ? [[10, R(1, 9)], [1, R(0, 9)]] : g === 3 ? [[100, R(1, 9)], [10, R(0, 9)], [1, R(0, 9)]] : [[1000, R(1, 9)], [100, R(0, 9)], [10, R(0, 9)], [1, R(0, 5)]];
  const n = parts.reduce((s, [v, k]) => s + v * k, 0); const tok = parts.flatMap(([v, k]) => Array.from({ length: k }, () => `<i class="gqc v${v}">${fmt(v)}</i>`)).join('');
  const sw = String(n).split('').reverse().join(''); const alt = +sw !== n && sw[0] !== '0' ? +sw : n + parts[parts.length - 2][0];
  return { text: `Aké je to číslo?`, html: `<b class="gqh">Aké je to číslo?</b><div class="gqcoins">${tok}</div>`, answer: gqFmt(n), opts: gqOpts(n, [alt, n + parts[0][0], n - parts[1][0] > 0 ? n - parts[1][0] : n + 1]) };
}
function gqCmp(g) {
  const max = g <= 1 ? 20 : g === 2 ? 100 : g === 3 ? 1000 : 10000; const big = Math.random() < .5;
  let a = R(Math.ceil(max / 10), max - 1); const s = String(a); const v = new Set([a]);
  const sw = +s.split('').reverse().join(''); if (sw && sw < max && String(sw).length === s.length) v.add(sw);
  while (v.size < 3) { const d = pick([1, 2, 10, max >= 1000 ? 100 : 5]); const x = a + (Math.random() < .5 ? d : -d); if (x > 0 && x < max) v.add(x); }
  const arr = [...v].slice(0, 3); const ans = big ? Math.max(...arr) : Math.min(...arr);
  return { text: big ? 'Najväčšie číslo' : 'Najmenšie číslo', html: `<b class="gqh gqbig ${big ? 'up' : 'dn'}">${big ? '⬆️ Najväčšie' : '⬇️ Najmenšie'}</b>`, answer: gqFmt(ans), opts: shuffle(arr).map(x => gqFmt(x)) };
}
function gqSeq(g) {
  const steps = g <= 1 ? [1, 2, -1] : g === 2 ? [2, 5, 10, -10] : g === 3 ? [3, 4, 5, 10, 100] : [25, 50, 100, 250, 1000];
  const st = pick(steps); const max = g <= 1 ? 20 : g === 2 ? 100 : g === 3 ? 1000 : 10000;
  let a = st > 0 ? R(0, Math.max(0, Math.floor(max / 2))) : R(Math.abs(st) * 4, max); if (st > 2 && st < 100) a = st * R(0, 5); if (st >= 100) a = st * R(0, 4);
  const seq = [0, 1, 2, 3].map(i => a + st * i); const ans = a + st * 4;
  if (ans < 0 || ans > max) return gqSeq(g);
  return { text: seq.join(', ') + ', ?', html: `<div class="gqseq">${seq.map(x => `<i>${fmt(x)}</i>`).join('')}<i class="q">?</i></div>`, answer: gqFmt(ans), opts: gqOpts(ans, [ans + st, ans - 1, ans + 1, a + st * 3 + 1]) };
}
function gameQ(k, g) {
  const kind = GQ_FOR[k]; g = Math.max(1, Math.min(4, g || 1));
  try { const q = kind === 'count' ? gqCount(g) : kind === 'ten' ? gqTen(g) : kind === 'place' ? gqPlace(g) : kind === 'cmp' ? gqCmp(g) : kind === 'seq' ? gqSeq(g) : null; if (q && q.opts.includes(q.answer)) return q; } catch (e) { }
  return frogQ(g);
}
const qShow = q => q && q.html ? q.html : esc((q && q.text) || '');
