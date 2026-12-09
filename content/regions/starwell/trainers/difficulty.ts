/**
 * Hard and Master content for the Starwell Desert (owner decision GDD v0.76, section 20; track
 * LEADERS-starwell). Casual and Normal do not change.
 *
 * - **Stronger alternates:** one or two non-core members of a leader are a pair, the authored
 *   member on `['casual', 'normal']` and a stronger member of the same type and plan role on
 *   `['hard', 'master']`, right after it. Plan members (lead, win condition, key pieces) are never
 *   swapped. Canyonmouth and Grassreach (three members, all plan core), Fogwharf and Ember (no
 *   stronger form of the type under the caps) take none.
 * - **Bigger masters:** Starwell is a standard region. Hard fields 6, 6, 6, 6, 8, 8 and Master 8 at
 *   every hall; the extra members carry `['hard', 'master']` or `['master']`.
 * - **Hard- and Master-only route trainers** (`starwellHardTrainers()`, `difficulties: ['hard',
 *   'master']`): levels rise 5% on Hard and 10% on Master, so a non-grinding player needs a
 *   little more XP from content before the later halls. One before each hall from the third on,
 *   two before the Dome.
 *
 * **Not live yet.** Until track DIFFICULTY's milestone 1 filters members and trainers by
 * difficulty, the engine would field every member on every difficulty, which would change Normal.
 * So nothing here reaches the region's exported trainers or placements while
 * `STARWELL_DIFFICULTY_CONTENT_LIVE` is false. The tests apply it and filter it by difficulty the
 * way the contract says (`tests/sim/regions/starwell/difficulty.test.ts`). Functions, not `*_TRAINERS`
 * arrays, so the region loader does not pick them up early.
 */
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { type MemberSpec, member, trainer } from './_helpers';
import type { TrainerPlacement } from './placements';

/** Switch on when DIFFICULTY milestone 1 lands (the integrator says when). */
export const STARWELL_DIFFICULTY_CONTENT_LIVE = false;

const EASY: Difficulty[] = ['casual', 'normal'];
const HARD: Difficulty[] = ['hard', 'master'];
const MASTER: Difficulty[] = ['master'];

/** One leader's Hard and Master content. */
export interface DifficultyContent {
  /** Authored member family → its stronger Hard and Master alternate. */
  alternates?: Readonly<Record<string, MemberSpec>>;
  /** Extra members, appended, with the difficulties they are fielded on. */
  extra?: readonly { spec: MemberSpec; on: Difficulty[] }[];
}

const hm = (spec: MemberSpec) => ({ spec, on: HARD });
const m = (spec: MemberSpec) => ({ spec, on: MASTER });

/** The content per trainer id (with the `starwell-` prefix). */
export const STARWELL_DIFFICULTY_CONTENT: Readonly<Record<string, DifficultyContent>> = {
  // Hall 1, walls behind shards (3 → Hard 6, Master 8): more walls, Rock stays at least half.
  'starwell-canyonmouth-master': {
    extra: [hm('lockantler'), hm('outcrag'), hm('ferrumble'), m('gritfluff'), m('nacrab')],
  },
  // Hall 2, speed control (3 → 6, 8): Metal anchors and a second fast Kindrel.
  'starwell-grassreach-master': {
    extra: [hm('lockantler'), hm('twillow'), hm('cogwhorl'), m('ferrumble'), m('clackpip')],
  },
  // Hall 3, sleep and confusion (6 → 6, 8). Gravebat → Jinxnip (Ghost, Lingering Dread),
  // Leerpine → Jaspling (Dark); both stage-2 forms are allowed here.
  'starwell-nightwatch-master': {
    alternates: { gravebat: 'jinxnip', leerpine: 'jaspling@jaspernight' },
    extra: [m('usnipede'), m('hauntmite')],
  },
  // Hall 4, rain and thunder pairs (6 → 6, 8). No alternate: no Water form stronger than
  // Ebbpinch's and no Electric form stronger than Gristkit's at this story position has room under
  // the family caps (Jagscale and Glintnip were weaker).
  'starwell-fogwharf-master': { extra: [m('gourdsprout'), m('gillsprig')] },
  // Hall 6, set-up sweeper (8). Glimbush → Clackpip@clacknova (Metal/Astra), Astra stays half.
  'starwell-starwell-master': { alternates: { glimbush: 'clackpip@clacknova' } },
  // The Claim Boss. Irnscute → Zincoil (Bug/Metal, Plate Up, Jagged Ground).
  'starwell-claim-boss-moreno': { alternates: { irnscute: 'zincoil' } },
  // The champion. Glimbush → Jotquoll (Astra/Terra, Star Alignment).
  'starwell-champion': { alternates: { glimbush: 'jotquoll' } },
};

