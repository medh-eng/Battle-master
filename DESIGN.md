# Battle Master: The Bell Marches — design

Owner: Pon. Built by Claude on the YUDDH engine, 27 Nov 2026. This document is the source of truth for rules and decisions; update it whenever they change.

## The pitch

A KARDS-style card duel (one contested Front Line, a Support Line on each side, a Fort to break) wrapped in a roguelike march. You start with two regiments and two Levies, win seven duels on a forking road, and between duels you shape the army: train stars, evolve forms, fuse families into hybrids, and fortify your wagon-fort. Every rival has exactly the gold you have had, so a win means you spent it better.

Design pillars:
1. **Feels like Yuddh in battle** (same engine, same drag-and-strike board, same feedback), so the battle is already proven fun.
2. **Every camp is a real choice**: an army upgrade, a fort upgrade or saving up, with the next rival's army visible before you spend.
3. **Equal rivals**: no stat cheating; difficulty comes from composition, fort, ground and the AI level.
4. **Replay**: forks, seeded rewards, twelve commanders, six hybrids, two fort branches and a Codex to fill.

## The battle (Yuddh rules, ruleset `'yuddh'`, Dharma off)

- Board: your Support Line (4 places), the shared Front Line (4 places, held by one side at a time), the enemy Support Line. Each side has a Fort.
- Supply: starts at 1, grows by 1 each turn (to 12). Playing a card costs its gold coin; advancing or attacking costs the bronze coin (usually 1).
- Units advance or attack in a turn; Cavalry (`chargeClasses` in rules.json: Cavalry, Heavy Cavalry, Horse Archers) may advance and strike. Swift units act on the turn they arrive. Ranged units take no counter-blow and can shoot the Front Line from the Support Line. Guard must be struck first, and a Guard on your Support Line shields your Fort. Pikes punish a melee unit that charged into them.
- Morale: a blow that leaves a unit at a third of its health breaks it (flees, loses a turn). Guard, walls, Champions, and everyone while a Banner Pike stands, never break.
- Battle promotion (Yuddh): destroy an enemy and survive → Veteran (+1 health) → Champion (+1 attack). This is separate from camp stars.
- Weather per stop: Clear, Rain (no advance-and-attack), Heat (ranged −1), Harvest (+1 Supply).
- Deck-out: each draw from an empty deck costs the Fort 1, 2, 3… health.
- **Battle Master additions** (engine): keyword `fort` (fixed structures: never advance; melee structures never attack; they stand behind the Support Line and take none of its four places; never break), Fort `thorns` (the gate strikes back at each unit that hits it), `hqHp` (a Fort can enter damaged), order field `healUnits`, `dharma: false`.

## The march (src/run/run.ts, numbers in src/data/run.json)

**Start:** pick 2 of 4 families (Sword, Spear, Cavalry, Bow). Army = those two regiments + 2 Levy regiments; each regiment is 3 cards in the deck; plus 8 tactics (2× Quick Courier, Field Stitcher, Wicker Screens, Change the Watch). Fort 20/20, Timber Gate, two empty plots. 0 gold.

**Route:** 7 stops. 1 First Ford (Nera) → fork (Stone Orchard/Sella or Rivet Yard/Brann) → fork (River Toll/Tamsin or Copper Crossing/Odo) → The Anvil Court (elite, Anvil Warden) → fork (High Road/Kestrel or Amber Pass/Amber Regent) → Crown Approach (elite, Silas Crane) → Fifth Bell (final, Keeper Orra). The rival's whole army is shown before you choose a road and again at camp.

**After a win:** +6 gold (+3 at elite stops), then choose 1 of 3 seeded rewards (War Chest +4, Drill Sergeant free star, Carpenters +8 Fort, Volunteers free recruit, or a tactic card: Arrow Volley, War Horn, Fire Pots, Caltrops, Mend the Walls, Ring the Bell). Fort damage carries over.

**Camp purchases:**
| Purchase | Cost | Effect |
| --- | --- | --- |
| Recruit | 3 | a family you lack at form I, 1★; replaces a Levy (max 6 regiments) |
| Train | 2 → ★★, 4 → ★★★ | +1 attack, +1 health per star, for all 3 cards; stars survive evolution |
| Evolve | 3 / 5 / 7 | next form: Swordsman → Long Swordsman → Royal Guard → Elite Guard; Spearman → Long Spearman → Pike Warden → Banner Pike; Light Rider → Ford Lancer → Pennant Rider → Storm Lancer; Archer → Yew Bowman → Ridge Marksman → Beacon Longbow |
| Fuse | 4 | two regiments of different families, both form II+, become one hybrid regiment at the lower star count; Levies fill the freed place (deck size is kept: a smaller deck runs dry sooner) |
| Evolve hybrid | 6 | tier 1 → tier 2 |
| Dismiss | 0 | send a regiment home (min 3) |
| Repair | 2 | +6 Fort health, once per camp |
| Widen ring | 5 | +4 max and current health, twice per march |
| Gate | 3 / 5 / 7 | Iron (strikes back 1), Bastion (2), Royal (3); each +2 max health |
| Build | 2 | Palisade (Guard wall 0/4) or Watchtower (ranged 1/3) on an empty plot |
| Wall line | 3, 5 | Palisade → Stone Wall (0/7) → Bastion (1/10); or Palisade → Thorn Rampart (1/5, Pikes 2) |
| Tower line | 3, 5 | Watchtower → Bow Tower (2/4) → Beacon Tower (3/5) |

