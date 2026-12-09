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
 * - **Master-only route trainers** (`STARWELL_DIFFICULTY_TRAINERS`, `difficulties: ['master']`):
 *   two before Canyonmouth, per DIFFICULTY's content-only table.
 *
 * **Live** since DIFFICULTY's milestone 1: the hall masters, the Claim Boss and the champion are
 * built through `applyDifficultyContent` where they are defined, and the Master-only trainers and
 * placements are exported with the region's own (`STARWELL_TRAINERS`, `STARWELL_PLACEMENTS`). */

import type { Direction } from '../../../../src/contracts/area';
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { type MemberSpec, member, trainer } from './_helpers';

/** On since DIFFICULTY's milestone 1 (the engine filters by `difficulties`; integ-w38 c072c45e). */
export const STARWELL_DIFFICULTY_CONTENT_LIVE = true;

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
    extra: [hm('nacrab'), hm('gritfluff'), hm('glintnip'), m('jagscale'), m('irnscute')],
  },
  // Hall 2, speed control (3 → 6, 8): Metal anchors and a second fast Kindrel.
  'starwell-grassreach-master': {
    extra: [hm('glintnip'), hm('twillow'), hm('cogwhorl'), m('clackpip'), m('gnashnip')],
  },
  // Hall 3, sleep and confusion (6 → 6, 8). Gravebat → Jinxnip (Ghost, Lingering Dread),
  // Leerpine → Gnawchick@gnawcondor (Normal/Poison, 532 over Leersable's 528 after v0.77);
  // both stage-2 forms are allowed here.
  'starwell-nightwatch-master': {
    alternates: { gravebat: 'jinxnip', leerpine: 'gnawchick@gnawcondor' },
    extra: [m('usnipede'), m('hauntmite')],
  },
  // Hall 4, rain and thunder pairs (6 → 6, 8). No alternate: no Water form stronger than
  // Ebbpinch's and no Electric form stronger than Gristkit's at this story position has room under
  // the family caps (Jagscale and Glintnip were weaker).
  'starwell-fogwharf-master': { extra: [m('gourdsprout'), m('gillsprig')] },
  // Hall 6, set-up sweeper (8). Glimbush → Heedkit@heedwatch (Normal/Astra, 541), Astra stays
  // half. Clackpip took Heedkit's Normal slot after v0.77 (the tier-4 counter row).
  'starwell-starwell-master': { alternates: { glimbush: 'heedkit@heedwatch' } },
  // The Claim Boss. Irnscute → Zincoil (Bug/Metal, Plate Up, Jagged Ground).
  'starwell-claim-boss-moreno': { alternates: { irnscute: 'zincoil' } },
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
 * The Master-only route trainers (DIFFICULTY's content-only table, planning/difficulty/STATUS.md:
 * on Master, levels ×1.10, a non-grinding Starwell player reaches Canyonmouth one level short of
 * the raised ace − 4, two trainer battles at about level 79; Hard is not short anywhere in
 * Starwell). Three Kindrels each, in Canyonmouth town beside its other trainers. Their families
 * appear in no other Starwell team of one or two, and no two of them together in a larger one, so
 * neither repeats another team (the repetition check's overlap rule).
 */
export const STARWELL_DIFFICULTY_TRAINERS: readonly TrainerDef[] = [
  {
    ...trainer({
      id: 'canyonmouth-scree-scout',
      name: 'Hadley',
      title: 'Scree Scout',
      role: 'route',
      rel: [170, 190],
      story: 140,
      ai: 'opportunist',
      team: ['tizzfly', 'lurewisp', 'hoarsprig'],
      intro: 'Loose stone up here. One wrong step and down you go.',
      defeat: 'Down I go, then.',
      after: 'The hall’s Kindrels guard and heal. Hit them where Defence does not help.',
    }),
    difficulties: [...MASTER],
  },
  {
    ...trainer({
      id: 'canyonmouth-wall-runner',
      name: 'Ondrej',
      title: 'Wall Runner',
      role: 'route',
      rel: [170, 190],
      story: 145,
      ai: 'aggressor',
      team: ['jawdash', 'hazepod', 'zirbud'],
      intro: 'I run the canyon wall every morning. You are my afternoon.',
      defeat: 'Out of breath, and out of Kindrels.',
      after: 'The master scatters shards. Switch less, and it cuts you less.',
    }),
    difficulties: [...MASTER],
  },
];

/**
 * Where the Master-only trainers stand (next to Canyonmouth's other trainers). The shape of
 * `placements.ts`'s `TrainerPlacement`, restated so the two modules do not import each other.
 */
export const STARWELL_DIFFICULTY_PLACEMENTS: readonly {
  trainer: string;
  area: string;
  x: number;
  y: number;
  facing: Direction;
}[] = [
  { trainer: 'canyonmouth-scree-scout', area: 'canyonmouth', x: 36, y: 25, facing: 'down' },
  { trainer: 'canyonmouth-wall-runner', area: 'canyonmouth', x: 32, y: 4, facing: 'down' },
];
