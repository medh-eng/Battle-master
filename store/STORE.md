# Google Play: store listing kit and upload checklist

Everything Google Play asks for, ready to paste. Images are in this folder:
- `icon-512.png`: the store icon (512×512)
- `feature-graphic-1024x500.png`: the feature graphic
- `screenshots/`: eight 1920×1080 phone screenshots with captions (Play accepts 2–8)

## App details

| Field | Value |
| --- | --- |
| App name (max 30) | **Battle Master: Bell Marches** (27) |
| Name under the icon | Battle Master |
| Package | `com.medhaneeka.battlemaster` (permanent after the first upload) |
| Developer name | Medhaneeka Games |
| Category | Games → **Card** (alternative: Strategy) |
| Tags | Card game, Roguelike, Strategy, Deck building, Offline, Medieval |
| Price | Free (no adverts, no in-app purchases). Pon to confirm |
| Contact email | **Pon to fill in** (also replaces `CONTACT_EMAIL` in `public/privacy.html`) |
| Website | https://medh-eng.github.io/Battle-master/ |
| Privacy policy | https://medh-eng.github.io/Battle-master/privacy.html |

### Short description (max 80)
> Lead a roguelike march of cards. Evolve your army, fortify, ring the Fifth Bell.

(80 characters, the maximum)

### Full description (max 4000)
> **Seven duels. One road. Every rival is your equal.**
>
> Battle Master: The Bell Marches is a roguelike card strategy game. Lead a wagon-fort march along the forking road to Fifth Bell, duel ten rival commanders on a three-line battlefield, and build your army between battles.
>
> **COMMAND THE FIELD**
> Deploy regiments to your Support Line, push them onto the Front Line, and break the enemy Fort. Swordsmen hold, spears punish charges, Swift riders strike the turn they arrive, and archers shoot from the back. Guard walls must fall before the Fort can be struck. Wounded units may break and flee; veterans earn ranks.
>
> **BUILD AN ARMY THAT GROWS**
> Every victory pays gold. Spend it at camp:
> • Train regiments up to three stars
> • Evolve them through four forms, from Light Rider to Storm Lancer
> • Fuse two families into one of twelve hybrids: Horse Archer, Knight, Halberdier, Pavise Crossbow and more
> • Raise walls and towers, hang an iron gate that strikes back, repair and widen your wagon-fort
>
> **A FAIR FIGHT, EVERY TIME**
> Your rivals spend exactly the same budget you did, at the same prices. There is no grind and no pay-to-win: you win by choosing well.
>
> **A NEW MARCH EVERY DAY**
> The Daily March gives everyone the same regiments and the same deals. Chase your best score.
>
> **LEARN AS YOU PLAY**
> An illustrated Field Manual teaches the rules in a few minutes, and the Ford Drill lets a sergeant walk you through your first battle.
>
> **MADE WITH CARE**
> • Hand-made woodcut paintings for every card, battlefield and commander
> • An original folk score of copper bells and hurdy-gurdy
> • Plays fully offline: no account, no adverts, no tracking, no in-app purchases
> • Your march saves after every step, so you can stop at any moment
>
> Muster your march. Ring the Fifth Bell.

### Release notes for version 1.0
> The first release of Battle Master: The Bell Marches: a seven-duel roguelike march with ten commanders, 46 cards, camp upgrades, the Daily March, the Field Manual and the coached Ford Drill.

## App content answers (Play Console → Policy → App content)

| Section | Answer |
| --- | --- |
| Privacy policy | https://medh-eng.github.io/Battle-master/privacy.html |
| Ads | **No**, the app contains no ads |
| App access | All functionality is available without special access (no login) |
| Content rating (IARC questionnaire) | Category: Game. Violence: **yes, fantasy/cartoon violence** (painted soldiers fight on cards; no blood, no gore, no realistic people harmed). Sexual content, language, drugs, alcohol, tobacco: no. Gambling or simulated gambling: **no** (no betting, no loot boxes, no purchases). User interaction, chat, sharing location or personal info: no. Expected result: about PEGI 7 / ESRB Everyone 10+ |
| Target audience | **13 and over** (13–15, 16–17, 18+). Picking under-13 ages brings in the Families policy; the game would pass it, but it adds review steps |
| News app | No |
| Data safety | **No data collected, no data shared.** Data is not transmitted off the device (saves stay in local storage). Encryption in transit: not applicable. Deletion: users can erase everything in Settings → Fresh start, or by uninstalling |
| Government app / financial features / health | No / none / none |

## Upload checklist for Pon

1. **Add the signing key to GitHub (once).** Repo → Settings → Secrets and variables → Actions → New repository secret. Add four:
   - `KEYSTORE_BASE64`: the whole contents of `battle-master-upload.keystore.base64.txt` (sent in chat)
   - `KEYSTORE_PASSWORD`: the password (sent in chat)
   - `KEY_ALIAS`: `battlemaster`
   - `KEY_PASSWORD`: the same password

   Keep the `.keystore` file and the password somewhere safe (a password manager or Google Drive). They are not in the repo. With Play App Signing (the default), this is only the *upload* key: if it is ever lost, Google can reset it.
2. **Build.** Repo → Actions → *android* → Run workflow. In about 10 minutes the files are on the Releases page as a draft: `battle-master-debug.apk` (install on your phone to try it), `battle-master-release.aab` (upload this to Play).
3. **Turn on GitHub Pages** (for the privacy policy URL): Settings → Pages → Deploy from a branch → `gh-pages`. Check that https://medh-eng.github.io/Battle-master/privacy.html opens.
4. **Play Console** (play.google.com/console; one-time US$25 if there is no account yet): Create app → name *Battle Master: Bell Marches*, Game, Free.
   - **Account type matters.** A *personal* account created after 13 Nov 2023 must run a **closed test with at least 12 testers for 14 days in a row** before it can publish. An *organization* account (Medhaneeka Healthcare Pvt Ltd, which needs a D-U-N-S number) does not. If Yuddh's account is personal, plan two weeks of closed testing with 12+ friends and family.
5. Fill in **Store listing** from this file: texts, icon, feature graphic, screenshots.
6. Fill in **App content** from the table above.
7. **Testing → Closed testing** (or Internal testing first): create a release, upload the `.aab`, paste the release notes, add testers' Gmail addresses, roll out. When the closed test is done, apply for production and promote the release.

Each later build gets a higher version code automatically (the workflow run number), so a new `.aab` always uploads over the last.
