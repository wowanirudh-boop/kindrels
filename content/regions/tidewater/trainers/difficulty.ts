/**
 * Hard and Master content for Tidewater (owner decision GDD v0.76, section 20; track
 * LEADERS-tidewater). Casual and Normal do not change.
 *
 * - **Stronger alternates:** for every hall master, the Order lieutenant and the champion, one to
 *   three non-core members are a pair: the authored member on `['casual', 'normal']` and a
 *   stronger member of the same type and plan on `['hard', 'master']`, right after it in the team.
 *   Plan members (lead, win condition, key pieces) are never swapped.
 * - **Bigger masters:** Tidewater is a standard region. Hard fields 6, 6, 6, 6, 8, 8 and Master 8
 *   at every hall; the extra members carry `['hard', 'master']` or `['master']`.
 * - **Hard- and Master-only route trainers** (`TIDEWATER_HARD_TRAINERS`, `difficulties: ['hard',
 *   'master']`): levels rise 5% on Hard and 10% on Master, so a non-grinding player needs a little
 *   more XP from content before the later halls.
 *
 * **Not live yet.** Until track DIFFICULTY's milestone 1 filters members and trainers by
 * difficulty, the engine would field every member on every difficulty, which would change Normal.
 * So this content is applied only when `TIDEWATER_DIFFICULTY_CONTENT_LIVE` is true (`./index.ts`).
 * The tests build the applied teams and filter them by difficulty the way the contract says, and
 * check that the Casual and Normal view is exactly today's team.
 */
import type { Difficulty } from '../../../../src/contracts/trainer';
import { type Member, type TrainerSpot, trainer } from './define';

/** Switch on when DIFFICULTY milestone 1 lands (the integrator says when). */
export const TIDEWATER_DIFFICULTY_CONTENT_LIVE = true;

const EASY: readonly Difficulty[] = ['casual', 'normal'];
const HARD: readonly Difficulty[] = ['hard', 'master'];

/** One leader's Hard and Master content. */
export interface DifficultyContent {
  /** Authored member family → its stronger Hard and Master alternate. */
  alternates: Readonly<Record<string, Member>>;
  /** Extra members on Hard and Master (`|hard,master`) or Master only (`|master`), appended. */
  extra?: readonly Member[];
}

/**
 * The content per trainer. Every alternate shares a type with the member it replaces and is a
 * stronger form at that story position (base stat total), from the region's roster families
 * (they stay in the catalog at an entrant's final stage), under the family caps.
 */
export const TIDEWATER_DIFFICULTY_CONTENT: Readonly<Record<string, DifficultyContent>> = {
  // Hall 1, speed control (3 → Hard 6, Master 8). Bobspin (water/bug) → Brewdash (fire/water).
  'tidewater-master-garrow': {
    alternates: { bobspin: 'brewdash' },
    extra: [
      'usnipede|hard,master',
      'brookskip|hard,master',
      'bowreed|hard,master',
      'boughkin|master',
      'bilgewig|master',
    ],
  },
  // Hall 2, guard and strike (3 → 6, 8). No alternate: all three members are plan members.
  'tidewater-master-vane': {
    alternates: {},
    extra: [
      'bellowpip:shoulder-bump,frost-nip,stare-down|hard,master',
      'brawlkin|hard,master',
      'bristlepig|hard,master',
      'bogwhelp|master',
      'cirrip|master',
    ],
  },
  // Hall 3, pivot (6 → 6, 8). Tinsbill → Conduray (electric), Flitglow → Beamwhelk (light/rock).
  'tidewater-master-pask': {
    alternates: { tinsbill: 'conduray', flitglow: 'beamwhelk' },
    extra: ['aurapuff|master', 'cuspecter|master'],
  },
  // Hall 4, stall (6 → 6, 8). Bilgewig → Nivisnout (bug/ice); the others carry plan key moves.
  'tidewater-master-quayle': {
    alternates: { bilgewig: 'nivisnout' },
    extra: ['brazflit|master', 'usnipede|master'],
  },
  // Hall 5, the weir wall (8). Cobblecalf → Beamwhelk (rock).
  'tidewater-master-kerrow': { alternates: { cobblecalf: 'beamwhelk' } },
  // Hall 6, slow boil (8). Roastork → Cindrime (fire).
  'tidewater-master-wickett': { alternates: { roastork: 'cindrime' } },
  // The Order lieutenant: no alternate, every member carries a plan key move (Hold Fast).
  'tidewater-teague': { alternates: {} },
  // The champion: no alternate, every member is the lead, the win condition or carries a key move.
  'tidewater-champion-sallow': { alternates: {} },
};

/**
 * Applied where the hall masters are exported (`./halls.ts`); the Order lieutenant and the champion
 * have no alternates (every member is a plan member), so nothing applies to them.
 */
const familyOf = (m: Member): string =>
  (typeof m === 'string'
    ? m.split('|')[0]?.split(':')[0]?.split('~')[0]?.split('@')[0]?.split('>')[0]
    : m.family) ?? '';

const tag = (m: Member, d: readonly Difficulty[]): Member =>
  typeof m === 'string' ? `${m}|${d.join(',')}` : { ...m, difficulties: d };

/** A trainer with its Hard and Master content applied (the authored team is unchanged on Casual and Normal). */
export function applyDifficultyContent(spot: TrainerSpot): TrainerSpot {
  const c = TIDEWATER_DIFFICULTY_CONTENT[spot.def.id];
  if (!c || !TIDEWATER_DIFFICULTY_CONTENT_LIVE) return spot;
  const members = spot.def.team.members.flatMap((m) => {
    const alt = c.alternates[m.familyId];
    if (alt === undefined) return [m];
    const altSpot = trainer({
      id: 'x',
      name: 'x',
      title: 'x',
      role: 'route',
      rel: [0, 0],
      story: 0,
      ai: 'x',
      team: [tag(alt, HARD)],
      intro: '',
      defeat: '',
    });
    return [{ ...m, difficulties: [...EASY] }, ...altSpot.def.team.members];
  });
  const extra = (c.extra ?? []).map(
    (m) =>
      trainer({
        id: 'x',
        name: 'x',
        title: 'x',
        role: 'route',
        rel: [0, 0],
        story: 0,
        ai: 'x',
        team: [m],
        intro: '',
        defeat: '',
      }).def.team.members[0],
  );
  return {
    ...spot,
    def: {
      ...spot.def,
      team: { ...spot.def.team, members: [...members, ...extra.filter((x) => x !== undefined)] },
    },
  };
}

/** The families each leader's alternates replace (for the tests). */
export const ALTERNATE_FAMILIES: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  Object.entries(TIDEWATER_DIFFICULTY_CONTENT).map(([id, c]) => [id, Object.keys(c.alternates)]),
);

export { familyOf };

/**
 * Hard- and Master-only route trainers: none. DIFFICULTY's content-only table (planning/difficulty/
 * STATUS.md) shows no Tidewater shortfall on Hard or Master, so the six estimated earlier were
 * removed. A function, not an exported list, if any are ever added: the campaign reads every
 * trainer-shaped value a region module exports (`src/game/campaign/extract.ts`).
 */
export function tidewaterHardTrainers(): TrainerSpot[] {
  return [];
}
