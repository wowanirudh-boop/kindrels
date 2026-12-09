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
export const TIDEWATER_DIFFICULTY_CONTENT_LIVE = false;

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
      'elmsprig|hard,master',
      'bowreed|hard,master',
      'boughkin|master',
      'brookskip|master',
    ],
  },
  // Hall 2, guard and strike (3 → 6, 8). The second guard Bilgewig → Brookskip, still guarding.
  'tidewater-master-vane': {
    alternates: { bilgewig: 'brookskip~60:hold-fast,silk-snare,chitter,mandible-nip' },
    extra: [
      'bellowpip|hard,master',
      'brawlkin|hard,master',
      'bristlepig|hard,master',
      'crestwyrm|master',
      'cirrip|master',
    ],
  },
  // Hall 3, pivot (6 → 6, 8). Tinsbill → Conduray (electric), Flitglow → Beamwhelk (light/rock).
  'tidewater-master-pask': {
    alternates: { tinsbill: 'conduray', flitglow: 'beamwhelk' },
    extra: ['aurapuff|master', 'cuspecter|master'],
  },
  // Hall 4, stall (6 → 6, 8). Bowreed → Brookskip (bug), Bilgewig → Nivisnout (bug/ice).
  'tidewater-master-quayle': {
    alternates: { bowreed: 'brookskip:silk-snare,hold-fast,chitter,mandible-nip', bilgewig: 'nivisnout' },
    extra: ['brazflit|master', 'usnipede|master'],
  },
  // Hall 5, the weir wall (8). Cobblecalf → Beamwhelk (rock).
  'tidewater-master-kerrow': { alternates: { cobblecalf: 'beamwhelk' } },
  // Hall 6, slow boil (8). Roastork → Cindrime (fire).
  'tidewater-master-wickett': { alternates: { roastork: 'cindrime' } },
  // The Order lieutenant. Coronip → Chimarrow (poison), Bitternook → Cowlwhip (dark).
  'tidewater-teague': {
    alternates: {
      coronip: 'chimarrow:venom-prick,bile-spit,hold-fast,spectral-tap',
      bitternook: 'cowlwhip',
    },
  },
  // The champion. Bowreed → Bilgewig (bug), Brazflit → Boilcalf (fire).
  'tidewater-champion-sallow': { alternates: { bowreed: 'bilgewig', brazflit: 'boilcalf' } },
};

const familyOf = (m: Member): string =>
  (typeof m === 'string'
    ? m.split('|')[0]?.split(':')[0]?.split('~')[0]?.split('@')[0]?.split('>')[0]
    : m.family) ?? '';

const tag = (m: Member, d: readonly Difficulty[]): Member =>
  typeof m === 'string' ? `${m}|${d.join(',')}` : { ...m, difficulties: d };

/** A trainer with its Hard and Master content applied (the authored team is unchanged on Casual and Normal). */
export function applyDifficultyContent(spot: TrainerSpot): TrainerSpot {
  const c = TIDEWATER_DIFFICULTY_CONTENT[spot.def.id];
  if (!c) return spot;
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

const hm = (spec: Omit<Parameters<typeof trainer>[0], 'role'>): TrainerSpot =>
  trainer({ ...spec, role: 'route', difficulties: HARD });

/**
 * Hard- and Master-only route trainers: three Kindrels each, before the halls where the raised
 * levels leave a non-grinding player short (an estimate until DIFFICULTY's per-hall table lands:
 * one before halls 3 and 4, two before halls 5 and 6). Their families share no more than one
 * with any other Tidewater team, so they add no repeated teams.
 *
 * A function, not an exported list: the campaign reads every trainer-shaped value a region module
 * exports (`src/game/campaign/extract.ts`), so a list would make them live on every difficulty.
 */
export function tidewaterHardTrainers(): TrainerSpot[] {
  return [
    hm({
      id: 'tidewater-hard-market-sabine',
      name: 'Sabine',
      title: 'Night trader',
      rel: [380, 400],
      story: 380,
      ai: 'opportunist',
      team: ['chasmole', 'conduray', 'bloomote'],
      intro: 'The market never closes for those who know the back stalls.',
      defeat: 'Sold out to you, then.',
      after: 'Jory’s barges move after dark too. Watch the switch-ins.',
      at: ['lantern-market', 19, 4, 'down'],
    }),
    hm({
      id: 'tidewater-hard-saltreach-oren',
      name: 'Oren',
      title: 'Pan foreman',
      rel: [480, 500],
      story: 520,
      ai: 'attrition',
      team: ['cindrime', 'cloakit', 'bogwhelp'],
      intro: 'The pans test your patience before Hesper does.',
      defeat: 'Patient enough. Go on.',
      after: 'Bring a cure for the hall. You will be poisoned.',
      at: ['saltreach', 19, 26, 'up'],
    }),
    hm({
      id: 'tidewater-hard-pass-ailsa',
      name: 'Ailsa',
      title: 'Cliff warden',
      rel: [560, 580],
      story: 650,
      ai: 'defensive',
      team: ['clackpip', 'cogwhorl', 'boughkin'],
      intro: 'Nobody climbs past me without a fight in the cold.',
      defeat: 'You climb well. Mind the weir.',
      after: 'Tobin guards every turn. Keep your stamina.',
      at: ['headwater-pass', 31, 13, 'left'],
    }),
    hm({
      id: 'tidewater-hard-pass-dunstan',
      name: 'Dunstan',
      title: 'Sluice mechanic',
      rel: [560, 580],
      story: 660,
      ai: 'adaptive',
      team: ['eavehang', 'ridgetusk', 'aurapuff'],
      intro: 'I keep the sluice gears turning. Let us see your gears.',
      defeat: 'Well oiled. I yield.',
      after: 'The weir opens between guards.',
      at: ['headwater-pass', 33, 27, 'up'],
    }),
    hm({
      id: 'tidewater-hard-cinderfen-maren',
      name: 'Maren',
      title: 'Vent watcher',
      rel: [640, 660],
      story: 760,
      ai: 'aggressor',
      team: ['bonfox', 'crestwyrm', 'tombcarp'],
      intro: 'The vents hiss louder for challengers. So do I.',
      defeat: 'The steam is yours.',
      after: 'When one of Sable’s raises its Attack, hit it that turn.',
      at: ['cinderfen', 23, 17, 'left'],
    }),
    hm({
      id: 'tidewater-hard-tubes-ivo',
      name: 'Ivo',
      title: 'Tube runner',
      rel: [670, 690],
      story: 780,
      ai: 'opportunist',
      team: ['cuspecter', 'thrasaur', 'boughkin'],
      intro: 'Fastest way through the tubes is past me.',
      defeat: 'Fine. You are faster.',
      after: 'The hall is hotter than these tubes. Pace yourself.',
      at: ['steamvent-tubes', 9, 17, 'right'],
    }),
  ];
}
