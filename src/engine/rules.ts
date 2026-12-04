/* ============================================================
   YUDDH — rules: board state, legality, actions, events.
   Ported line-for-line from the prototype engine; the golden
   trace test proves the two produce identical games.
   ============================================================ */
import { CARDS, CARD_LIST, EMPIRES } from './cards';
import { RULES } from '../data';
import type {
  Action, CardDef, Check, EmpireId, GameEvent, GameState, Line, NewGameOptions,
  Player, PlayerIndex, SideConfig, Target, Unit, YantraTrigger
} from './types';

/* ---------------- helpers ---------------- */
export function rngFactory(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildDeck(empire: EmpireId, ally: EmpireId): string[] {
  const deck: string[] = [];
  CARD_LIST.filter(c => c.empire === empire).forEach(c => { deck.push(c.id); deck.push(c.id); });
  CARD_LIST.filter(c => c.empire === ally).forEach(c => deck.push(c.id));
  CARD_LIST.filter(c => c.empire === 'neutral').forEach(c => deck.push(c.id));
  return deck;
}

export const other = (p: PlayerIndex): PlayerIndex => (1 - p) as PlayerIndex;

/** units taking up one of the four places on a Support Line (fort structures stand behind it and take none) */
export const lineCount = (p: Player): number => p.support.filter(u => !u.kw.includes('fort')).length;

function log(st: GameState, msg: string, side?: number): void {
  st.log.push({ turn: st.turn, msg, side: side === undefined ? st.active : side });
  if (st.log.length > 240) st.log.shift();
}

export function pushEvent(st: GameState, e: GameEvent): void {
  if (!st.events) st.events = [];
  st.events.push(e);
}

export function drainEvents(st: GameState): GameEvent[] {
  const e = st.events || [];
  st.events = [];
  return e;
}

function makeUnit(st: GameState, cardId: string, owner: PlayerIndex): Unit {
  const c = CARDS[cardId];
  const u: Unit = {
    uid: st.nextUid++, cardId, name: c.name, sub: c.sub, glyph: c.glyph, empire: c.empire,
    atk: c.atk ?? 0, hp: c.hp ?? 0, maxHp: c.hp ?? 0, op: c.op ?? 0, range: c.range ?? 'melee',
    kw: (c.kw || []).slice(), owner,
    canAct: false, moved: false, attacked: false, smokeBroken: false
  };
  const lvl = (st.players[owner].upgrades && st.players[owner].upgrades[cardId]) || 0;
  if (lvl) { u.atk += lvl; u.hp += lvl; u.maxHp += lvl; u.upgraded = lvl; }
  const emp = st.players[owner].empire;
  if (emp === 'rajput' && u.kw.includes('veg')) u.atk += 1;
  if (emp === 'chola' && u.range === 'ranged') u.atk += 1;
  if (emp === 'chalukya' && u.kw.includes('raksha')) u.atk += 1;
  return u;
}

function makePlayer(st: GameState, side: 'p0' | 'p1', cfg: SideConfig): Player {
  const empire = cfg.empire, ally = cfg.ally || 'neutral';
  const emp = EMPIRES[empire];
  const baseHq = cfg.hq || (empire === 'chalukya' ? 28 : 24);
  const deckList = cfg.deck && cfg.deck.length ? cfg.deck.slice() : buildDeck(empire, ally);
  return {
    side, empire, ally,
    faction: cfg.faction || emp.name,
    hq: { name: cfg.capital || emp.capital, hp: Math.min(baseHq, cfg.hqHp ?? baseHq), maxHp: baseHq, thorns: cfg.hqThorns || 0 },
    kosha: 1, maxKosha: cfg.startKosha || 1,
    deck: shuffle(deckList, st.rng),
    hand: [], discard: [],
    support: [], yantras: [], fatigue: 0,
    upgrades: cfg.upgrades || {},
    drawBonus: cfg.drawBonus || 0,
    counters: { ordersPlayed: 0, unitsThisTurn: 0 }
  };
}

function draw(st: GameState, pIdx: PlayerIndex, n?: number): void {
  const p = st.players[pIdx];
  for (let i = 0; i < (n || 1); i++) {
    if (p.deck.length === 0) {
      p.fatigue += 1;
      p.hq.hp -= p.fatigue;
      log(st, `Deck exhausted — ${p.faction} takes ${p.fatigue} attrition damage.`, pIdx);
      pushEvent(st, { t: 'attrition', owner: pIdx, dmg: p.fatigue, fatigue: p.fatigue });
      checkDeath(st);
      continue;
    }
    if (p.hand.length >= 10) { p.discard.push(p.deck.pop()!); continue; }
    p.hand.push(p.deck.pop()!);
  }
}

function checkDeath(st: GameState): void {
  if (st.over) return;
  const a = st.players[0].hq.hp <= 0;
  const b = st.players[1].hq.hp <= 0;
  if (!a && !b) return;
  st.over = true;
  if (a && b) st.winner = null;
  else st.winner = a ? 1 : 0;
  st.winReason = a && b ? 'both' : 'destroy';
  log(st, st.winner === null ? 'Both forts fall. A draw.' : `${st.players[st.winner].faction} wins the war.`, st.winner === null ? 0 : st.winner);
}

export function findUnit(st: GameState, owner: PlayerIndex, uid: number): { unit: Unit; line: Line } | null {
  const p = st.players[owner];
  let u = p.support.find(x => x.uid === uid);
  if (u) return { unit: u, line: 'support' };
  if (st.front.owner === owner) {
    u = st.front.units.find(x => x.uid === uid);
    if (u) return { unit: u, line: 'front' };
  }
  return null;
}

export function allUnits(st: GameState, owner: PlayerIndex): { unit: Unit; line: Line }[] {
  const out = st.players[owner].support.map(u => ({ unit: u, line: 'support' as Line }));
  if (st.front.owner === owner) st.front.units.forEach(u => out.push({ unit: u, line: 'front' }));
  return out;
}

function destroyUnit(st: GameState, owner: PlayerIndex, uid: number): void {
  const p = st.players[owner];
  let idx = p.support.findIndex(x => x.uid === uid);
  if (idx >= 0) {
    const [u] = p.support.splice(idx, 1);
    p.discard.push(u.cardId);
    log(st, `${u.name} is destroyed.`, owner);
  } else if (st.front.owner === owner) {
    idx = st.front.units.findIndex(x => x.uid === uid);
    if (idx >= 0) {
      const [u] = st.front.units.splice(idx, 1);
      p.discard.push(u.cardId);
      log(st, `${u.name} falls on the Front Line.`, owner);
      if (st.front.units.length === 0) st.front.owner = null;
    }
  }
}

function damageUnit(st: GameState, owner: PlayerIndex, uid: number, amount: number): void {
  const f = findUnit(st, owner, uid);
  if (!f) return;
  const before = f.unit.hp;
  f.unit.hp -= amount;
  if (f.unit.hp <= 0) destroyUnit(st, owner, uid);
  else checkRout(st, f.unit, before);
}

/* ---------------- Morale and rout ----------------
   Yuddh rules. A blow that leaves a unit at or below a third of its health (rounded up),
   when it was above that line before, breaks it: it flees to the Support Line and takes no
   action in its owner's next turn, then rallies. A routed unit strikes no counter-blow, and
   destroying one earns no Dharma (cutting down a fleeing man is no fair fight). Never
   routed: Guard shield-walls, Legendary Warriors, Champion (twice-honoured) units, and
   every unit of an army whose standard-bearer still stands, and every unit of an army at full Dharma. */
const MORALE = RULES.morale;
/** the health at or below which a blow breaks this unit */
export const routLine = (u: { maxHp: number }): number => Math.ceil(u.maxHp / MORALE.lineDivisor);
export function isSteadfast(st: GameState, u: Unit): boolean {
  if (u.kw.some(k => MORALE.steadfastKeywords.has(k))) return true;
  if (MORALE.steadfastClasses.has(CARDS[u.cardId]?.sub ?? '')) return true;
  if ((u.rank ?? 0) >= MORALE.steadfastRank) return true;
  // the army of a Dharma Yuddha believes in its cause
  if (dharmaOf(st.players[u.owner]) >= DHARMA_MAX) return true;
  return allUnits(st, u.owner).some(x => MORALE.rallyCards.has(x.unit.cardId));
}
/** would a blow that leaves `u` with `hpAfter` (from `hpBefore`) break it? */
export function wouldRout(st: GameState, u: Unit, hpBefore: number, hpAfter: number): boolean {
  if (st.rules !== 'yuddh' || u.routed || hpAfter <= 0) return false;
  const line = routLine(u);
  return hpBefore > line && hpAfter <= line && !isSteadfast(st, u);
}
function checkRout(st: GameState, u: Unit, hpBefore: number): void {
  if (!wouldRout(st, u, hpBefore, u.hp)) return;
  const owner = u.owner, p = st.players[owner];
  u.routed = 1;
  u.canAct = false;
  let fled = false;
  const fi = st.front.owner === owner ? st.front.units.indexOf(u) : -1;
  if (fi >= 0 && lineCount(p) < 4) {
    st.front.units.splice(fi, 1);
    p.support.push(u);
    if (st.front.units.length === 0) st.front.owner = null;
    fled = true;
  }
  log(st, fled ? `${u.name} breaks and flees to the Support Line.` : `${u.name} breaks, but has nowhere to flee.`, owner);
  pushEvent(st, { t: 'rout', owner, uid: u.uid, fled });
}

function damageAll(st: GameState, owner: PlayerIndex, amount: number): void {
  allUnits(st, owner).slice().forEach(x => damageUnit(st, owner, x.unit.uid, amount));
}

function damageHQ(st: GameState, owner: PlayerIndex, amount: number): void {
  const p = st.players[owner];
  p.hq.hp -= amount;
  log(st, `${p.faction}'s Fort takes ${amount} damage.`, owner);
  checkDeath(st);
}

export function koshaCost(st: GameState, owner: PlayerIndex, card: CardDef): number {
  let c = card.cost;
  const pl = st.players[owner];
  const lvl = (pl.upgrades && pl.upgrades[card.id]) || 0;
  if (card.type !== 'unit' && lvl) c = Math.max(1, c - lvl);
  if (card.type === 'unit' && card.cost >= 3 && pl.empire === 'maurya' && (pl.counters.unitsThisTurn || 0) === 0) c = c - 1;
  if (st.rules === 'yuddh' && card.type !== 'unit' && dharmaOf(pl) <= -DHARMA_MAX) c = Math.max(0, c - 1);
  return c;
}

/* ---------------- Dharma–Kuta ----------------
   Yuddh rules. Fighting face to face (a melee unit destroying an enemy in its own attack)
   moves a side toward Dharma; hidden traps, poison and spies toward Kuta. At +3 (Dharma
   Yuddha) the army's blows on the enemy Fort strike 1 harder; at −3 (Kuta Yuddha) its
   orders and Traps cost 1 less. The meter can swing back and forth all battle. */
export const DHARMA_MAX = RULES.dharmaMax;
const KUTA_CARDS = RULES.kutaCards;
export const dharmaOf = (p: Player): number => p.dharma ?? 0;
function shiftDharma(st: GameState, idx: PlayerIndex, delta: number, why: string): void {
  if (st.rules !== 'yuddh' || st.noDharma) return;
  const p = st.players[idx];
  const v = Math.max(-DHARMA_MAX, Math.min(DHARMA_MAX, dharmaOf(p) + delta));
  if (v === dharmaOf(p)) return;
  p.dharma = v;
  if (v === DHARMA_MAX && delta > 0) log(st, `${p.faction} fights a Dharma Yuddha: its blows on the Fort strike harder.`, idx);
  if (v === -DHARMA_MAX && delta < 0) log(st, `${p.faction} wages a Kuta Yuddha: its orders and Traps cost less.`, idx);
  pushEvent(st, { t: 'dharma', owner: idx, value: v, delta, why });
}

/* ---------------- game creation ---------------- */
export function newGame(opts: NewGameOptions): GameState {
  const st = {
    seed: opts.seed === undefined ? 1 : opts.seed,
    turn: 1, active: 0, over: false, winner: null, winReason: null,
    log: [], nextUid: 1, events: [],
    front: { owner: null, units: [] },
    players: [] as unknown as [Player, Player],
    aiLevel: opts.aiLevel || 'normal',
    searchShare: opts.searchShare || 0,
    objective: opts.objective || { type: 'destroy' },
    scenarioId: opts.scenarioId || null,
    scenarioName: opts.scenarioName || null,
    rules: opts.rules || 'classic',
    season: opts.rules === 'yuddh' ? opts.season || 'sharad' : undefined,
    noDharma: opts.dharma === false ? true : undefined,
    rng: () => 0
  } as GameState;
  st.rng = rngFactory(st.seed);
  (st.players as Player[]).push(makePlayer(st, 'p0', opts.player));
  (st.players as Player[]).push(makePlayer(st, 'p1', opts.enemy));

  const preset = opts.preset || {};
  (preset.enemyFront || []).forEach(cardId => {
    const u = makeUnit(st, cardId, 1);
    u.canAct = true;
    st.front.units.push(u);
  });
  if (st.front.units.length) st.front.owner = 1;
  (preset.playerFront || []).forEach(cardId => {
    if (st.front.owner !== null) return;
    const u = makeUnit(st, cardId, 0);
    u.canAct = true;
    st.front.units.push(u);
    st.front.owner = 0;
  });
  (preset.enemySupport || []).forEach(cardId => { const u = makeUnit(st, cardId, 1); u.canAct = true; st.players[1].support.push(u); });
  (preset.playerSupport || []).forEach(cardId => { const u = makeUnit(st, cardId, 0); u.canAct = true; st.players[0].support.push(u); });

  draw(st, 0, opts.player.handSize || 4);
  draw(st, 1, opts.enemy.handSize || 4);
  if (opts.player.openingHand && opts.player.openingHand.length) {
    const p0 = st.players[0];
    const wanted = opts.player.openingHand.slice();
    // put the randomly drawn cards back, then take the scripted ones out
    p0.deck.push(...p0.hand);
    shuffle(p0.deck, st.rng);
    wanted.forEach(cid => {
      const i = p0.deck.indexOf(cid);
      if (i >= 0) p0.deck.splice(i, 1);
    });
    p0.hand = wanted;
  }
  startTurn(st, 0, true);
  log(st, 'The war begins.', 0);
  return st;
}

function startTurn(st: GameState, idx: PlayerIndex, first?: boolean): void {
  if (st.over) return;
  const p = st.players[idx];
  st.active = idx;
  p.maxKosha = Math.min(12, p.maxKosha + 1);
  p.kosha = p.maxKosha;
  // Hemanta: the harvest is in, and every treasury holds one more
  if (st.rules === 'yuddh' && st.season === 'hemanta') p.kosha += 1;
  // army surgeons tend the most wounded
  if (st.rules === 'yuddh') {
    allUnits(st, idx).filter(x => x.unit.cardId === 'm_shalya_vaidya').forEach(sv => {
      const hurt = allUnits(st, idx).map(x => x.unit).filter(u => u.hp < u.maxHp).sort((a, b) => (b.maxHp - b.hp) - (a.maxHp - a.hp))[0];
      if (!hurt) return;
      const amount = Math.min(2, hurt.maxHp - hurt.hp);
      hurt.hp += amount;
      log(st, `${sv.unit.name} tends ${hurt.name} (+${amount}).`, idx);
      pushEvent(st, { t: 'heal', owner: idx, uid: hurt.uid, amount, by: sv.unit.uid });
    });
  }
  p.counters.unitsThisTurn = 0;
  p.counters.mantraThisTurn = false;
  allUnits(st, idx).forEach(x => {
    x.unit.canAct = true;
    x.unit.moved = false;
    x.unit.attacked = false;
    // a routed unit loses this turn, and rallies at the start of the next
    if (x.unit.routed === 2) {
      delete x.unit.routed;
      log(st, `${x.unit.name} rallies.`, idx);
      pushEvent(st, { t: 'rally', owner: idx, uid: x.unit.uid });
    } else if (x.unit.routed === 1) {
      x.unit.routed = 2;
      x.unit.canAct = false;
    }
  });
  if (!first) draw(st, idx, 1 + (p.drawBonus || 0));
  log(st, `${p.faction} — turn begins.`, idx);

  // clock objectives, checked when a new round begins
  const o = st.objective;
  if (idx === 0 && o.turns && st.turn > o.turns) {
    if (o.type === 'survive') {
      st.over = true; st.winner = 0; st.winReason = 'survive';
      log(st, 'The enemy host disperses. The line held.', 0);
    } else if (o.type === 'deadline') {
      st.over = true; st.winner = 1; st.winReason = 'deadline';
      log(st, 'Reinforcements arrive. The moment has passed.', 1);
    }
  }
}

/* ---------- Trap resolution ---------- */
function fireYantra(st: GameState, owner: PlayerIndex, trigger: YantraTrigger): { card: CardDef; power: number } | null {
  const p = st.players[owner];
  if (!p || !p.yantras || !p.yantras.length) return null;
  const idx = p.yantras.findIndex(y => {
    const c = CARDS[y.cardId];
    return c && c.trigger === trigger;
  });
  if (idx < 0) return null;
  const [y] = p.yantras.splice(idx, 1);
  const c = CARDS[y.cardId];
  p.discard.push(y.cardId);
  log(st, `${p.faction} springs a ${c.name}.`, owner);
  pushEvent(st, { t: 'yantra', owner, cardId: y.cardId });
  return { card: c, power: c.power || 0 };
}

/* ---------------- legality ---------------- */
const hasGuard = (list: Unit[]) => list.some(u => u.kw.includes('raksha'));

/** promotion: ranks a unit can earn by destroying enemies (Yuddh rules) */
export const MAX_RANK = RULES.ranks.length - 1;

/** the four seasons a Yuddh battle can be fought in, and what each changes */
/** the damage a unit deals when it strikes (Grishma haze blunts archers) */
export function strikeDamage(st: GameState, a: Unit, target?: { cardId: string }): number {
  if (st.rules !== 'yuddh') return a.atk;
  let d = a.atk;
  // a standard-bearer's morale: +1 for his comrades on the Front Line
  if (a.cardId !== 'm_raja_dhwaja' && st.front.units.includes(a)
    && allUnits(st, a.owner).some(x => x.unit.cardId === 'm_raja_dhwaja')) d += 1;
  if (st.season === 'grishma' && a.range === 'ranged') d = Math.max(Math.min(1, d), d - 1);
  if (target && isElephant(target)) d += CARDS[a.cardId]?.vsElephant ?? 0;
  return d;
}

export const SEASONS = RULES.seasons;
export const RANK_NAMES = RULES.ranks;

/** unit classes fast enough to advance and strike in the same turn (Yuddh rules) */
const CHARGE_CLASSES = RULES.chargeClasses;
export const canCharge = (u: { cardId: string }): boolean => CHARGE_CLASSES.has(CARDS[u.cardId]?.sub ?? '');
export const isElephant = (u: { cardId: string }): boolean => /Elephant/.test(CARDS[u.cardId]?.sub ?? '');

export function canAttack(st: GameState, pIdx: PlayerIndex, attackerUid: number, target: Target): Check {
  if (st.over) return { ok: false, reason: 'Game over' };
  if (pIdx !== st.active) return { ok: false, reason: 'Not your turn' };
  const p = st.players[pIdx];
  const found = findUnit(st, pIdx, attackerUid);
  if (!found) return { ok: false, reason: 'No such unit' };
  const a = found.unit;
  if (a.kw.includes('fort') && (a.range !== 'ranged' || a.atk <= 0)) return { ok: false, reason: 'Walls hold; they do not attack' };
  if (!a.canAct || a.attacked) return { ok: false, reason: 'Already acted' };
  const yuddh = st.rules === 'yuddh';
  if (yuddh && a.moved && !canCharge(a) && a.surge !== st.turn) return { ok: false, reason: 'It advanced this turn; only cavalry and chariots can charge straight in' };
  if (yuddh && a.moved && st.season === 'varsha') return { ok: false, reason: 'Monsoon mud: no unit can advance and charge in the same turn' };
  if (p.kosha < a.op) return { ok: false, reason: 'Not enough Supply' };
  const fromSupport = found.line === 'support';

  if (target.kind === 'hq') {
    if (target.owner === pIdx) return { ok: false, reason: 'Own capital' };
    if (fromSupport) return { ok: false, reason: 'Only from the Front Line' };
    if (st.front.owner !== pIdx) return { ok: false, reason: 'You do not hold the Front Line' };
    // classic rules: Guard guards protect units only. Yuddh rules: a Guard on the defender's
    // Support Line stands before the Fort and must fall first.
    if (yuddh && hasGuard(st.players[target.owner].support)) return { ok: false, reason: 'A Guard unit guards the Fort; strike it first' };
    return { ok: true };
  }

  if (target.owner === pIdx) return { ok: false, reason: 'Friendly unit' };
  const f = findUnit(st, target.owner, target.uid);
  if (!f) return { ok: false, reason: 'No such target' };
  if (f.unit.kw.includes('dhuan') && !f.unit.smokeBroken) return { ok: false, reason: 'Hidden by Smoke' };
  if (fromSupport && f.line !== 'front') return { ok: false, reason: 'From your Support Line you can only strike the Front Line' };

  const sameLine = f.line === 'front' ? st.front.units : st.players[target.owner].support;
  if (hasGuard(sameLine) && !f.unit.kw.includes('raksha')) return { ok: false, reason: 'A Guard unit shields this one' };
  return { ok: true };
}

export function canMove(st: GameState, pIdx: PlayerIndex, uid: number): Check {
  if (st.over) return { ok: false, reason: 'Game over' };
  if (pIdx !== st.active) return { ok: false, reason: 'Not your turn' };
  const p = st.players[pIdx];
  const found = findUnit(st, pIdx, uid);
  if (!found || found.line !== 'support') return { ok: false, reason: 'Only from the Support Line' };
  const u = found.unit;
  if (u.kw.includes('fort')) return { ok: false, reason: 'A fort structure cannot leave the Support Line' };
  if (!u.canAct || u.moved) return { ok: false, reason: 'Already acted' };
  if (st.rules === 'yuddh' && u.attacked) return { ok: false, reason: 'It has already attacked this turn' };
  if (p.kosha < u.op) return { ok: false, reason: 'Not enough Supply' };
  if (st.front.owner !== null && st.front.owner !== pIdx) return { ok: false, reason: 'The enemy holds the Front Line' };
  if (st.front.units.length >= 4) return { ok: false, reason: 'The Front Line is full' };
  return { ok: true };
}

export function canPlay(st: GameState, pIdx: PlayerIndex, handIdx: number, target?: Target | null): Check {
  if (st.over) return { ok: false, reason: 'Game over' };
  if (pIdx !== st.active) return { ok: false, reason: 'Not your turn' };
  const p = st.players[pIdx];
  const cardId = p.hand[handIdx];
  if (!cardId) return { ok: false, reason: 'No such card' };
  const c = CARDS[cardId];
  if (p.kosha < koshaCost(st, pIdx, c)) return { ok: false, reason: 'Not enough Supply' };
  if (c.type === 'unit' && lineCount(p) >= 4) return { ok: false, reason: 'Support Line is full' };
  if (c.id === 'm_sindhu_nauka' && ferryable(st, pIdx).length === 0) return { ok: false, reason: 'No ready unit on your Support Line can cross' };
  if (c.type === 'yantra' && p.yantras.length >= 2) return { ok: false, reason: 'You have two Traps set' };
  if (c.target === 'enemyUnit') {
    if (!target || target.kind !== 'unit') return { ok: false, reason: 'Choose an enemy unit' };
    const f = findUnit(st, target.owner, target.uid);
    if (!f || target.owner === pIdx) return { ok: false, reason: 'Choose an enemy unit' };
    if (f.unit.kw.includes('dhuan') && !f.unit.smokeBroken) return { ok: false, reason: 'Hidden by Smoke' };
  }
  return { ok: true };
}

/** units that Sindhu Nauka can ferry: ready, on the Support Line, room and right to hold the Front Line; strongest first */
function ferryable(st: GameState, pIdx: PlayerIndex): Unit[] {
  if (st.front.owner !== null && st.front.owner !== pIdx) return [];
  const room = 4 - st.front.units.length;
  return st.players[pIdx].support.filter(u => u.canAct && !u.moved && !u.attacked).sort((a, b) => b.atk - a.atk).slice(0, Math.max(0, room));
}

/* ---------------- effects ---------------- */
function applyDeploy(st: GameState, pIdx: PlayerIndex, unit: Unit, line: Line): void {
  const c = CARDS[unit.cardId];
  const p = st.players[pIdx];
  switch (c.deploy) {
    case 'draw1': draw(st, pIdx, 1); break;
    case 'drawKosha': draw(st, pIdx, 1); p.kosha = Math.min(p.maxKosha + 1, p.kosha + 1); break;
    case 'kosha1': p.kosha = Math.min(p.maxKosha + 1, p.kosha + 1); break;
    case 'buffLine': {
      const list = line === 'front' ? st.front.units : p.support;
      list.forEach(u => { if (u.uid !== unit.uid) u.atk += 1; });
      break;
    }
    case 'buffAll': allUnits(st, pIdx).forEach(x => { x.unit.atk += 1; }); break;
    case 'kosha2': p.kosha = Math.min(p.maxKosha + 2, p.kosha + 2); break;
    case 'setYantra':
      p.yantras.push({ cardId: 'y_pratikar', uid: st.nextUid++ });
      log(st, `${unit.name} sets a hidden Pratikar Trap.`, pIdx);
      pushEvent(st, { t: 'yantraSet', owner: pIdx });
      shiftDharma(st, pIdx, -1, 'a hidden trap');
      break;
    case 'hillVolley':
      if (st.front.owner === other(pIdx)) [...st.front.units].forEach(u => damageUnit(st, other(pIdx), u.uid, 1));
      break;
    case 'drawHeal': draw(st, pIdx, 1); p.hq.hp = Math.min(p.hq.maxHp, p.hq.hp + 2); break;
    case 'elephantBuff':
      allUnits(st, pIdx).forEach(x => { if (isElephant(x.unit)) { x.unit.atk += 1; x.unit.hp += 1; x.unit.maxHp += 1; } });
      break;
  }
}

function applyOrder(st: GameState, pIdx: PlayerIndex, cardId: string, target?: Target | null): void {
  const p = st.players[pIdx];
  const t = target as Extract<Target, { kind: 'unit' }>;
  switch (cardId) {
    case 'n_aakraman': damageUnit(st, t.owner, t.uid, 2); break;
    case 'n_sena_bhojan': p.hq.hp = Math.min(p.hq.maxHp, p.hq.hp + 4); break;
    case 'n_yudh_niti': draw(st, pIdx, 2); break;
    case 'n_visha_baan': damageAll(st, other(pIdx), 1); break;
    case 'm_arthashastra': draw(st, pIdx, 1); p.kosha = Math.min(p.maxKosha + 1, p.kosha + 2); break;
    case 'g_swarn_yug': draw(st, pIdx, 2); p.hq.hp = Math.min(p.hq.maxHp, p.hq.hp + 3); break;
    case 'c_shilpa': p.hq.hp = Math.min(p.hq.maxHp, p.hq.hp + 5); p.kosha = Math.min(p.maxKosha + 1, p.kosha + 1); break;
    case 'ch_vyapari': p.kosha = Math.min(p.maxKosha + 1, p.kosha + 2); break;
    case 'r_kshatra': if (st.front.owner === pIdx) st.front.units.forEach(u => { u.atk += 2; }); break;
    case 's_agni': damageUnit(st, t.owner, t.uid, 5); break;
    case 's_chakravyuha': damageAll(st, other(pIdx), 2); break;
    case 'nd_nanda_kosha': p.kosha = Math.min(p.maxKosha + 2, p.kosha + 3); break;
    case 'm_sindhu_nauka':
      // river boats: up to two ready units cross free and may strike at once
      ferryable(st, pIdx).slice(0, 2).forEach(u => {
        p.support.splice(p.support.indexOf(u), 1);
        if (st.front.owner === null) st.front.owner = pIdx;
        st.front.units.push(u);
        u.moved = true; u.surge = st.turn;
        log(st, `${u.name} crosses the river to the Front Line.`, pIdx);
        pushEvent(st, { t: 'move', owner: pIdx, uid: u.uid });
      });
      break;
    case 'm_garuda_vyuha': allUnits(st, pIdx).forEach(x => { x.unit.atk += 1; x.unit.surge = st.turn; }); break;
    case 'm_makara_vyuha':
      if (st.front.owner === pIdx && st.front.units.length) st.front.units.forEach(u => { u.hp += 2; u.maxHp += 2; });
      else p.support.forEach(u => { u.hp += 1; u.maxHp += 1; });
      break;
    case 's_ashwamedha':
      allUnits(st, pIdx).forEach(x => { x.unit.atk += 2; x.unit.hp += 2; x.unit.maxHp += 2; });
      break;
    default: {
      // orders described by data (cards.json): power → damage to the target, hqDamage → its Fort, draw, dharma
      const c = CARDS[cardId];
      if (c.power && t && t.kind === 'unit') damageUnit(st, t.owner, t.uid, c.power);
      if (c.hqDamage && t && t.kind === 'unit') damageHQ(st, t.owner, c.hqDamage);
      if (c.damageAll) damageAll(st, other(pIdx), c.damageAll);
      if (c.damageFront && st.front.owner === other(pIdx)) [...st.front.units].forEach(u => damageUnit(st, other(pIdx), u.uid, c.damageFront as number));
      if (c.buffAtk) allUnits(st, pIdx).forEach(x => { x.unit.atk += c.buffAtk as number; });
      if (c.kosha) p.kosha = Math.min(p.maxKosha + c.kosha, p.kosha + c.kosha);
      if (c.heal) p.hq.hp = Math.min(p.hq.maxHp, p.hq.hp + c.heal);
      if (c.healUnits) allUnits(st, pIdx).forEach(x => {
        const amount = Math.min(c.healUnits as number, x.unit.maxHp - x.unit.hp);
        if (amount > 0) { x.unit.hp += amount; pushEvent(st, { t: 'heal', owner: pIdx, uid: x.unit.uid, amount, by: 0 }); }
      });
      if (c.draw) draw(st, pIdx, c.draw);
      if (c.dharma) shiftDharma(st, pIdx, c.dharma, 'an honest account');
    }
  }
  p.counters.ordersPlayed += 1;
  if (p.empire === 'gupta' && CARDS[cardId].kind !== 'shakti' && !p.counters.mantraThisTurn) {
    p.counters.mantraThisTurn = true;
    draw(st, pIdx, 1);
  }
  checkDeath(st);
}

/* ---------------- actions ---------------- */
/** Observers called after every successful action — the renderer uses
    this to replay the computer's turn one step at a time. */
export const actionObservers = new Set<(st: GameState, action: Action) => void>();

export function applyAction(st: GameState, action: Action): Check {
  const res = applyActionCore(st, action);
  if (res.ok && actionObservers.size) actionObservers.forEach(fn => fn(st, action));
  return res;
}

export function applyActionCore(st: GameState, action: Action): Check {
  if (st.over) return { ok: false, reason: 'Game over' };
  const pIdx = st.active;
  const p = st.players[pIdx];

  if (action.type === 'play') {
    const chk = canPlay(st, pIdx, action.handIndex, action.target);
    if (!chk.ok) return chk;
    const cardId = p.hand[action.handIndex];
    const c = CARDS[cardId];
    p.kosha -= koshaCost(st, pIdx, c);
    p.hand.splice(action.handIndex, 1);

    if (c.type === 'unit') {
      const u = makeUnit(st, cardId, pIdx);
      p.support.push(u);
      u.canAct = u.kw.includes('veg');
      p.counters.unitsThisTurn = (p.counters.unitsThisTurn || 0) + 1;
      log(st, `${p.faction} deploys ${u.name}.`, pIdx);
      pushEvent(st, { t: 'deploy', owner: pIdx, uid: u.uid, cardId });
      applyDeploy(st, pIdx, u, 'support');
      if (KUTA_CARDS.has(cardId)) shiftDharma(st, pIdx, -1, 'a spy in their camp');
      // an enemy Vighna Trap may unmake the deployment
      const trap = fireYantra(st, other(pIdx), 'onEnemyDeploy');
      if (trap) destroyUnit(st, pIdx, u.uid);
    } else if (c.type === 'yantra') {
      p.yantras.push({ cardId, uid: st.nextUid++ });
      log(st, `${p.faction} sets a Trap, face down.`, pIdx);
      pushEvent(st, { t: 'yantraSet', owner: pIdx });
      shiftDharma(st, pIdx, -1, 'a hidden trap');
    } else {
      log(st, `${p.faction} casts ${c.name}.`, pIdx);
      pushEvent(st, { t: 'order', owner: pIdx, cardId });
      p.discard.push(cardId);
      applyOrder(st, pIdx, cardId, action.target);
      if (KUTA_CARDS.has(cardId)) shiftDharma(st, pIdx, -1, 'poisoned arrows');
    }
    checkDeath(st);
    return { ok: true };
  }

  if (action.type === 'move') {
    const chk = canMove(st, pIdx, action.uid);
    if (!chk.ok) return chk;
    const u = findUnit(st, pIdx, action.uid)!.unit;
    p.kosha -= u.op;
    p.support.splice(p.support.findIndex(x => x.uid === u.uid), 1);
    if (st.front.owner === null) st.front.owner = pIdx;
    st.front.units.push(u);
    u.moved = true;
    log(st, `${u.name} advances to the Front Line.`, pIdx);
    pushEvent(st, { t: 'move', owner: pIdx, uid: u.uid });
    return { ok: true };
  }

  if (action.type === 'attack') {
    const chk = canAttack(st, pIdx, action.uid, action.target);
    if (!chk.ok) return chk;
    const a = findUnit(st, pIdx, action.uid)!.unit;
    p.kosha -= a.op;
    a.attacked = true;
    if (a.kw.includes('dhuan')) a.smokeBroken = true;

    if (action.target.kind === 'hq') {
      let dmg = strikeDamage(st, a) + (st.rules === 'yuddh' && dharmaOf(p) >= DHARMA_MAX ? 1 : 0);
      const ward = fireYantra(st, action.target.owner, 'onHQAttack');
      if (ward) dmg = Math.max(0, dmg - ward.power);
      // the timber walls also shoot back
      if (ward && ward.card.id === 'nd_kashtha_prakara') damageUnit(st, pIdx, a.uid, 2);
      log(st, dmg > 0
        ? `${a.name} strikes the enemy Fort for ${dmg}.`
        : `${a.name}'s blow is turned aside by the ward.`, pIdx);
      pushEvent(st, { t: 'hq', owner: action.target.owner, dmg, attacker: pIdx, uid: a.uid });
      if (dmg > 0) damageHQ(st, action.target.owner, dmg);
      // a fortified gate strikes back at whoever hammers on it
      const thorns = st.players[action.target.owner].hq.thorns || 0;
      if (thorns > 0 && !st.over && findUnit(st, pIdx, a.uid)) {
        log(st, `The gate's defenders strike ${a.name} for ${thorns}.`, action.target.owner);
        damageUnit(st, pIdx, a.uid, thorns);
      }
      return { ok: true };
    }
    const tgt = action.target;
    const d = findUnit(st, tgt.owner, tgt.uid)!.unit;
    log(st, `${a.name} attacks ${d.name}.`, pIdx);
    const hit = strikeDamage(st, a, d);
    pushEvent(st, { t: 'attack', owner: pIdx, uid: a.uid, target: { owner: tgt.owner, uid: d.uid }, dmg: hit });
    const dHpBefore = d.hp, aHpBefore = a.hp;
    d.hp -= hit;
    // a routed unit has turned its back: no counter-blow
    let dmgBack = (a.range === 'melee' && d.range === 'melee' && !(st.rules === 'yuddh' && d.routed)) ? d.atk : 0;
    // Yuddh rules: pikes punish a melee unit that advanced this turn and struck them
    if (st.rules === 'yuddh' && a.range === 'melee' && a.moved) dmgBack += CARDS[d.cardId]?.reprisal ?? 0;
    if (dmgBack > 0) a.hp -= dmgBack;
    if (d.hp <= 0) { pushEvent(st, { t: 'death', owner: tgt.owner, uid: d.uid }); destroyUnit(st, tgt.owner, d.uid); }
    if (d.hp <= 0 && a.range === 'melee' && !(st.rules === 'yuddh' && d.routed)) shiftDharma(st, pIdx, 1, 'a fair fight won');
    // Yuddh rules: a war elephant that crushes a unit tramples on; the blow it did not need falls on the enemy Fort
    if (st.rules === 'yuddh' && d.hp < 0 && a.range === 'melee' && isElephant(a)) {
      const over = -d.hp;
      log(st, `${a.name} tramples on and strikes the Fort for ${over}.`, pIdx);
      pushEvent(st, { t: 'trample', owner: tgt.owner, uid: a.uid, dmg: over });
      damageHQ(st, tgt.owner, over);
    }
    if (a.hp <= 0) { pushEvent(st, { t: 'death', owner: pIdx, uid: a.uid }); destroyUnit(st, pIdx, a.uid); }
    // Yuddh rules: a unit that destroys an enemy and lives is promoted: Veteran +1 health, Champion +1 attack more
    else if (st.rules === 'yuddh' && d.hp <= 0 && (a.rank ?? 0) < MAX_RANK) {
      a.rank = (a.rank ?? 0) + 1; a.hp += 1; a.maxHp += 1; if (a.rank === 2) a.atk += 1;
      log(st, `${a.name} is honoured for valour (${RANK_NAMES[a.rank]}).`, pIdx);
      pushEvent(st, { t: 'promote', owner: pIdx, uid: a.uid, rank: a.rank });
    }
    // morale: the defender may break under the blow; the attacker too, unless it destroyed its foe
    if (d.hp > 0) checkRout(st, d, dHpBefore);
    if (a.hp > 0 && d.hp > 0) checkRout(st, a, aHpBefore);
    // a Pratikar Trap punishes the attacker
    const reprisal = fireYantra(st, tgt.owner, 'onUnitAttack');
    if (reprisal) damageUnit(st, pIdx, a.uid, reprisal.power);
    checkDeath(st);
    return { ok: true };
  }

  if (action.type === 'end') {
    log(st, `${p.faction} ends the turn.`, pIdx);
    const next = other(pIdx);
    if (next === 0) st.turn += 1;
    startTurn(st, next);
    return { ok: true };
  }
  return { ok: false, reason: 'Unknown action' };
}

export function objectiveStatus(st: GameState):
  { type: 'destroy' } | { type: 'survive' | 'deadline'; remaining: number; total: number } {
  const o = st.objective || { type: 'destroy' };
  if (o.type === 'survive' || o.type === 'deadline') {
    return { type: o.type, remaining: Math.max(0, o.turns - st.turn + 1), total: o.turns };
  }
  return { type: 'destroy' };
}
