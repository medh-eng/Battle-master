/* ============================================================
   Battle Master — the native side of earning: Google AdMob
   (with Google's consent form) and Google Play Billing, through
   Capacitor plugins. In a browser (the web build, the tests)
   there are no ads and nothing to buy: every call here quietly
   does nothing. The rules (when an ad is due, what a purchase
   grants) are in src/run/earn.ts.
   ============================================================ */
import { Capacitor } from '@capacitor/core';
import { AdMob, AdmobConsentStatus, MaxAdContentRating } from '@capacitor-community/admob';
import { NativePurchases, PURCHASE_TYPE } from '@capgo/native-purchases';
import { audio } from './audio';
import { setCardBack } from './cards/paint';
import { loadMeta, type Result } from '../run/run';
import {
  EARN_DATA, PRODUCTS, adDue, backInUse, grant, loadWallet, noteAd, noteWin, saveWallet
} from '../run/earn';

/** true inside the Android app; false in a browser */
export const native = Capacitor.isNativePlatform();
const A = EARN_DATA.ads;

let adsReady = false;
let canRequestAds = false;
let privacyRequired = false;

/** draw face-down cards with the player's chosen back */
export function applyBack(): void { setCardBack(backInUse(loadWallet(), loadMeta())); }

/** at launch: the card back, then (in the app) consent, the ad SDK, and restoring purchases */
export async function initEarn(): Promise<void> {
  applyBack();
  if (!native) return;
  void restorePurchases(true);
  try {
    // Google's User Messaging Platform: asks for consent where the law requires it (EEA, UK, Switzerland)
    let info = await AdMob.requestConsentInfo();
    if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) info = await AdMob.showConsentForm();
    canRequestAds = info.canRequestAds;
    privacyRequired = String(info.privacyOptionsRequirementStatus) === 'REQUIRED';
  } catch { canRequestAds = true; /* consent service unreachable: Google then serves only non-personalised ads */ }
  try {
    // the game is rated about PEGI 7: ads are kept to Parental Guidance content or milder
    await AdMob.initialize({ initializeForTesting: A.testMode, maxAdContentRating: MaxAdContentRating.ParentalGuidance });
    adsReady = true;
    if (canRequestAds) { void prepareInterstitial(); void prepareRewarded(); }
  } catch { adsReady = false; }
}

let interstitialLoaded = false;
let rewardedLoaded = false;
async function prepareInterstitial(): Promise<void> {
  try { await AdMob.prepareInterstitial({ adId: A.interstitial, isTesting: A.testMode, immersiveMode: true }); interstitialLoaded = true; } catch { interstitialLoaded = false; }
}
async function prepareRewarded(): Promise<void> {
  try { await AdMob.prepareRewardVideoAd({ adId: A.rewarded, isTesting: A.testMode, immersiveMode: true }); rewardedLoaded = true; } catch { rewardedLoaded = false; }
}

/** a battle was won (counts toward the between-battles ad) */
export function wonBattle(): void { const w = loadWallet(); noteWin(w); saveWallet(w); }

/**
 * Between battles (after the spoils are taken): show an ad if one is due, then carry on.
 * Never blocks the game: any failure just continues.
 */
export async function betweenBattles(): Promise<void> {
  const w = loadWallet();
  if (!adDue(w, loadMeta(), Date.now())) return;
  if (!native || !adsReady || !canRequestAds) return;
  if (!interstitialLoaded) { void prepareInterstitial(); return; }
  noteAd(w, Date.now()); saveWallet(w);
  audio.hush(true);
  try { await AdMob.showInterstitial(); } catch { /* skipped */ }
  finally {
    audio.hush(false);
    interstitialLoaded = false;
    const after = loadWallet(); after.lastAdAt = Date.now(); saveWallet(after);
    void prepareInterstitial();
  }
}

/** is the optional regroup advert ready to offer? */
export const rewardedAvailable = (): boolean => native && adsReady && canRequestAds && rewardedLoaded;

/** play the regroup advert; true only when the player watched it to the end */
export async function watchRewarded(): Promise<boolean> {
  if (!rewardedAvailable()) return false;
  audio.hush(true);
  try { const r = await AdMob.showRewardVideoAd(); return !!r; } catch { return false; }
  finally {
    audio.hush(false);
    rewardedLoaded = false;
    const w = loadWallet(); w.lastAdAt = Date.now(); saveWallet(w);
    void prepareRewarded();
  }
}

/** "Privacy choices" must be offered in Settings where the consent law applies */
export const privacyChoicesNeeded = (): boolean => native && privacyRequired;
export async function showPrivacyChoices(): Promise<void> { try { await AdMob.showPrivacyOptionsForm(); } catch { /* unavailable */ } }

/* ---------------- Google Play Billing ---------------- */
const IDS = PRODUCTS.map(p => p.id);

/** local prices from Google Play, by product id ({} in a browser or offline) */
export async function prices(): Promise<Record<string, string>> {
  if (!native) return {};
  try {
    const { products } = await NativePurchases.getProducts({ productIdentifiers: IDS, productType: PURCHASE_TYPE.INAPP });
    return Object.fromEntries(products.map(p => [p.identifier, p.priceString]));
  } catch { return {}; }
}

/** buy one product; the grant is saved on this device straight away */
export async function buy(id: string): Promise<Result> {
  if (!native) return { ok: false, reason: 'Purchases are made in the Android app from Google Play.' };
  try {
    const t = await NativePurchases.purchaseProduct({ productIdentifier: id, productType: PURCHASE_TYPE.INAPP, isConsumable: false, autoAcknowledgePurchases: true });
    if (t.purchaseState && t.purchaseState !== '1') return { ok: false, reason: 'Payment pending: it will arrive when Google Play confirms it.' };
    const w = loadWallet(); grant(w, id); saveWallet(w); applyBack();
    return { ok: true, note: 'Thank you! It is yours.' };
  } catch (e) {
    const msg = String((e as { code?: string; message?: string })?.code ?? (e as Error)?.message ?? e);
    if (msg.includes('ALREADY_OWNED')) { await restorePurchases(true); return { ok: true, note: 'You already own it: restored.' }; }
    if (msg.includes('CANCEL')) return { ok: false, reason: 'Purchase cancelled.' };
    return { ok: false, reason: 'Google Play could not complete the purchase. Please try again.' };
  }
}

/** ask Google Play what this account owns and grant it here (at launch, and from the shop) */
export async function restorePurchases(quiet = false): Promise<Result> {
  if (!native) return { ok: false, reason: 'Purchases are made in the Android app from Google Play.' };
  try {
    try { await NativePurchases.restorePurchases(); } catch { /* fine: getPurchases still answers */ }
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.INAPP });
    const w = loadWallet();
    let n = 0;
    for (const p of purchases) {
      if (p.purchaseState && p.purchaseState !== '1') continue;
      if (grant(w, p.productIdentifier)) n++;
    }
    saveWallet(w); applyBack();
    return { ok: true, note: n ? 'Purchases restored.' : 'No purchases found for this Google account.' };
  } catch {
    return quiet ? { ok: false, reason: '' } : { ok: false, reason: 'Could not reach Google Play. Check the connection and try again.' };
  }
}
