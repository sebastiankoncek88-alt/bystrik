/* --- Bystríkove dobrodružstvá: všetky aktivity na jednom mieste (Učenie → Hry, pod lunaparkom) --- */
function advHubItems(p) {
  const T = f => { try { return f(); } catch (e) { return 0; } };
  const sun = new Date().getDay() === 0;
  return [
    { a: 'nav', v: 'story', e: '📖', n: 'Rozprávka', s: 'Kapitola na každý deň', c: '#E9E2FF', b: T(() => stCanNew(p) ? 1 : 0) },
    { a: 'nav', v: 'post', e: '✉️', n: 'Pošta', s: 'List od zvieratka', c: '#FFE6D6', b: T(() => postNew(p)) },
    { a: 'detect', e: '🔍', n: 'Detektív', s: 'Nájdi stratený med', c: '#E3F1FF', b: 0 },
    { a: 'magic', e: '🪄', n: 'Kúzla', s: 'Kresli čísla a písmená', c: '#FDE3E7', b: 0 },
    { a: 'balance', e: '⚖️', n: 'Most', s: 'Vyrovnaj dosku', c: '#E1F5E6', b: 0 },
    { a: 'cook', from: 'games', e: '🥞', n: 'Kuchyňa', s: 'Var s Bystríkom', c: '#FFF1C9', b: 0 },
    { a: 'orch', e: '🎶', n: 'Orchester', s: sun ? 'Dnes nedeľný koncert!' : 'Zlož pesničku', c: '#FFE3F0', b: T(() => sun && orOf(p).cw !== weekId() ? 1 : 0) },
    { a: 'nav', v: 'train', e: '🚂', n: 'Vláčik', s: 'Stavaj trať', c: '#E6F4DA', b: T(() => trStock(p).rails ? 1 : 0) },
    { a: 'nav', v: 'garden', e: '🌱', n: 'Záhradka', s: 'Polej kvietky', c: '#DDF3E4', b: T(() => gardenPlants(p).filter(x => x.thirsty).length) },
    { a: 'nav', v: 'sky', e: '🔭', n: 'Hvezdáreň', s: 'Spájaj súhvezdia', c: '#E1E4FF', b: T(() => skyData(p).wait.length) },
    { a: 'nav', v: 'book', e: '📒', n: 'Kniha objavov', s: 'Čo už viem', c: '#FBEBD9', b: T(() => bookWait(p).length) }
  ];
}
function advHub(p) {
  const it = advHubItems(p);
  return `<section class="ahub"><header class="ahubh"><b>Bystríkove dobrodružstvá</b><small>Učenie inak – vyber si, čo ťa baví</small></header><div class="ahgrid">${it.map(x => `<button class="ahtile press" data-a="${x.a}"${x.v ? ` data-v="${x.v}"` : ''}${x.from ? ` data-from="${x.from}"` : ''} style="--c:${x.c}"><span class="ahe">${x.e}</span><b>${x.n}</b><small>${x.s}</small>${x.b ? `<em>${x.b > 9 ? '9+' : x.b}</em>` : ''}</button>`).join('')}</div></section>`;
}
function advHubCard(p) {
  const n = advHubItems(p).reduce((s, x) => s + (x.b ? 1 : 0), 0);
  return `<button class="card gcard ahme press" data-a="nav" data-v="games"><span class="gmini ahmini">🧭</span><span class="gtx"><b>Bystríkove dobrodružstvá</b><small>${n ? `${n} ${plural(n, 'vec na teba čaká', 'veci na teba čakajú', 'vecí na teba čaká')}` : 'Rozprávka, pošta, kuchyňa, vláčik…'}</small></span>${n ? `<em>${n}</em>` : ''}</button>`;
}
