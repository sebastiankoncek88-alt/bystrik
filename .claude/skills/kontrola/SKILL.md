---
name: kontrola
description: Skontroluje, či obrazovky Bystríka fungujú a vyzerajú dobre na mobile (chyby JS, rozloženie, rýchlosť). Použi po každej väčšej zmene vzhľadu alebo keď sa používateľ pýta, či niečo funguje.
---

# Kontrola appky

1. Zostav: `./build_web.sh >/dev/null && ./build.sh >/dev/null`
2. Rýchly test (všetky obrazovky, predmety, ročníky): `node tests/smoke.js` → musí vypísať „OK – žiadne chyby“.
3. Rozloženie na mobile (1. a 3. ročník, deň aj noc): `node tests/audit.js` (iPhone 13) a `node tests/audit.js se` (malý iPhone SE). So snímkami: `node tests/audit.js --shots <priečinok v scratchpade>` – snímky NIKDY neukladaj do repa.
4. Snímky si pozri (Read) a skontroluj očami: prekrývanie, čitateľnosť v noci, orezané texty, veľkosť tlačidiel.
5. Rýchlosť a prístupnosť (Lighthouse, mobil):
   ```sh
   (cd web && python3 -m http.server 8080 >/dev/null 2>&1 &) ; sleep 1
   npx -y lighthouse@12.2.1 http://127.0.0.1:8080/ --chrome-path=/opt/pw-browsers/chromium --chrome-flags="--headless --no-sandbox" --only-categories=performance,accessibility,best-practices --output=json --output-path=<scratchpad>/lh.json --quiet
   ```
   Pozor: v cloude sú Google Fonts zablokované, preto je „First Contentful Paint“ horší než u používateľa.
6. AI a Supabase sa v testoch nevolajú naostro (mock cez `page.route`). Stav servera: `tools/supa.sh functions`, `tools/supa.sh secrets`.

Výsledok povedz používateľovi stručne: čo prešlo, čo treba opraviť, čo sa nedalo overiť.
