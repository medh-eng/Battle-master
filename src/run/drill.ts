/* ============================================================
   Battle Master — the Ford Drill: a coached first battle.
   A fixed deal at First Ford against a small, cautious force under
   Nera Vale, so every step of the coach (battle.ts) can count on the
   same cards: a Levy, a Swordsman to deploy in round 1, a Swift
   Light Rider and an Archer, and a Palisade guarding the enemy Fort.
   It is not part of a march: nothing carries on, nothing is lost.
   All numbers live in src/data/run.json under "drill".
   ============================================================ */
import { newGame } from '../engine/rules';
import type { GameState, Season } from '../engine/types';
import type { Scenario } from '../campaign/scenario';
import { DATA, RIVALS } from './run';

interface DrillData {
  rival: string; battlefield: string; weather: string; seed: number;
  playerFortHp: number; enemyFortHp: number;
  openingHand: string[]; playerDeck: string[]; enemyDeck: string[]; enemySupport: string[];
}
export const DRILL = (DATA as unknown as { drill: DrillData }).drill;

export function drillGame(seed = DRILL.seed): GameState {
  const r = RIVALS[DRILL.rival];
  return newGame({
    seed,
    player: { empire: 'neutral', deck: DRILL.playerDeck.slice(), hq: DRILL.playerFortHp, openingHand: DRILL.openingHand.slice(), faction: 'Your march', capital: 'Your wagon-fort' },
    enemy: { empire: 'neutral', deck: DRILL.enemyDeck.slice(), hq: DRILL.enemyFortHp, faction: r.name, capital: `${r.name}'s fort` },
    preset: { enemySupport: DRILL.enemySupport.slice() },
    aiLevel: 'easy',
    objective: { type: 'destroy' },
    scenarioId: 'bm_drill',
    scenarioName: 'The Ford Drill',
    rules: 'yuddh',
    season: DRILL.weather as Season,
    dharma: false
  });
}

/** `done(won)` is called by the Continue button on the end screen */
export function drillScenario(done: (won: boolean) => void): Scenario {
  const r = RIVALS[DRILL.rival];
  return {
    id: 'bm_drill',
    title: 'The Ford Drill',
    place: 'First Ford',
    year: 'Before the march',
    battlefield: DRILL.battlefield,
    briefing: `Before the march sets out, the sergeant takes you down to the ford. ${r.name} has lent a few of her soldiers and a Palisade to play the enemy.\n\nThe sergeant will show you the board one step at a time. Nothing here carries on to the march: win or lose, you keep everything.`,
    objective: `Break ${r.name}'s Fort. The sergeant will tell you how.`,
    heroCard: 'sword4',
    defeatCard: 'sword4',
    enemyName: r.name,
    durgArt: ['fort_wagon', `r_${DRILL.rival}`],
    winText: turn => `The ford is yours in round ${turn}. "That will do," says the sergeant. "Now muster your march."`,
    loseText: '"Better here than on the road," says the sergeant. You can try the drill again from the title screen at any time.',
    goLabel: 'Begin the drill',
    playerDeck: DRILL.playerDeck,
    enemyDeck: DRILL.enemyDeck,
    extraArt: [...DRILL.enemySupport, 'sword4'],
    fixedSeed: DRILL.seed,
    coached: true,
    game: drillGame,
    run: { finish: won => done(won) }
  };
}