**Hybrids** (tier 1 → tier 2): Bow + Cavalry = Horse Archer → Royal Horse Archer; Spear + Cavalry = Lancer → Crown Lancer; Sword + Cavalry = Knight → Paladin; Sword + Spear = Halberdier → Bell Warden; Sword + Bow = Ranger → Shadow Ranger (Smoke); Spear + Bow = Pavise Crossbow → Arbalest (ranged Guard).

**Defeat:** one second chance per march (fight again from the same entry Fort health, fresh deal). A second defeat ends the march. Final victory: summary and chronicle; meta (marches, victories, best stop, discovered cards) is kept.

**Equal rivals** (`rivalArmy`): the rival starts from the same kit and spends `budget` (all gold the player has received, rewards counted at their value) with the same prices, guided by its commander's families, fort appetite (`fort` 0–1) and favourite hybrid. Its Fort enters with the same *share* of health the player's Fort has left. Standard AI at duels, the stronger heuristic (`hard`) at elite and final stops; the briefing's Foe button switches to Veteran (search AI).

**Save:** localStorage `bm.run.v1` (+ backup), written after every action; resume from the title. Meta in `bm.meta.v1`.

## Balance (27 Nov 2026, `tests/balance.test.ts`, AI vs AI, equal budgets)

- First seat wins ~49% over 1500 games across all commanders and stops.
- Family pairs without hybrids: 45–55%; with hybrids: 45–57%.
- Commanders against the whole field: 43% (Anvil, Orra) to 60% (Kestrel). Knights are the strongest line; the later stops are where they appear.
- Lessons: (1) shrinking the deck is deadly because of deck-out, so fusion refills with Levies; (2) hybrids must be clearly stronger than either parent to justify the gold and the lost regiment; (3) a sweep must pair every commander against every other (an early version paired each with one opponent and gave nonsense).

## World, art and sound

- UI art proposal (28 Nov 2026): copper-bell crest, battle-start banner, victory/defeat wagon-fort scenes, Fifth Bell finale and app icon are supplied as raw masters in `art/source/ui/`. They follow the existing woodcut style and contain no lettering. Owner approval, production exports and runtime integration are pending; see `art/UI-ART-REVIEW.md`.

