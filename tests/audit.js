const { chromium, devices } = require('playwright');
/* Bystrík – kontrola všetkých hlavných obrazoviek: node tests/audit.js [se] [--shots priečinok]
   1. a 3. ročník × deň/noc, iPhone 13 (alebo SE): vodorovné posúvanie, prvky mimo obrazovky, undefined/NaN v texte,
   nenačítané obrázky, malé tlačidlá, orezaný text, chyby JS. Končí kódom 1 pri vážnej chybe (CLIP/SMALL sú len upozornenia). */
const path = require('path'); const si = process.argv.indexOf('--shots'); const OUT = si > 0 ? path.resolve(process.argv[si + 1]) + '/' : null; if (OUT) require('fs').mkdirSync(OUT, { recursive: true });
const dev = process.argv[2] === 'se' ? devices['iPhone SE'] : devices['iPhone 13'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  await page.route(/supabase|googleapis|gstatic/, r => r.abort()); const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load|net::/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '../web/index.html')); await page.waitForTimeout(800);
  const probs = [];
  const check = async (label) => {
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const W = innerWidth, out = [];
      if (document.scrollingElement.scrollWidth > W + 1) out.push('HSCROLL ' + document.scrollingElement.scrollWidth);
      const txt = document.body.innerText; const m = txt.match(/.{0,25}(undefined|NaN|\[object|null\b).{0,25}/); if (m) out.push('TEXT: ' + m[0].replace(/\n/g, ' '));
      const scrollAnc = el => { for (let e = el.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll|hidden)/.test(s.overflowX) && e !== document.body && e !== document.documentElement) return true; } return false; };
      document.querySelectorAll('#app *').forEach(el => {
        const st = getComputedStyle(el); if (st.display === 'none' || st.visibility === 'hidden' || st.position === 'fixed' && el.closest('.over')) return; const q = el.getBoundingClientRect(); if (!q.width || !q.height) return;
        if ((q.right > W + 2 || q.left < -2) && !scrollAnc(el) && !el.closest('svg') && st.position !== 'absolute' && !el.closest('[class*="bg"]')) out.push('OUT ' + (el.className && el.className.baseVal === undefined ? el.tagName + '.' + String(el.className).split(' ').slice(0, 2).join('.') : el.tagName) + ' ' + Math.round(q.left) + '..' + Math.round(q.right));
        if (el.children.length === 0 && el.textContent.trim() && el.scrollWidth > el.clientWidth + 2 && /(hidden|clip)/.test(st.overflowX) && st.textOverflow !== 'ellipsis') out.push('CLIP ' + el.tagName + '.' + String(el.className).split(' ')[0] + ' "' + el.textContent.trim().slice(0, 30) + '"');
        if ((el.tagName === 'BUTTON' || el.dataset.a) && q.width < 30 && q.height < 30 && !el.closest('svg')) out.push('SMALL ' + el.tagName + '[' + (el.dataset.a || '') + '] ' + Math.round(q.width) + 'x' + Math.round(q.height));
      });
      document.querySelectorAll('img').forEach(i => { if (i.complete && !i.naturalWidth) out.push('IMG ' + (i.alt || i.src.slice(-30))); });
      return [...new Set(out)].slice(0, 25);
    });
    if (r.length) probs.push(label + ':\n  ' + r.join('\n  '));
  };
  const views = ['home', 'learn', 'games', 'wardrobe', 'shop', 'me', 'board', 'rewards', 'friends', 'kutik', 'garden', 'sky', 'post', 'letter', 'book', 'story', 'train', 'orch', 'advent', 'reads', 'settings'];
  const VV = await page.evaluate(v => v.filter(x => typeof VIEWS[x] === 'function'), views);
  for (const g of [1, 3]) for (const night of [0, 1]) {
    await page.evaluate(([g, night]) => { DATA.profiles = []; const p = newProfile('Ema', 'd', g, defaultAvatar('d')); p.tourDone = true; p.coins = 300; p.stats.correct = 90; const ids = ALL_TOPICS.filter(t => t.g === g).map(t => t.id); ids.slice(0, 6).forEach((id, i) => p.topics[id] = { stars: 2 + (i % 2), correct: 8, total: 10, played: 2, best: 8, mastered: i < 2 ? 1 : 0 }); DATA.profiles.push(p); DATA.current = p.id; DATA.pguideSeen = 1; DATA.settings.theme = night ? 'dark' : 'light'; save(); try { applyTheme(); } catch (e) { } }, [g, night]);
    for (const v of VV) { await page.evaluate(v => { document.querySelectorAll('.over').forEach(o => o.remove()); try { closeSheet(); } catch (e) { } go(v); }, v); await check(`g${g}${night ? 'N' : 'D'} ${v}`); if (OUT && (g === 1 && !night || g === 3 && night)) await page.screenshot({ path: `${OUT}${g}${night ? 'n' : 'd'}-${v}.png`, fullPage: true }); }
    for (const s of await page.evaluate(() => Object.keys(SUBJECTS))) { await page.evaluate(([s, g]) => { go('subject', { s, g }); }, [s, g]); await check(`g${g}${night ? 'N' : 'D'} subject ${s}`); }
    await page.evaluate(() => { const t = ALL_TOPICS.find(t => t.g === P().grade); startQuiz([t.id]); }).catch(e => probs.push('startQuiz ' + e.message)); await check(`g${g}${night ? 'N' : 'D'} quiz`); if (OUT) await page.screenshot({ path: `${OUT}${g}${night ? 'n' : 'd'}-quiz.png` });
    for (const f of (await page.evaluate(() => ['startDetect', 'startCook', 'stOpen', 'startMagic', 'startBalance', 'startOrWarm'].filter(n => typeof window[n] === 'function' || eval('typeof ' + n) === 'function'))).map(n => n === 'stOpen' ? 'stOpen(0)' : n + '()')) { await page.evaluate(f => eval(f), f).catch(e => probs.push(f + ' ' + e.message)); await check(`g${g}${night ? 'N' : 'D'} ${f}`); if (OUT && !night) await page.screenshot({ path: `${OUT}${g}d-${f.replace(/\W/g, '')}.png` }); }
  }
  await page.evaluate(() => { document.querySelectorAll('.over').forEach(o => o.remove()); PARENT_OK = true; DATA.parent.pin = '1234'; DATA.parent.tour = 1; PSEL = DATA.current; });
  for (const t of ['over', 'tasks', 'read', 'set']) { await page.evaluate(t => { PTAB = t; go('parent'); }, t); await check('parent ' + t); if (OUT) await page.screenshot({ path: `${OUT}parent-${t}.png`, fullPage: true }); }
  console.log(probs.join('\n') || 'Bez problémov s rozložením'); const E = [...new Set(errs)]; console.log('Chyby JS:', E.join('\n') || 'žiadne'); await b.close();
  const bad = E.length || probs.some(x => /HSCROLL|OUT |TEXT:|IMG |startQuiz|start/.test(x)); console.log(bad ? 'NEPREŠLO' : 'OK – obrazovky v poriadku'); process.exit(bad ? 1 : 0);
})();
