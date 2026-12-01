/* Earning rules: when a between-battles ad is due, the rewarded regroup, purchases and card backs. */
import { describe, expect, it } from 'vitest';
import { beginBattle, dailyRun, finishBattle, newRun, type Meta } from '../src/run/run';
import {
  BACKS, DEFAULT_BACK, EARN_DATA, PRODUCTS, adDue, adFree, adRetry, backInUse, canAdRetry, chooseBack, grant, hasBack,
  loadWallet, noteAd, noteWin, ownsProduct, saveWallet
} from '../src/run/earn';

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }; };
const meta = (o: Partial<Meta> = {}): Meta => ({ marches: 3, victories: 0, bestStop: 0, discovered: [], tutorial: true, drill: true, ...o });
const A = EARN_DATA.ads;
const MIN = A.minSecondsBetween * 1000;

describe('ads between battles', () => {
  it('waits for the set number of wins and the minimum gap', () => {
    const w = loadWallet(mem());
    const t = 10 * MIN;
    expect(adDue(w, meta(), t)).toBe(false);
    for (let i = 0; i < A.interstitialEveryWins; i++) noteWin(w);
    expect(adDue(w, meta(), t)).toBe(true);
    noteAd(w, t);
    expect(w.winsSinceAd).toBe(0);
    for (let i = 0; i < A.interstitialEveryWins; i++) noteWin(w);
    expect(adDue(w, meta(), t + MIN - 1000)).toBe(false);
    expect(adDue(w, meta(), t + MIN)).toBe(true);
  });
  it('never in the first march(es), never after No Ads', () => {
    const w = loadWallet(mem());
    for (let i = 0; i < 9; i++) noteWin(w);
    expect(adDue(w, meta({ marches: A.freeMarches }), 1e13)).toBe(false);
    expect(adDue(w, meta({ marches: A.freeMarches + 1 }), 1e13)).toBe(true);
    grant(w, 'no_ads');
    expect(adFree(w)).toBe(true);
    expect(adDue(w, meta(), 1e13)).toBe(false);
  });
  it('uses Google test ad units until Pon switches testMode off', () => {
    if (A.testMode) expect(A.interstitial.startsWith('ca-app-pub-3940256099942544/')).toBe(true);
  });
});

describe('the rewarded regroup', () => {
  const lostWithoutChances = () => {
    const s = newRun(['sword', 'bow'], 7);
    beginBattle(s);
    s.retries = 0;
    finishBattle(s, false, 0);
    return s;
  };
  it('is offered once per march after the last second chance, with a fresh deal', () => {
    const s = lostWithoutChances();
    const seedBefore = s.battleSeed;
    expect(canAdRetry(s)).toBe(true);
    const r = adRetry(s);
    expect(r.ok).toBe(true);
    expect(s.phase).toBe('battle');
    expect(s.retries).toBe(0);
    expect(s.battleSeed).not.toBe(seedBefore);
    finishBattle(s, false, 0);
    expect(canAdRetry(s)).toBe(A.rewardedRetriesPerMarch > 1);
  });
  it('is not offered while a free second chance remains, nor in the Daily March', () => {
    const s = newRun(['sword', 'bow'], 3); beginBattle(s); finishBattle(s, false, 0);
    expect(s.retries).toBeGreaterThan(0);
    expect(canAdRetry(s)).toBe(false);
    const d = dailyRun(); beginBattle(d); d.retries = 0; finishBattle(d, false, 0);
    expect(canAdRetry(d)).toBe(false);
    expect(adRetry(d).ok).toBe(false);
  });
});

describe('purchases and card backs', () => {
  it('a product grants everything it lists; Supporter covers the other two', () => {
    const w = loadWallet(mem());
    expect(grant(w, 'nope')).toBe(false);
    grant(w, 'supporter');
    for (const p of PRODUCTS) expect(ownsProduct(w, p.id)).toBe(true);
  });
  it('only usable backs can be chosen; Victor\'s Copper needs a march won', () => {
    const w = loadWallet(mem());
    expect(backInUse(w, meta()).id).toBe(DEFAULT_BACK);
    expect(chooseBack(w, meta(), 'back_crimson').ok).toBe(false);
    expect(hasBack(w, meta(), 'back_victor')).toBe(false);
    expect(chooseBack(w, meta({ victories: 1 }), 'back_victor').ok).toBe(true);
    // a fresh start forgets the victory: the back falls back to the default without losing the choice
    expect(backInUse(w, meta()).id).toBe(DEFAULT_BACK);
    grant(w, 'card_backs');
    expect(chooseBack(w, meta(), 'back_night').ok).toBe(true);
    expect(backInUse(w, meta()).id).toBe('back_night');
    expect(hasBack(w, meta(), 'back_gilt')).toBe(false);
  });
  it('every sold back exists, and the wallet survives a save', () => {
    const ids = new Set(BACKS.map(b => b.id));
    PRODUCTS.flatMap(p => p.grants).filter(g => g !== 'no_ads').forEach(g => expect(ids.has(g)).toBe(true));
    const st = mem();
    const w = loadWallet(st); grant(w, 'no_ads'); w.back = 'back_ember'; noteWin(w); saveWallet(w, st);
    expect(loadWallet(st)).toMatchObject({ owned: ['no_ads'], back: 'back_ember', winsSinceAd: 1 });
  });
});
