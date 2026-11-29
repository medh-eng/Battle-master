/* The Daily March: same day, same march for everyone; a different day, a different seed; scores are kept per day. */
import { describe, expect, it } from 'vitest';
import { dailyRun, dayKey, daySeed, loadDaily, marchScore, recordDaily, type Store } from '../src/run/run';

const mem = (): Store => { const m = new Map<string, string>(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: k => { m.delete(k); } }; };

describe('the Daily March', () => {
  it('formats the day as YYYY-MM-DD', () => { expect(dayKey(new Date(2026, 10, 29))).toBe('2026-11-29'); });
  it('gives everyone the same march on the same day, and a new one tomorrow', () => {
    const a = dailyRun('2026-11-29'), b = dailyRun('2026-11-29'), c = dailyRun('2026-11-30');
    expect(a.seed).toBe(b.seed);
    expect(a.regiments.map(r => r.card)).toEqual(b.regiments.map(r => r.card));
    expect(daySeed('2026-11-29')).not.toBe(daySeed('2026-11-30'));
    expect(a.daily).toBe('2026-11-29');
    expect(c.seed).not.toBe(a.seed);
  });
  it('varies the starting regiments across days', () => {
    const sets = new Set(Array.from({ length: 30 }, (_, i) => dailyRun(`2026-12-${String(i + 1).padStart(2, '0')}`).regiments.slice(0, 2).map(r => r.card).sort().join('+')));
    expect(sets.size).toBeGreaterThan(3);
  });
  it('scores a march and keeps the best per day', () => {
    const st = mem();
    const s = dailyRun('2026-11-29');
    s.wins = 3; s.fort.hp = 12; s.gold = 4;
    expect(marchScore(s)).toBe(316);
    expect(recordDaily(s, st).best).toBe(true);
    s.wins = 1;
    const r2 = recordDaily(s, st);
    expect(r2.best).toBe(false);
    expect(r2.rec).toEqual({ day: '2026-11-29', best: 316, tries: 2 });
    expect(loadDaily('2026-11-30', st).tries).toBe(0);
  });
});
