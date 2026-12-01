/* Phase 3 content (1 Dec 2026): commander styles and signature tactics, the two new elite commanders,
   three new tactics, and the sharper AI at elite and final stops. */
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/engine/cards';
import { applyAction, newGame } from '../src/engine/rules';
import { aiTurn } from '../src/engine/ai';
import { DATA, RIVALS, ROUTE, cardOf, familiesOf, isLevy, newRun, rewardById, rivalArmy, type RouteNode } from '../src/run/run';
import { runBattleGame } from '../src/run/battle';

const node = (rival: string, stop: number): RouteNode => ({ ...ROUTE[stop][0], rival });
const armyAt = (rival: string, stop: number, budget: number) => { const s = newRun(['sword', 'bow'], 5); s.stop = stop; s.budget = budget; return rivalArmy(s, node(rival, stop)); };

describe('commanders', () => {
  it('the two new elites are forks at the fourth and sixth stops', () => {
    expect(ROUTE[3].map(n => n.rival)).toEqual(['anvil', 'harrow']);
    expect(ROUTE[5].map(n => n.rival)).toEqual(['silas', 'ysolde']);
    [...ROUTE[3], ...ROUTE[5]].forEach(n => expect(n.kind).toBe('elite'));
    ['harrow', 'ysolde'].forEach(id => expect(CARDS[RIVALS[id].hero], id).toBeTruthy());
  });
  it('a drillmaster buys stars before forms; a swarm commander fields a third family', () => {
    const drill = armyAt('harrow', 2, 10), steady = armyAt('sella', 2, 10);
    const stars = (a: typeof drill) => a.regiments.filter(r => !isLevy(r)).reduce((n, r) => n + r.stars - 1, 0);
    expect(stars(drill)).toBeGreaterThan(stars(steady));
    const swarm = armyAt('ysolde', 1, 9);
    expect(new Set(swarm.regiments.flatMap(familiesOf).filter(f => f !== 'levy')).size).toBeGreaterThanOrEqual(3);
    expect(swarm.regiments.every(r => (cardOf(r).form ?? 1) >= 1)).toBe(true);
  });
  it('a commander brings its own tactics first', () => {
    for (const [id, rv] of Object.entries(RIVALS)) {
      const a = armyAt(id, 2, 18);
      const bonus = a.tactics.slice(DATA.start.tactics.length);
      const own = (rv.tactics ?? []).slice(0, 2);
      expect(bonus.slice(0, own.length), id).toEqual(own);
      expect(bonus).toHaveLength(2);
    }
  });
});

describe('new tactics', () => {
  const game = (card: string, enemy: string[], mine: string[] = []) => {
    const st = newGame({ seed: 3, player: { empire: 'neutral', deck: [card, ...Array(20).fill('sword1')], hq: 20, faction: 'You', openingHand: [card] }, enemy: { empire: 'neutral', deck: Array(20).fill('sword1'), hq: 20, faction: 'Them' }, preset: { playerSupport: mine, enemySupport: enemy }, rules: 'yuddh', dharma: false });
    st.players[0].kosha = 9;
    return st;
  };
  it('Crossbow Bolt deals 4 to one enemy', () => {
    const st = game('t_crossbow', ['sword3']);
    const t = st.players[1].support[0];
    const hp = t.hp;
    applyAction(st, { type: 'play', handIndex: 0, target: { kind: 'unit', owner: 1, uid: t.uid } });
    const after = st.players[1].support.find(u => u.uid === t.uid);
    expect(after ? hp - after.hp : hp).toBeGreaterThanOrEqual(Math.min(4, hp));
  });
  it('Rockfall hits every enemy unit for 1; Rally heals 2 and adds +1 attack', () => {
    const st = game('t_rockfall', ['sword3', 'bow2']);
    const before = st.players[1].support.map(u => u.hp);
    expect(applyAction(st, { type: 'play', handIndex: 0 }).ok).toBe(true);
    st.players[1].support.forEach((u, i) => expect(u.hp).toBe(before[i] - 1));
    const r = game('t_rally', [], ['sword3']);
    const u = r.players[0].support[0]; u.hp -= 2; const atk = u.atk;
    expect(applyAction(r, { type: 'play', handIndex: 0 }).ok).toBe(true);
    expect(u.hp).toBe(u.maxHp); expect(u.atk).toBe(atk + 1);
  });
  it('all three are spoils of war', () => {
    ['t_crossbow', 't_rockfall', 't_rally'].forEach(id => expect(rewardById(`card:${id}`)?.value, id).toBeGreaterThan(0));
  });
});

describe('a sharper commander at elite and final stops', () => {
  it('duels use the plain AI; elites and the final plan some turns with the search AI', () => {
    const s = newRun(['sword', 'bow'], 5);
    const at = (stop: number) => { s.stop = stop; s.node = ROUTE[stop][0].id; s.budget = stop * 9; return runBattleGame(s, rivalArmy(s, ROUTE[stop][0]), 1); };
    expect(at(1).searchShare).toBe(0);
    expect(at(3).searchShare).toBe(DATA.ai.elite);
    expect(at(6).searchShare).toBe(DATA.ai.final);
  });
  it('the share draw is a fixed function of seed and turn (a resumed battle replays it)', () => {
    const s = newRun(['sword', 'bow'], 5); s.stop = 3; s.node = ROUTE[3][0].id; s.budget = 27;
    const play = () => { const st = runBattleGame(s, rivalArmy(s, ROUTE[3][0]), 77); let g = 0; while (!st.over && g++ < 60) aiTurn(st, st.active); return [st.turn, st.winner, st.players[0].hq.hp, st.players[1].hq.hp]; };
    expect(play()).toEqual(play());
  }, 60000);
});