- Original world, the Bell Marches: woodcut paintings on dyed paper, indigo cloth, copper, warm ivory (Pon's approved batch 02). Every name is invented. English only.
- All 57 paintings delivered (families, Levy, hybrids, structures, tactics, the wagon-fort, 10 commanders) and all 10 battlefields. Cards show the painting full width with no arch. Commander portraits (`r_<rival>`) appear on the rival Fort plaque, the road and the camp; the camp backdrop is the next battlefield. Any future card without art still falls back to a placeholder (hybrids: parents split on a diagonal; others: a woodcut emblem).
- Music: nine acoustic folk pieces made by Pon with Gemini (Lyria 3 Pro) around the bell motif D–F–E–A (a question that resolves to D only on victory): title, camp, briefing, battle calm, battle intense, Fifth Bell (the final duel), victory, defeat, march won. Pon may replace any piece by dropping a file of the same name into `art/source/sfx/`.
- Sound effects: Pixabay (Yuddh's set plus 16 Bell Marches sounds: turn bell, evolve, star, fuse, build, wall break, gate strike, great bell, horn, volley, fire pots, caltrops, crossbow, neigh, rout, map). The battle-start bell is the recorded `conch` (two strokes of a great bell).
- Interface art: crest (title), crossed banners (TO BATTLE), victory, defeat and march-won paintings, app icon (`art/source/ui/`, converted to `public/assets/ui/`).

## The Field Manual (teaching)

Twelve short, hands-on lessons in `src/game/scenes/tutorial.ts`, built from the real card data and prices: welcome and the loop; reading a card (four numbers, with pins); Supply (a playable hand); a duel in five steps; earning gold (6 per win, 9 at an elite, six wins pay 42); spending gold (a pretend camp with 12 gold); training stars; evolving (all four families); fusing (the six recipes); defending the Fort (HP carry-over, repair, widening, gates, walls, towers); in the field (drag, Guard, Swift, Ranged, tactics, morale, weather, deck-out); ready to march. It is shown once, before the first new march (`Meta.tutorial`), and opens from the title (How to play), the muster and the camp (Field manual ?).

## The Ford Drill (coached first battle)

After the Field Manual teaches the rules, the Ford Drill teaches the board. It is a real battle at First Ford with a fixed deal (`src/run/drill.ts`, numbers in `run.json` → `drill`): you open with Levy, Swordsman, Light Rider and Archer and a 20-health Fort; Nera Vale fields a small Levy/Swordsman force on the easy AI behind a Palisade, with a 12-health Fort. The sergeant (Yuddh's coach layer in `battle.ts`) explains one thing at a time with a gold frame on what to look at: the two Forts; Supply and the 1-Supply cost of moving or attacking; deploy the Swordsman; read a card; end the turn; take the Front Line; foot soldiers move or attack, not both; Swift riders charge; Guard walls and Archers; ranks and breaking; Fort damage and gold on the march; read any card. Action steps move on by themselves after a few turns so nobody is stuck. Nothing carries over; Continue (win or lose) leads on.

The first new march runs Field Manual → Ford Drill → muster (`Meta.drill`, offered once); Skip on the briefing goes straight to the muster. It can be replayed from the title (Ford drill). A beginner playing like the easy AI wins it about 96% of the time in roughly seven rounds.

## Release on Google Play (29 Nov 2026)

- **App:** `com.medhaneeka.battlemaster` (permanent after the first upload), store title *Battle Master: Bell Marches*, icon label *Battle Master*, developer **Medhaneeka Games** (Medhaneeka Healthcare Private Limited, organization Play account), support support@medhaneekahealthcare.in, website games.medhaneekahealthcare.in. Version 1.0.0 (`package.json`; the Android `versionCode` is the workflow run number).
- **Shell:** Capacitor, copied from Yuddh: landscape (`sensorLandscape`), immersive full screen, screen kept on. Permissions since 1 Dec: internet, network state, advertising ID and billing (ads and purchases only; the game itself is offline). The phone's Back presses the on-screen way back (`pressBack` in `ui/button.ts`; HTML screens use `DOM_BACK`: Close, Cancel, Back, ◀ Previous, Title screen); on the title the app closes. Target SDK 36 (Play requires API 36 for new apps from 31 Aug 2026). Icons and splash come from `resources/` via `@capacitor/assets` (navy `#071C41` adaptive background).
- **Build:** `.github/workflows/android.yml` (Actions → android → Run workflow): debug APK always; signed release APK + AAB when the four `KEYSTORE_*` secrets exist (alias `battlemaster`). The upload keystore was generated on 29 Nov and handed to Pon. It is not in the repo, and Play App Signing holds the final key.
- **Privacy:** the game itself collects nothing; saves stay in local storage (since 1 Dec the Android app carries Google AdMob and Play Billing: see Earning). `public/privacy.html` is the public policy (served by gh-pages and bundled in the app). Settings → Fresh start erases every key.
- **Settings & About** (title → Settings): music and sound toggles, fresh start (with confirmation), privacy note, credits, version.
- **Store kit:** `store/STORE.md` (title, short and full descriptions, category, release notes, App content and Data safety answers, Pon's checklist), `store/icon-512.png`, `store/feature-graphic-1024x500.png`, `store/screenshots/` (eight captioned 1920×1080).

## More commanders, tactics, a sharper elite AI (1 Dec 2026)

- **Two new elite commanders**, each a fork of an existing elite stop: **Harrow Vane**, Drillmaster of the Salt Road (stop 4, against the Anvil Warden; spear + bow, `drill`), and **Ysolde Marrow**, Mistress of the Burnt Mill (stop 6, against Silas Crane; rider + spear, `swarm`, fuses the Lancer). Their battlefields and portraits borrow Rivet Yard / River Toll and their signature card until art batch 04 (`art/PROMPTS-BATCH-04.md`) is painted.
- **Commander styles** (`style` in run.json): *steady* (default: forms, then stars), *drill* (stars before forms: Brann, Harrow), *swarm* (a third family early: Kestrel, Ysolde). Every commander also has two **signature tactics** (`tactics`) that come first among its one-per-win bonus tactics; the rest come from `rivalTactics` in a seeded order.
- **Three new tactics**, all spoils of war and rival bonus tactics: **Crossbow Bolt** (3: 4 damage to an enemy unit), **Rockfall** (3: 1 damage to every enemy unit; the AI values it by crowd size and kills), **Rally the Banners** (3, epic: heal every friendly unit 2, +1 attack). They borrow the Pavise Crossbow, Stone Wall and War Horn paintings for now.
- **Elite AI:** an elite rival plans 25% of its turns with the search AI and the final rival 50% (`ai` in run.json; `GameState.searchShare`). Duels are unchanged. The share draw is a pure hash of seed and turn, so resumes replay it. Measured against the hard AI at late stops: +6 points at 0.25, +13 at 0.5, +32 for full search (the Veteran setting, which still overrides everything). Note: the "hard" AI is no stronger than "normal" in these armies (both ~56–60% for the second seat), so the old elite "hard" level alone did nothing.
- **Balance after the change** (2016 games, everyone against everyone, every stop): first seat 46%, commanders 40–61% (Sella 40, Anvil 41, Orra 42 … Tamsin 58, Silas 61). Tuning taken: Orra's own tactics War Horn + Ring the Bell, Sella's Caltrops + War Horn, Ysolde fuses spear+rider.

## Earning: ads and cosmetics (1 Dec 2026)

Pon's rule for every Medhaneeka game: free to download, ads between levels, paid skins and special items. Here, nothing sold or watched changes a card, a price or a rival's budget.
- **Between-battles ad** (Google AdMob interstitial): after the spoils are taken, on the way to the road. Only every `interstitialEveryWins` (2) wins, at least `minSecondsBetween` (180 s) apart, never in the player's first march (`freeMarches`), never after a defeat or in the Ford Drill, never for an owner of No Ads. Any failure just carries on.
- **Rewarded regroup** (AdMob rewarded): a defeat with no second chance left offers "Watch an advert and regroup", `rewardedRetriesPerMarch` (1) per march, never in the Daily March (scores stay comparable). The new attempt gets a fresh deal (`adRetries` is part of the battle seed). Shown only in the app when an ad is loaded.
- **Shop** (title → Shop, Google Play Billing, one-time managed products): `no_ads`, `card_backs` (five backs), `supporter` (both plus the Fifth Bell Gilt back). Restore purchases in the shop; purchases are also restored at every launch. In a browser the shop shows the backs and says purchases are made in the app.
- **Card backs:** eight painted in code (`cardBack` in paint.ts, colours in earn.json): Indigo Bell (free), Victor's Copper (earned by winning a march at Fifth Bell), five Banners and the Gilt. The chosen back is used for every face-down card.
- **Consent:** Google's UMP form at first launch where the law needs it; Settings shows *Privacy choices* when Google says it is required. Ads are capped at Parental Guidance content.
- **Code:** rules in `src/run/earn.ts` (pure, tested in tests/earn.test.ts), numbers and ids in `src/data/earn.json`, native calls in `src/game/earn.ts` (no-ops in a browser), the shop in `src/game/scenes/shop.ts`. The wallet (owned, chosen back, ad clock) is `bm.wallet.v1`.
- **Still test ids:** earn.json and `android/.../strings.xml` hold Google's public test ids until Pon creates the AdMob app; `testMode` goes false with the real ids.

## Camp reveals, rival faces, Daily March (29 Nov 2026)

- **Reveal:** training, evolving and fusing show the card before (dimmed) → arrow → after (glowing), the stat and keyword changes and the deck count, with the starUp/evolve/fuse sound. Tap or wait four seconds.
- **Rival preview:** the camp shows the next rival's regiments and structures as small card faces (tap to enlarge) under the text line.
- **Daily March** (title → Daily march): the seed comes from the device's date (`daySeed`), and the two starting families from that seed, so everyone gets the same march each day. Score = 100 per duel won + 250 for the Fifth Bell + Fort health + gold left − 50 per regroup. Today's best and attempt count are kept in `bm.daily.v1`. The summary shows the score and offers *Try today again*. The camp's top bar marks a daily march.

## Decisions taken over the two ChatGPT plans (26 Nov)

- Kept: the Bell Marches world and art, 4 families × 4 forms, stars, Marks-style currency (called gold), equal rivals, fort HP carry-over, repairs/expansion/gate, terrain, one fallback, the Fusion Forge hybrids and fort evolution, Codex and chronicle, seeded rewards.
- Changed: the battle is Yuddh's KARDS-style engine, not a new two-lane secret-order game (Pon asked for Yuddh's engine and pattern); web stack (TypeScript/Pixi/Vite, Capacitor later), not Unity; one repository (`Battle-master`), not a separate `battle-master-2`; seven stops (PDF 2) rather than five; hybrids built from two regiments with Levy refill rather than component tokens (simpler to read; tokens may return as rewards later); structures are battle units on the Support Line (Guard walls, ranged towers) instead of abstract charge counters, so the defence is visible and fought over.
