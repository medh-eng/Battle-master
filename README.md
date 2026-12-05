# Battle Master: The Bell Marches

A roguelike card war in the tradition of KARDS, built on the engine of [YUDDH](https://github.com/medh-eng/Yuddh). Lead a wagon-fort through seven duels on the road to Fifth Bell. Between duels, evolve your regiments through four forms, train them to three stars, fuse two families into hybrids, and fortify your fort with walls, towers and a gate that strikes back. Every rival is built from exactly the gold you have earned, under the same rules. English, original world, original music.

**Play:** https://medh-eng.github.io/Battle-master/ (after Pages is switched on: Settings → Pages → Deploy from a branch → `gh-pages`).

## Where the project stands

| Phase | What | Status |
| --- | --- | --- |
| 0 | Yuddh engine and renderer ported (TypeScript, PixiJS 8, GSAP, Vite, Vitest); Unity/ChatGPT prototype retired | Done (27 Nov 2026) |
| 1 | Full march: muster, 7 stops with forks, camp (recruit, train ★, evolve I–IV, fuse hybrids, fort), rewards, second chance, equal rivals, save and resume, Codex, Quick duel | Done: playable, balance-simulated |
| 2 | Art batch 03 (12 hybrids, 7 structures, 6 tactics, 9 battlefields, 10 commanders, fort) | Done |
| 3 | Coached first battle (the Ford Drill) | Done (29 Nov 2026) |
| 3 | Camp before/after reveals, rival army as card faces, Daily March | Done (29 Nov 2026) |
| 4 | Android app (com.medhaneeka.battlemaster), Settings & About, privacy policy, store listing kit (`store/`) | Done (29 Nov 2026); Pon uploads to Play |
| 5 | More tactics and rival archetypes, Veteran AI tuning | Next |

## For AI agents: read this instead of exploring the repo

Read `DESIGN.md` (what the game is), `TASKS.md` (what is next), `CLAUDE.md` (working rules and lessons). Then:

| To change… | Edit |
| --- | --- |
| A card's stats, cost, text, keywords, family/form | `src/data/cards.json` (`yuddh` array; star variants `id@2`/`id@3` are generated in `src/engine/cards.ts`) |
| Prices, star bonus, evolution lines, fusion recipes, fort gates/walls/towers, rewards, the route, rivals | `src/data/run.json` (every campaign number lives here) |
| Battle rule constants: morale, charge classes, weather | `src/data/rules.json` |
| March logic (purchases, fusion, rewards, rival budget, save) | `src/run/run.ts` (pure functions, no DOM) |
| How a stop becomes a battle (decks, forts, structures, briefing) | `src/run/battle.ts` |
| The screens between battles (muster, road, camp, reward, defeat, summary, Codex) | `src/game/scenes/march.ts` (HTML over the Pixi backdrop) |
| The Field Manual (illustrated lessons on cards, gold, upgrades and defence) | `src/game/scenes/tutorial.ts` |
| The Ford Drill: the coached first battle (fixed deal; numbers in run.json `drill`; coach steps in battle.ts) | `src/run/drill.ts` |
| Settings & About (sound, fresh start, privacy note, credits, version) | `src/game/scenes/settings.ts` |
| Daily March (seed per day, score, today's best) | `src/run/run.ts` (`dailyRun`, `marchScore`, `recordDaily`) |
| Earning: ad timing, rewarded regroup, purchases, card backs (rules) | `src/run/earn.ts`; ids and numbers in `src/data/earn.json` |
| AdMob, consent and Google Play Billing calls (no-ops in a browser) | `src/game/earn.ts` |
| The Shop (No Ads, card backs, restore) | `src/game/scenes/shop.ts` |
| Privacy policy (public page) | `public/privacy.html` → https://medh-eng.github.io/Battle-master/privacy.html |
| The big fort card when a Fort is tapped | `src/game/ui/fortView.ts` (`fortOverlay`), face painted by `durgPortrait()` in `src/game/cards/paint.ts`; hooked in battle.ts `showFort` |
| The Android app (Play Store APK/AAB) | `capacitor.config.ts`, `android/` (landscape, immersive, Back → `pressBack` in ui/button.ts), `resources/` (icon/splash masters), built by `.github/workflows/android.yml` |
| Store listing: texts, icon, feature graphic, screenshots, Data safety answers, upload checklist | `store/` (`store/STORE.md`) |
| The flow between screens | `src/main.ts` (`go()` switches on the run's `phase`) |
| Battle rules (fort structures, gate thorns, healing tactic) | `src/engine/rules.ts` |
| The battle screen | `src/game/scenes/battle.ts` (Yuddh's, with `Scenario.run` for the Continue button) |
| Card faces, stars, placeholders | `src/game/cards/paint.ts` |
| Music | `scripts/compose.py` renders the score; or drop `music_*.mp3` into `art/source/sfx/` |
| Art | masters in `art/source/{cards,battlefields,sfx}/`, then `npm run assets`; proposed UI masters in `art/source/ui/` (conversion/integration pending; see `art/UI-ART-REVIEW.md`) |

```
src/data/       cards.json, run.json, rules.json, earn.json (ads and shop), history.json (intro notice), index.ts
src/engine/     Yuddh rules engine + Battle Master additions (fort keyword, thorns, healUnits, noDharma, star variants)
src/run/        run.ts (the march), battle.ts (stop → Scenario), drill.ts (the coached Ford Drill), earn.ts (ads and shop rules)
src/game/       Pixi renderer: stage, theme, audio, scenes (title, battle, march), cards (painter, views), ui
src/assets/     card-art.json, battlefields.json, sfx.json (written by npm run assets), manifest.ts (loading, fallbacks)
scripts/        convert-assets.mjs (masters → WebP/MP3), compose.py (original music)
tests/          engine.test.ts, run.test.ts, balance.test.ts, drill.test.ts, daily.test.ts, earn.test.ts, content.test.ts; e2e/march.cjs, e2e/drill.cjs, e2e/screens.cjs (scripted browser playtests)
android/        the Google Play app (Capacitor); never built here (no Android SDK in the sandbox), only by the android workflow
resources/      icon and splash masters for @capacitor/assets
store/          Play Store listing kit
art/            prompt sheets, credits, masters in art/source/; archive-chatgpt-prototype/ (earlier review notes)
```

## Commands

```bash
npm install
npm run dev          # play locally with live reload
npm test             # engine, march and balance tests
npm run build        # typecheck and build to dist/
npm run assets       # convert art/source/* into public/assets/*
python3 scripts/compose.py   # re-render the music (numpy, scipy, ffmpeg), then npm run assets
npm run preview & node tests/e2e/march.cjs http://localhost:4173/ shots 1280 720   # scripted playtest with screenshots
node tests/e2e/drill.cjs http://localhost:4173/ shots 1280 720                       # the coached Ford Drill, as a new player meets it
```

## Credits

Design and direction: Pon. Engine: YUDDH (Sarwam, Pon, Claude). Card paintings: Pon (ChatGPT image generation). Music: generated by `scripts/compose.py`. Sound effects: Pixabay. Code: Claude.
