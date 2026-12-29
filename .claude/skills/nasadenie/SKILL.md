---
name: nasadenie
description: Nasadí appku Bystrík (web na GitHub Pages + artefakt) a prípadne Supabase. Použi vždy, keď používateľ chce zmeny „nahrať“, „nasadiť“, „pushnúť“ alebo po dokončení viditeľnej zmeny.
---

# Nasadenie Bystríka

1. **Stiahni cudzie zmeny** – na repo píše viac chatov: `git fetch -q origin main && git log --oneline HEAD..origin/main`. Ak niečo pribudlo, `git rebase origin/main` (vygenerované `index.html`, `sw.js` pri konflikte len znova zostav).
2. **Zvýš cache** v `build_web.sh` (`bystrik-vN` → `vN+1`) a rovnaké číslo v CLAUDE.md „(teraz vN)“.
3. **Zostav a otestuj** (oba testy musia prejsť):
   ```sh
   ./build_web.sh >/dev/null && ./build.sh >/dev/null && node tests/smoke.js && node tests/audit.js
   ```
4. **CLAUDE.md** – pridaj krátku odrážku s dátumom pred `## Otvorené`.
5. **Commit a push** (neutrálna slovenská správa, žiadne zmienky o AI ani odkazy na reláciu):
   ```sh
   cp web/index.html web/manifest.webmanifest web/sw.js .
   git add -A src build_web.sh index.html sw.js manifest.webmanifest CLAUDE.md tests supabase tools .claude
   git commit -qm "…" && git push -q origin HEAD:main && git push -q origin HEAD:gh-pages
   ```
6. **Artefakt** https://claude.ai/artifact/7VQhwvFHjH2AopYAwfzzG3 – nahraj `bystrik.html` ako `index.html` (vždy s aktuálnou `base_version`, capabilities nemeň).
7. **Supabase** (len ak sa menilo): `tools/supa.sh sql supabase/<súbor>.sql`, `tools/supa.sh deploy <funkcia>`. Tajomstvá (napr. `GEMINI_API_KEY`) zadáva iba používateľ v Supabase → Edge Functions → Secrets.

Používateľovi na konci napíš krátko po slovensky, čo je nové a kde to nájde.
