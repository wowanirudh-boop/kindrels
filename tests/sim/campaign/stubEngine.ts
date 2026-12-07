/**
 * A stand-in battle for the harness until the battle engine (track T3) lands: two sides,
 * one Kindrel each, strike or guard. Integer arithmetic only. Its numbers are placeholders
 * for exercising the harness, not balance.
 */
import type { SimEngine, SimStreams, StepBudget } from './harness';

export type StubAction = 'strike' | 'guard';

export interface StubSide {
  level: number;
  hp: number;
  maxHp: number;
  /** Per cent chance that the side's AI picks the better action. */
  skill: number;
}

export interface StubBattle {
  sides: [StubSide, StubSide];
  turn: number;
  winner: 0 | 1 | null;
  streams: SimStreams;
  /** Set by the planted bugs below. */
  bug?: StubBug;
}

/** Planted faults for testing the property runner. */
export type StubBug = 'no-damage' | 'spin';

export interface StubSetup {
  levels: [number, number];
  skills: [number, number];
  bug?: StubBug;
}

const hpFor = (level: number) => 20 + level * 3;
const powerFor = (level: number) => 4 + level;

function choose(side: StubSide, foe: StubSide, rng: SimStreams['ai'][number]): StubAction {
  // The better action is to guard when low and the foe is healthy; otherwise strike.
  const better: StubAction = side.hp * 4 < side.maxHp && foe.hp * 2 > foe.maxHp ? 'guard' : 'strike';
  if (rng.chance(side.skill, 100)) return better;
  return rng.pick(['strike', 'guard'] as const);
}

function hit(attacker: StubSide, guard: boolean, streams: SimStreams, bug: StubBug | undefined): number {
  if (bug === 'no-damage') return 0;
  const p = powerFor(attacker.level);
  let dmg = streams.rules.int(Math.max(1, Math.floor((p * 8) / 10)), Math.floor((p * 12) / 10) + 1);
  if (streams.rules.chance(1, 16)) dmg = Math.floor((dmg * 3) / 2);
  if (guard) dmg = Math.floor(dmg / 2);
  return dmg;
}

export function stubBattleEngine(setup: StubSetup): SimEngine<StubBattle> & {
  winner(s: StubBattle): 0 | 1 | null;
} {
  const name = `stub-battle${setup.bug ? `:${setup.bug}` : ''}`;
  return {
    name,
    start(streams) {
      const side = (i: 0 | 1): StubSide => {
        const level = setup.levels[i];
        return { level, hp: hpFor(level), maxHp: hpFor(level), skill: setup.skills[i] };
      };
      const b: StubBattle = { sides: [side(0), side(1)], turn: 0, winner: null, streams };
      if (setup.bug) b.bug = setup.bug;
      return b;
    },
    step(b: StubBattle, budget: StepBudget) {
      if (b.bug === 'spin') for (;;) budget.tick();
      const [s0, s1] = b.sides;
      const a0 = choose(s0, s1, b.streams.ai[0]);
      const a1 = choose(s1, s0, b.streams.ai[1]);
      // The faster (higher level; ties to a rules roll) acts first.
      const first: 0 | 1 =
        s0.level === s1.level ? (b.streams.rules.chance(1, 2) ? 0 : 1) : s0.level > s1.level ? 0 : 1;
      const order: [0 | 1, 0 | 1] = first === 0 ? [0, 1] : [1, 0];
      const acts = [a0, a1];
      for (const i of order) {
        const me = b.sides[i];
        const foe = b.sides[i === 0 ? 1 : 0];
        if (me.hp <= 0 || acts[i] !== 'strike') continue;
        foe.hp = Math.max(0, foe.hp - hit(me, acts[i === 0 ? 1 : 0] === 'guard', b.streams, b.bug));
        if (foe.hp === 0) b.winner = i;
      }
      b.turn++;
    },
    done: (b) => b.winner !== null,
    digest: (b) => `${b.turn}:${b.sides[0].hp}/${b.sides[1].hp}:${b.winner ?? '-'}`,
    winner: (b) => b.winner,
  };
}

/** The invariants the property runner checks on the stub. */
export const STUB_INVARIANTS = [
  {
    name: 'hp in bounds',
    check: (b: StubBattle) =>
      b.sides.every((s) => Number.isInteger(s.hp) && s.hp >= 0 && s.hp <= s.maxHp) ? null : 'hp out of range',
  },
  {
    name: 'turn counter',
    check: (b: StubBattle) => (Number.isInteger(b.turn) && b.turn >= 0 ? null : `bad turn ${b.turn}`),
  },
];
