# Battle Master: The Bell Marches — working notes for Claude

Roguelike KARDS-style card game for Pon (owner, non-programmer; directs the work, makes art with AI image tools from prompts Claude writes). Built on the YUDDH engine (github.com/medh-eng/Yuddh): read Yuddh's CLAUDE.md "Hard-won lessons" before touching `src/game/scenes/battle.ts`, they all apply here. English only, original world. Web first, Android later.

## Ground rules
- The engine (`src/engine/`) and the march (`src/run/`) have **no DOM code**. Screens live in `src/game/`.
- **All numbers live in JSON**: cards in `src/data/cards.json`, the campaign in `src/data/run.json`, battle constants in `src/data/rules.json`. Balance changes are JSON edits.
- After any card or price change run `BM_SIM=1500 npx vitest run tests/balance.test.ts` (Vitest hides console output of passing tests: to see the table, write it to a file as tests/balance.test.ts's `sweep` returns it). Keep the first seat within 45–55% and every commander within roughly 40–62%. Change one card at a time.
- Before pushing: `npm test`, `npx tsc --noEmit`, `npm run build`, then `npm run preview` (start it with `setsid`) and `node tests/e2e/march.cjs http://localhost:4173/ <out> 1280 720` (and `tests/e2e/drill.cjs` the same way) and again at `844 390` with `PW=/opt/npm-tools/node_modules/playwright CHROME=/usr/bin/google-chrome`; look at the screenshots. The bot counts a drag as failed only if nothing in `info()` changed.
- Keep `DESIGN.md`, `TASKS.md`, `ROADMAP.md` and the README file map current at the end of every session.
- Work on a branch and open a pull request; Pon merges.

## How the pieces fit
- A march is a plain `RunState` (run.ts); `main.ts` `go()` shows the screen for `s.phase` and saves after every step.
- `runScenario(s, finish)` (run/battle.ts) builds a Yuddh `Scenario`: decks from `deckOf`, Forts with `hqHp`/`hqThorns`, structures via `preset.playerSupport`/`enemySupport`, `dharma: false`, a fixed seed, `extraArt` (hybrid placeholders borrow their parents' paintings). The battle's end screen shows one Continue button when `sc.run` is set.
- Training stars are real cards: `sword2@3` (built in engine/cards.ts from `starBonus`). Paintings are keyed by the base id (`manifest.ts` strips `@n`).
- Fort structures: keyword `fort`; `lineCount()` ignores them for the 4-place limit.
- Screens between battles are HTML (`#bm-ui`) over the Pixi backdrop (`domScene` in scenes/march.ts); card faces come from `cardFaceUrl` (canvas → data URL). All paintings are loaded at boot (`loadArt(CARD_ART)`) so faces are never placeholders by mistake.
- Battlefields not yet painted fall back to `first_ford` (`battlefieldName` in manifest.ts, list written by `npm run assets` to `src/assets/battlefields.json`).

## Android and the Play Store
- `capacitor.config.ts` appId **com.medhaneeka.battlemaster** is permanent once the first AAB is on Play. The sandbox cannot build Android (no SDK, Google's servers blocked): never try. The `android` workflow is the only build path; `android/app/src/main/assets/public` is gitignored and recreated by `npx cap sync android` in CI. After web changes nothing Android-side needs editing.
- The upload keystore is NOT in the repo. Pon holds it, and it lives in the four Actions secrets.
- The phone's Back calls `window.__yuddhBack` → `pressBack` (ui/button.ts). Renaming a Pixi button in `BACK_LABELS` or an HTML button in `DOM_BACK` (Close, Cancel, Back, ◀ Previous, Title screen) breaks Back on that screen.
- New localStorage keys must be added to `KEYS` in scenes/settings.ts so Fresh start erases them, and to the privacy policy if they hold anything new.
- Earning (ads, shop): rules in `src/run/earn.ts`, ids in `src/data/earn.json`, native calls only in `src/game/earn.ts` (every call must be a no-op in a browser so tests and the web build never touch AdMob/Billing). Never add anything to the shop that changes a battle; never show an ad in the Ford Drill, the first march or right after a defeat. Changing ad or billing behaviour means updating `public/privacy.html` and the Data safety table in `store/STORE.md`.
- Store texts and screenshots live in `store/`; refresh the screenshots when screens change (`tests/e2e/*.cjs` at 1920×1080, then caption them like the existing ones).

## Lessons
- Deck-out decides long games: anything that shrinks a deck (fusion) must refill it.
- A balance sweep must pair everyone with everyone; fixed pairings produce convincing nonsense.
- The coach in battle.ts serves the Ford Drill (`src/run/drill.ts`): its steps name cards from the fixed deal, so change `run.json` `drill` and the STEPS together, then run tests/drill.test.ts and tests/e2e/drill.cjs.
- `GameState.searchShare` makes a normal/hard AI plan some turns with the search AI. The search's own clones must have it at 0 (`cloneState` in search.ts), or the look-ahead recurses and a battle never ends.
- New rivals, tactics or battlefields can borrow paintings until theirs arrive: `BORROW` in cards/paint.ts, `BORROW_FIELD` in assets/manifest.ts.
- Yuddh leftovers still in the tree but unused by the menus: `src/engine/duel.ts`, `src/game/net/link.ts`, `Scenario.duel/online`. They compile; leave them until a duel mode needs them.