const tagged = (spec: MemberSpec, on: Difficulty[]): TeamMemberTemplate => ({
  ...member(spec),
  difficulties: [...on],
});

/** A trainer with its Hard and Master content applied (Casual and Normal see the authored team). */
export function applyDifficultyContent(def: TrainerDef): TrainerDef {
  const c = STARWELL_DIFFICULTY_CONTENT[def.id];
  if (!c) return def;
  const members = def.team.members.flatMap((mem) => {
    const alt = c.alternates?.[mem.familyId];
    return alt === undefined ? [mem] : [{ ...mem, difficulties: [...EASY] }, tagged(alt, HARD)];
  });
  const extra = (c.extra ?? []).map((x) => tagged(x.spec, x.on));
  return { ...def, team: { ...def.team, members: [...members, ...extra] } };
}

/**
 * The Hard and Master route trainers: three Kindrels each, a little off the path, at the area's
 * band. Prizes and XP as any route trainer. Their families appear in no other Starwell team of one
 * or two, and no two of them together in a larger one, so none repeats another team (the
 * repetition check's overlap rule).
 */
export function starwellHardTrainers(): TrainerDef[] {
  const hard = (t: TrainerDef): TrainerDef => ({ ...t, difficulties: [...HARD] });
  return [
    hard(
      trainer({
        id: 'tombs-relic-keeper',
        name: 'Marit',
        title: 'Relic Keeper',
        role: 'route',
        rel: [340, 380],
        story: 390,
        ai: 'disruptor',
        team: ['hazepod', 'cuspecter', 'fifecada'],
        intro: 'The old dead sleep lightly down here. So do I.',
        defeat: 'Go on. Mind the dark on the way out.',
        after: 'Sleep and confusion are the night hall’s tricks. Keep a Kindrel awake.',
      }),
    ),
    hard(
      trainer({
        id: 'coast-tide-watcher',
        name: 'Juno',
        title: 'Tide Watcher',
        role: 'route',
        rel: [450, 485],
        story: 520,
        ai: 'comboSpecialist',
        team: ['gusherpup', 'gluedrip', 'nettlepuff'],
        intro: 'The fog lifts at the turn of the tide. You came too early.',
        defeat: 'The tide went out on me.',
        after: 'Rain makes Water hit harder. Hit whoever calls it first.',
      }),
    ),
    hard(
      trainer({
        id: 'ember-slag-sifter',
        name: 'Ostrom',
        title: 'Slag Sifter',
        role: 'route',
        rel: [560, 590],
        story: 680,
        ai: 'attrition',
        team: ['hearthorn', 'thrasaur', 'jawdash'],
        intro: 'I sift the slag for star stone. You are in my sieve.',
        defeat: 'Nothing in the sieve but ash.',
        after: 'Burns soften body blows. Bring special attacks to the hall.',
      }),
    ),
    hard(
      trainer({
        id: 'range-frost-scout',
        name: 'Ilsabet',
        title: 'Frost Scout',
        role: 'route',
        rel: [600, 640],
        story: 740,
        ai: 'opportunist',
        team: ['hoarsprig', 'zirbud', 'twillow'],
        intro: 'Up here the wind decides. Today it decided on a battle.',
        defeat: 'The wind changed.',
        after: 'The dome master powers up on a free turn. Never give one.',
      }),
    ),
    hard(
      trainer({
        id: 'starwell-dome-runner',
        name: 'Tamsk',
        title: 'Dome Runner',
        role: 'route',
        rel: [630, 670],
        story: 815,
        ai: 'strategist',
        team: ['lurewisp', 'jadebud', 'hauntmite'],
        intro: 'I run messages to the dome. Today the message is you.',
        defeat: 'Message delivered. I lost.',
        after: 'Hit set-up Kindrels physically. Their raises guard against the rest.',
      }),
    ),
  ];
}

/** Where the Hard and Master route trainers stand (next to the area's other trainers). */
export function starwellHardPlacements(): TrainerPlacement[] {
  return [
    { trainer: 'tombs-relic-keeper', area: 'sun-tombs', x: 30, y: 9, facing: 'down' },
    { trainer: 'coast-tide-watcher', area: 'fog-coast', x: 41, y: 19, facing: 'down' },
    { trainer: 'ember-slag-sifter', area: 'ember-fields', x: 20, y: 12, facing: 'down' },
    { trainer: 'range-frost-scout', area: 'observatory-range', x: 44, y: 2, facing: 'down' },
    { trainer: 'starwell-dome-runner', area: 'starwell', x: 44, y: 27, facing: 'down' },
  ];
}
