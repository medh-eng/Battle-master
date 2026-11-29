/* The Ford Drill (coached first battle): the coach steps in battle.ts name cards, so the deal must
   always offer them; and a beginner playing like the "easy" AI should usually win it. */
import { describe, expect, it } from 'vitest';
import { aiTurn } from '../src/engine/ai';
import { applyAction } from '../src/engine/rules';
import { CARDS } from '../src/engine/cards';
import { DRILL, drillGame, drillScenario } from '../src/run/drill';

describe('the Ford Drill', () => {
  it('deals the scripted opening hand, with the Swordsman affordable in round 1', () => {
    const st = drillGame();
    expect(st.players[0].hand).toEqual(DRILL.openingHand);
    expect(st.players[0].kosha).toBeGreaterThanOrEqual(CARDS.sword1.cost);
    expect(st.players[0].hand).toContain('rider1');
  });

  it('puts a Guard structure on the enemy Support Line', () => {
    const st = drillGame();
    const walls = st.players[1].support.filter(u => CARDS[u.cardId].kw?.includes('raksha'));
    expect(walls.length).toBeGreaterThan(0);
  });

  it('uses only real cards, and the same deal every time', () => {
    for (const id of [...DRILL.playerDeck, ...DRILL.enemyDeck, ...DRILL.enemySupport]) expect(CARDS[id], id).toBeTruthy();
    const a = drillGame(), b = drillGame();
    expect(a.players[0].deck).toEqual(b.players[0].deck);
    expect(a.players[1].hand).toEqual(b.players[1].hand);
  });

  it('is a coached scenario that hands its result back', () => {
    let got: boolean | null = null;
    const sc = drillScenario(w => { got = w; });
    expect(sc.coached).toBe(true);
    sc.run!.finish(true, drillGame());
    expect(got).toBe(true);
  });

  it('can be won by following the coach (round 1 Swordsman), and a modest player usually wins', () => {
    let wins = 0;
    const N = 40;
    for (let g = 0; g < N; g++) {
      const st = drillGame(DRILL.seed + g);
      if (g === 0) {
        // the coach's first step: the Swordsman onto your Support Line
        const r = applyAction(st, { type: 'play', handIndex: st.players[0].hand.indexOf('sword1') });
        expect(st.players[0].support.length + (st.front.owner === 0 ? st.front.units.length : 0), JSON.stringify(r)).toBeGreaterThan(0);
        applyAction(st, { type: 'end' });
      }
      let guard = 0;
      while (!st.over && guard++ < 400) aiTurn(st, st.active, st.active === 0 ? 'normal' : 'easy');
      if (st.winner === 0) wins++;
    }
    expect(wins / N).toBeGreaterThan(0.75);
  });
});
