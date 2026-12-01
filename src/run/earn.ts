/* ============================================================
   Battle Master — how the game earns, as plain rules (no DOM,
   no native calls). Ads between battles, one optional rewarded
   regroup, and cosmetic card backs. Every number is in
   src/data/earn.json. The native side (AdMob, Play Billing)
   lives in src/game/earn.ts and only asks these functions.
   ============================================================ */
import EARN from '../data/earn.json';
import { retry, type Meta, type Result, type RunState, type Store } from './run';

export const EARN_DATA = EARN;
export type Back = (typeof EARN.backs)[number];
export type Product = (typeof EARN.products)[number];
export const BACKS = EARN.backs as Back[];
export const PRODUCTS = EARN.products as Product[];
export const DEFAULT_BACK = BACKS.find(b => b.free)!.id;

/** what this device owns and chose, plus the ad clock. Purchases are restored from Google Play at launch. */
export interface Wallet {
  /** grants owned: 'no_ads' and back ids */
  owned: string[];
  /** the card back in use */
  back: string;
  /** battles won since the last between-battles ad */
  winsSinceAd: number;
  /** when the last ad closed (ms since 1970) */
  lastAdAt: number;
}
export const WALLET_KEY = 'bm.wallet.v1';

function store(): Store | null { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; } }
export function loadWallet(st: Store | null = store()): Wallet {
  try {
    const w = JSON.parse(st?.getItem(WALLET_KEY) || 'null');
    if (w) return { owned: Array.isArray(w.owned) ? w.owned : [], back: typeof w.back === 'string' ? w.back : DEFAULT_BACK, winsSinceAd: w.winsSinceAd | 0, lastAdAt: +w.lastAdAt || 0 };
  } catch { /* fresh */ }
  return { owned: [], back: DEFAULT_BACK, winsSinceAd: 0, lastAdAt: 0 };
}
export function saveWallet(w: Wallet, st: Store | null = store()): void { try { st?.setItem(WALLET_KEY, JSON.stringify(w)); } catch { /* blocked */ } }

/** add everything a product grants (a purchase or a restore) */
export function grant(w: Wallet, productId: string): boolean {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return false;
  w.owned = [...new Set([...w.owned, ...p.grants])];
  return true;
}
export const ownsProduct = (w: Wallet, productId: string): boolean => {
  const p = PRODUCTS.find(x => x.id === productId);
  return !!p && p.grants.every(g => w.owned.includes(g));
};
export const adFree = (w: Wallet): boolean => w.owned.includes('no_ads');

/* ---------------- card backs ---------------- */
/** a back is usable when it is free, bought, or earned (Victor's Copper: one march won at Fifth Bell) */
export function hasBack(w: Wallet, m: Meta, id: string): boolean {
  const b = BACKS.find(x => x.id === id);
  if (!b) return false;
  if (b.free) return true;
  if (b.unlock === 'victory') return m.victories > 0;
  return w.owned.includes(id);
}
/** the back to draw: the chosen one if still usable, else the default */
export function backInUse(w: Wallet, m: Meta): Back {
  const id = hasBack(w, m, w.back) ? w.back : DEFAULT_BACK;
  return BACKS.find(b => b.id === id)!;
}
export function chooseBack(w: Wallet, m: Meta, id: string): Result {
  if (!hasBack(w, m, id)) return { ok: false, reason: 'Not yours yet' };
  w.back = id;
  return { ok: true, note: `${BACKS.find(b => b.id === id)!.name} chosen.` };
}

/* ---------------- ads between battles ---------------- */
/** count a battle won; call once per victory */
export function noteWin(w: Wallet): void { w.winsSinceAd += 1; }

/**
 * Is a between-battles ad due now? Never for a player who bought No Ads, never in their
 * first march(es), only every Nth win, and never sooner than minSecondsBetween after the last.
 */
export function adDue(w: Wallet, m: Meta, now: number, a = EARN.ads): boolean {
  if (adFree(w)) return false;
  if (m.marches <= a.freeMarches) return false;
  if (w.winsSinceAd < a.interstitialEveryWins) return false;
  return now - w.lastAdAt >= a.minSecondsBetween * 1000;
}
/** an ad was shown (or tried): restart the count */
export function noteAd(w: Wallet, now: number): void { w.winsSinceAd = 0; w.lastAdAt = now; }

/* ---------------- the optional rewarded regroup ---------------- */
/** after a defeat with no second chance left: may the player watch an ad to regroup once more? */
export function canAdRetry(s: RunState, a = EARN.ads): boolean {
  return s.phase === 'lost' && s.retries <= 0 && !s.daily && (s.adRetries ?? 0) < a.rewardedRetriesPerMarch;
}
/** the ad was watched to the end: one more regroup, with a fresh deal */
export function adRetry(s: RunState): Result {
  if (!canAdRetry(s)) return { ok: false, reason: 'No regroup available' };
  s.adRetries = (s.adRetries ?? 0) + 1;
  s.retries += 1;
  s.chronicle.push('A bell-ringer rallies the march for one more attempt.');
  return retry(s);
}
