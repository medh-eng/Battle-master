# Tasks

## Fort view (5 Dec 2026)
- [x] Tap either Fort in battle: a large fort card opens (`src/game/ui/fortView.ts`, `durgPortrait()` in cards/paint.ts) with the whole painting uncropped at its own shape (commander portraits and the wagon-fort are 5:7), the name, faction · FORT and the walls bar below. Tap anywhere to close. Skipped while choosing a target, so tap-to-attack is unchanged. Works in the Ford Drill too.
- [x] Tap your own wall or rampart (a fort structure that cannot attack): its card opens large instead of a pointless selection.

## Done (27 Nov 2026)
- [x] Yuddh engine and renderer ported; ChatGPT JS prototype and Unity plan retired (art masters kept)
- [x] English KARDS terms everywhere (Fort, Supply, Front Line, Support Line, Guard, Swift, Smoke, Trap, Tactic)
- [x] 46 cards: 16 family forms, Levy, 12 hybrids, 7 fort structures, 10 tactics; star variants generated
- [x] March: muster, 7-stop forking route, camp (recruit, train, evolve, fuse, dismiss, repair, widen, gate, walls, towers), rewards, second chance, final victory, summary, meta, Codex, Quick duel
- [x] Equal-budget rivals with ten commanders; fort health share matched
- [x] Save and resume after every action (with backup)
- [x] Original music (scripts/compose.py) and bell call; Pixabay sound effects
- [x] Tests: engine additions, march economy, rivals, save; equal-budget balance sweep; scripted browser playtest at 1280×720 and 844×390

## UI source delivery (28 Nov 2026)
- [x] Generate and name six raw UI PNGs from the supplied art brief; add prompts, manifest and review gallery
- [x] Pon approved the six UI paintings (PR #7, merged 28 Nov)
- [x] Production WebP exports, crest on the title, TO BATTLE banner, victory/defeat behind the battle end screens, march-won summary, app/browser icons

## Sound and teaching (28 Nov 2026)
- [x] Nine Gemini music pieces and 16 new Pixabay effects delivered, converted and hooked into battle and camp (turn bell, walls, gate, tactics, crossbow, neigh, rout, evolve/star/fuse/build)
- [x] Fifth Bell has its own battle music; a march won has its own finale
- [x] Field Manual: 12 illustrated, interactive lessons (cards and numbers, Supply, a duel, earning and spending gold, stars, evolve, fuse, Fort defence, in the field). Shown before the first new march; open from the title, the muster and the camp
- [x] Old PR #2 (batch 01 preview against the retired prototype) closed
- [ ] Pon: listen through the music on a phone; tell Claude any piece that is too loud, too busy under the battle effects, or in the wrong place

## Next
- [ ] Pon: play two or three marches on a phone; note anything confusing or any card that feels useless or too strong
- [x] Art batch 03 painted (PR #5) and wired: commander portraits on rival Forts, the road and camp (`r_<rival>`); `fort_wagon` on your Fort; camp backdrop is the next battlefield
- [ ] Optional art: a portrait card face for each commander's briefing/end screen (they still show their signature card there)
- [x] Coached first battle: the Ford Drill (29 Nov). Fixed First Ford deal, twelve English coach steps by the sergeant; first march runs Field Manual → Drill → muster; replay from the title (Ford drill)
- [ ] Pon: play the Ford Drill once on a phone (title → Ford drill); tell Claude any step that is unclear or appears at the wrong moment
- [x] Camp: before/after reveal when training, evolving or fusing, with stat changes and deck count (29 Nov)
- [x] Rival preview: the rival's regiments and structures as card faces at camp (29 Nov)
- [x] Daily March: one seed per day for everyone, score and today's best (29 Nov)
- [x] Commander styles (steady / drill / swarm) and two signature tactics each; two new elite commanders, Harrow Vane and Ysolde Marrow, as forks at stops 4 and 6 (1 Dec)
- [x] Three new tactics: Crossbow Bolt, Rockfall, Rally the Banners (spoils and rival bonus tactics) (1 Dec)
- [x] Elite AI: elites plan 25% of turns with the search AI, the final 50%; measured against the hard AI (1 Dec)
- [x] Art batch 04 (`art/PROMPTS-BATCH-04.md`): 3 tactics, 2 portraits, 2 battlefields painted (PR #13) and wired (4 Dec 2026)
- [x] PR #12 (commanders, tactics, elite AI) had merged into `feat/earning` after #11 reached main, so it never reached main; brought to main with batch 04 (4 Dec 2026)
- [ ] Pon: play an elite stop and the final; say if they feel too hard or too soft (`ai.elite` / `ai.final` in run.json)
- [ ] Maybe: component tokens (Armour, Spikes, Bowcraft) as rewards that unlock extra structure branches; make the "hard" AI actually stronger than "normal"
- [x] Android app: com.medhaneeka.battlemaster, icons, splash, Back button, signed AAB workflow (29 Nov)
- [x] Settings & About (sound, fresh start, credits, privacy note, version); public privacy policy page (29 Nov)
- [x] Store listing kit in `store/` (texts, feature graphic, screenshots, Data safety and rating answers, checklist) (29 Nov)
- [ ] Pon: add the four signing secrets (KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS=battlemaster, KEY_PASSWORD), run Actions → android, install the debug APK on a phone
- [x] Contact email support@medhaneekahealthcare.in and website games.medhaneekahealthcare.in in the privacy policy, credits and store kit (29 Nov)
- [x] Earning model built (1 Dec): AdMob ads between battles (every 2nd win, 3 min apart, not in the first march), optional rewarded regroup after the last second chance, Shop with No Ads / Banners of the Marches / Supporter's Bell, eight card backs (one earned by winning a march), Google consent form, privacy policy and Data safety answers rewritten
- [ ] Pon: AdMob app + two ad units + GDPR message, then send Claude the ids (store/STORE.md → Earning setup); Claude switches off test mode
- [ ] Pon: Play Console in-app products `no_ads`, `card_backs`, `supporter` (after the first AAB upload) and license testing
- [ ] Pon: run Actions → android once and install the debug APK: it is the first build with the AdMob and Billing plugins (test ads should show after the 2nd win of your 2nd march)
- [ ] Pon: Play Console: create the app, fill the listing from store/STORE.md, upload the AAB to an internal test, then production (organization account: D-U-N-S applied for)
- [ ] Pon: Settings → Pages → Deploy from a branch → `gh-pages` (the deploy workflow publishes on every push to main)
