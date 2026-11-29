# Tasks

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
- [ ] More rival archetypes and tactics; maybe component tokens (Armour, Spikes, Bowcraft) as rewards that unlock extra structure branches
- [ ] Veteran (search AI) tuning for elite stops; measure win rates with a scripted human-like policy
- [x] Android app: com.medhaneeka.battlemaster, icons, splash, Back button, signed AAB workflow (29 Nov)
- [x] Settings & About (sound, fresh start, credits, privacy note, version); public privacy policy page (29 Nov)
- [x] Store listing kit in `store/` (texts, feature graphic, screenshots, Data safety and rating answers, checklist) (29 Nov)
- [ ] Pon: add the four signing secrets (KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS=battlemaster, KEY_PASSWORD), run Actions → android, install the debug APK on a phone
- [x] Contact email support@medhaneekahealthcare.in and website games.medhaneekahealthcare.in in the privacy policy, credits and store kit (29 Nov)
- [ ] Pon: decide the earning model (ads between battles and/or cosmetic purchases); Claude then builds it and updates the privacy policy and Data safety answers
- [ ] Pon: Play Console: create the app, fill the listing from store/STORE.md, upload the AAB to an internal test, then production (organization account: D-U-N-S applied for)
- [ ] Pon: Settings → Pages → Deploy from a branch → `gh-pages` (the deploy workflow publishes on every push to main)
