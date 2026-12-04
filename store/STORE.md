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
| Price | **Free**, contains ads, offers in-app purchases (No Ads, card backs, Supporter's Bell: cosmetic only) |
| Contact email | support@medhaneekahealthcare.in (the same for every Medhaneeka game) |
| Website | https://games.medhaneekahealthcare.in |
| Privacy policy | https://medh-eng.github.io/Battle-master/privacy.html |

### Short description (max 80)
> Lead a roguelike march of cards. Evolve your army, fortify, ring the Fifth Bell.

(80 characters, the maximum)

### Full description (max 4000)
> **Seven duels. One road. Every rival is your equal.**
>
> Battle Master: The Bell Marches is a roguelike card strategy game. Lead a wagon-fort march along the forking road to Fifth Bell, duel twelve rival commanders on a three-line battlefield, and build your army between battles.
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
> • Plays offline, no account needed. Free, with adverts between battles; optional cosmetic purchases (No Ads, card backs) never change a battle
> • Your march saves after every step, so you can stop at any moment
>
> Muster your march. Ring the Fifth Bell.

### Release notes for version 1.0
> The first release of Battle Master: The Bell Marches: a seven-duel roguelike march with twelve commanders, 49 cards, camp upgrades, the Daily March, the Field Manual and the coached Ford Drill.

## App content answers (Play Console → Policy → App content)

| Section | Answer |
| --- | --- |
| Privacy policy | https://medh-eng.github.io/Battle-master/privacy.html |
| Ads | **Yes**, the app contains ads (Google AdMob: full-screen between battles, and an optional rewarded ad after a defeat) |
| App access | All functionality is available without special access (no login) |
| Content rating (IARC questionnaire) | Category: Game. Violence: **yes, fantasy/cartoon violence** (painted soldiers fight on cards; no blood, no gore, no realistic people harmed). Sexual content, language, drugs, alcohol, tobacco: no. Gambling or simulated gambling: **no** (no betting, no loot boxes, no random paid rewards). Digital purchases: **yes** (cosmetic, fixed contents; answer "Users can purchase digital goods"). User interaction, chat, sharing location or personal info: no. Expected result: about PEGI 7 / ESRB Everyone 10+ |
| Target audience | **13 and over** (13–15, 16–17, 18+). Picking under-13 ages brings in the Families policy; the game would pass it, but it adds review steps |
| News app | No |
| Data safety | See **Data safety form** below (the Google Mobile Ads SDK collects data, so the answer is no longer "none") |
| Government app / financial features / health | No / none / none |

## Data safety form (with ads)

Play counts what the Google Mobile Ads SDK collects as collected by the app. Google publishes the exact answers for AdMob; these follow it (check https://developers.google.com/admob/android/privacy/play-data-disclosure once more when filling the form, in case Google has changed them).

| Question | Answer |
| --- | --- |
| Does the app collect or share any of the required user data types? | **Yes** |
| Is all user data encrypted in transit? | **Yes** (the ads SDK uses HTTPS) |
| Do you provide a way for users to request that their data is deleted? | **No** account data exists; say users can reset their advertising ID in Android settings and erase game data with Fresh start or by uninstalling |
| **Location → Approximate location** | Collected **and** shared. Purposes: Advertising or marketing, Analytics, Fraud prevention, security and compliance. Not processed ephemerally. Not optional (required for ads) |
| **App activity → App interactions** | Collected **and** shared. Same purposes |
| **App info and performance → Crash logs, Diagnostics** | Collected **and** shared. Purposes: Analytics, Fraud prevention, security and compliance |
| **Device or other IDs** | Collected **and** shared. Purposes: Advertising or marketing, Analytics, Fraud prevention, security and compliance |
| Financial info → Purchase history | **Not declared**: purchases are handled entirely by Google Play Billing, which Google says does not need declaring |
| Everything else (personal info, messages, photos, contacts, health, files…) | Not collected |

**Advertising ID declaration** (App content → Advertising ID): **Yes**, the app uses an advertising ID, for **Advertising or marketing** (and Analytics). The `AD_ID` permission is in the manifest.

## Earning setup: AdMob and in-app products (Pon, before the first production release)

The app ships with Google's **test** ad ids, which show "Test Ad" banners and earn nothing. To earn:

1. **AdMob** (admob.google.com, signed in with the Medhaneeka Google account): Apps → Add app → Android → "Is the app listed on a supported app store?" No (for now) → name *Battle Master* → note the **App ID** (`ca-app-pub-…~…`).
2. In that app, create two **ad units**: *Interstitial* named `between_battles`, and *Rewarded* named `regroup` (reward: 1 "regroup"). Note both ids (`ca-app-pub-…/…`).
3. **Privacy & messaging** → create a **European regulations (GDPR)** message for the app (Google's consent form). Without it, players in Europe get no ads. Publish it.
4. Send Claude the App ID and the two ad unit ids. Claude puts them into `android/app/src/main/res/values/strings.xml` and `src/data/earn.json` and sets `testMode` to false. Never tap your own real ads: AdMob can ban the account. Add your phone as a test device in AdMob instead.
5. After the app is live on Play: AdMob → App settings → link it to the Play listing, and set up **app-ads.txt** on games.medhaneekahealthcare.in (AdMob shows the one line to add).
6. **Play Console → Monetize → Products → In-app products** (needs a payments profile for the organization). Create three **one-time, managed** products with these exact ids:

| Product id | Name | Suggested price (India / US) |
| --- | --- | --- |
| `no_ads` | No Ads | ₹149 / $1.99 |
| `card_backs` | Banners of the Marches | ₹99 / $1.49 |
| `supporter` | Supporter's Bell | ₹299 / $3.99 |

   Prices are yours to set; the game shows whatever Play charges in the player's currency. Products can only be created after an AAB containing the billing permission has been uploaded (an internal test is enough).
7. Add your Google account under **Settings → License testing** so your test purchases are free.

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
   - **Account:** an *organization* account for Medhaneeka Healthcare Private Limited (D-U-N-S number applied for, Nov 2026). Organization accounts skip the 12-tester, 14-day closed-test rule; an internal test with a few phones is still wise before production.
5. Fill in **Store listing** from this file: texts, icon, feature graphic, screenshots.
6. Fill in **App content** from the table above.
7. **Testing → Closed testing** (or Internal testing first): create a release, upload the `.aab`, paste the release notes, add testers' Gmail addresses, roll out. When the closed test is done, apply for production and promote the release.

Each later build gets a higher version code automatically (the workflow run number), so a new `.aab` always uploads over the last.
