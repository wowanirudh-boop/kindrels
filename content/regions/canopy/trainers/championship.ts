/**
 * The Canopy Ruins' regional championship at Sunspire (trainers-competition §3.7–3.8; track T24):
 * the High Council in battle order, the champion, and what the 64-entrant draw needs from the
 * region: the returning named trainers with their tiers, the culture name list, and the region's
 * family pool for generated entrants.
 *
 * Band positions follow the competition engine (`COUNCIL_BAND_POS` 960–990, champion 1000).
 * Story positions are the championship's (950 for the council, 1000 for the champion), so every
 * family fields its final stage; branches outside the Canopy catalog are pinned.
 */
import type { ContentDb } from '../../../../src/contracts/content';
import type { FamilyId, FormId, MoveId, TrainerId, TypeId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { CANOPY_CATALOG } from '../habitats/wild';
import { m, trainer } from './_build';
import { CANOPY_HALL_TRAINERS } from './halls';
import { CANOPY_ROUTE_TRAINERS } from './route';

/** The High Council in battle order. */
export const CANOPY_COUNCIL: readonly TrainerDef[] = [
  trainer({
    id: 'canopy-council-1',
    name: 'Aurelio Danz',
    title: 'Canopy walker',
    role: 'councillor',
    rel: [960, 960],
    story: 950,
    cls: 'combat-specialist',
    ai: 'aggressor',
    team: [
      m('jetwisp'),
      m('rushpip', { form: 'rushgale' }),
      m('cirrip'),
      m('nettlepuff'),
      m('mizzlet'),
      m('folihop', { form: 'foliscythe' }),
      m('fifecada', { moves: ['swarm-signal', 'husk-breaker', 'drone-wave', 'talon-dive'] }),
    ],
    intro: 'Sunspire’s first council seat. I fight from the treetops down.',
    defeat: 'The wind turned. On to the next seat.',
  }),
  trainer({
    id: 'canopy-council-2',
    name: 'Professor Ilka Senn',
    title: 'Ruin scholar',
    role: 'councillor',
    rel: [970, 970],
    story: 950,
    cls: 'tactician',
    ai: 'counterSpecialist',
    team: [
      m('mythroll'),
      m('mesmit'),
      m('chasmole', { form: 'chasmseer' }),
      m('tickeen'),
      m('onyxcoil'),
      m('micaflit'),
      m('mindstomp'),
    ],
    intro: 'I have read every glyph in the pyramid. Let us see if you can read me.',
    defeat: 'A new line for the inscription, then.',
  }),
  trainer({
    id: 'canopy-council-3',
    name: 'Tavi Ronan',
    title: 'River warden',
    role: 'councillor',
    rel: [980, 980],
    story: 950,
    cls: 'warden',
    ai: 'defensive',
    team: [
      m('langlet', { form: 'langrampart' }),
      m('nectwade'),
      m('muckdrift'),
      m('nacrab', { form: 'nacrestone' }),
      m('newtflick'),
      m('ohmbarb', { form: 'ohmgulper' }),
      m('irnscute'),
    ],
    intro: 'The river runs from the aqueduct to the reef. I have walked all of it.',
    defeat: 'Downstream you go. One seat left.',
  }),
  trainer({
    id: 'canopy-council-4',
    name: 'Ember Kalu',
    title: 'Caldera keeper',
    role: 'councillor',
    rel: [990, 990],
    story: 950,
    cls: 'naturalist',
    ai: 'strategist',
    team: [
      m('oasthatch', { form: 'oastcrown' }),
      m('logcub'),
      m('charlug', { form: 'chartusk' }),
      m('meltbead'),
      m('outcrag'),
      m('clodskip', { form: 'clodcrater' }),
      m('obsipede'),
    ],
    intro: 'The last seat sits closest to the caldera. It is warm here for a reason.',
    defeat: 'The champion is waiting. Do not keep them long.',
  }),
];

export const CANOPY_CHAMPION: TrainerDef = trainer({
  id: 'canopy-champion',
  name: 'Solenne Aro',
  title: 'Champion of the Canopy',
  role: 'champion',
  rel: [930, 930],
  story: 1000,
  cls: 'beastmaster',
  ai: 'adaptive',
  // Combo-driven (track LEADERS-canopy): her kit (6 + k) pairs each member's two strongest
  // moves into a combo; the openers (sleep, paralysis, venom) set up the conditional combos
  // her kit adds from tier 7, which fire on a foe that already has a status.
  team: [
    m('moxidart', { moves: ['quick-step', 'rolling-charge', 'horncrest-charge', 'rising-knee'] }),
    m('oakshoot', { moves: ['drowsy-pollen', 'timber-fall', 'forge-hammer', 'steady-breath'] }),
    m('rheokit', {
      form: 'rheostorm',
      moves: ['numbing-pulse', 'coil-lash', 'horncrest-charge', 'blaze-rush'],
    }),
    m('mudlid', { moves: ['swarm-signal', 'swarm-darts', 'fault-line', 'hold-fast'] }),
    m('langlet', { form: 'langrampart' }),
    m('noxfuzz', { form: 'noxdread', moves: ['venom-dose', 'miasma-wave', 'corroding-claw', 'blaze-rush'] }),
  ],
  intro: 'I have climbed every vine in this region. You climbed all the way here. Show me.',
  defeat: 'The canopy has a new story to tell. Well fought.',
  plan: {
    archetype: 'combo',
    lead: 'moxidart' as FamilyId,
    keyMoves: ['drowsy-pollen', 'numbing-pulse', 'venom-dose', 'swarm-signal'] as MoveId[],
    switchRule: 'threatened',
    counter:
      'Combos cost both moves’ stamina: Disrupt and stamina pressure starve them, curing the status breaks the conditional ones, and Brace takes the big turn.',
  },
});

/** The championship's NPC staff in battle order: the High Council, then the champion. */
export const CANOPY_CHAMPIONSHIP_STAFF: readonly TrainerDef[] = [...CANOPY_COUNCIL, CANOPY_CHAMPION];

/** Entrant tiers of the roster generator (`EntrantTier` in the competition engine). */
type Tier = 'D' | 'C' | 'B' | 'A' | 'S';

const byId = new Map<string, TrainerDef>(
  [...CANOPY_HALL_TRAINERS, ...CANOPY_ROUTE_TRAINERS].map((t) => [t.id as string, t]),
);
function returning(id: string, tier: Tier): { trainer: TrainerDef; tier: Tier } {
  const t = byId.get(id);
  if (!t) throw new Error(`no Canopy trainer "${id}"`);
  return { trainer: t, tier };
}

/**
 * Named trainers who return for the championship (§3.8: about 12): the six hall masters, from
 * C for the first halls to A for the last, and six route trainers from late in the walk.
 */
export const CANOPY_RETURNING: readonly { trainer: TrainerDef; tier: Tier }[] = [
  returning('canopy-hall-rootfall-master', 'C'),
  returning('canopy-hall-pyramid-master', 'C'),
  returning('canopy-hall-highbough-master', 'B'),
  returning('canopy-hall-reefmouth-master', 'B'),
  returning('canopy-hall-sinkward-master', 'A'),
  returning('canopy-hall-caldera-master', 'A'),
  returning('canopy-lianaway-relicseeker', 'D'),
  returning('canopy-reef-mangrove', 'D'),
  returning('canopy-scrub-canyoneer', 'C'),
  returning('canopy-frostcap-stormchaser', 'C'),
  returning('canopy-caldera-firedancer', 'B'),
  returning('canopy-tubes-veteran', 'B'),
];

/** The region's culture names for generated entrants (original; canopy-town naming). */
export const CANOPY_ENTRANT_NAMES: readonly string[] = [
  'Abeni Vale',
  'Adaeze Moor',
  'Alun Brack',
  'Amara Lisk',
  'Anselm Rye',
  'Bastian Cole',
  'Beatrix Lom',
  'Caio Fenwick',
  'Calder Ash',
  'Celeste Ombu',
  'Cosmo Reed',
  'Dagny Holt',
  'Delphine Arc',
  'Dorian Sedge',
  'Eamon Briar',
  'Elodie Fern',
  'Emeka Stone',
  'Esme Tallis',
  'Fabian Quay',
  'Farah Linden',
  'Gaspard Nye',
  'Greer Alder',
  'Hana Pool',
  'Hector Vane',
  'Imogen Rill',
  'Isolde Lark',
  'Jago Thorn',
  'Jessamy Kerr',
  'Kai Ossory',
  'Kalinda Moss',
  'Leander Pike',
  'Liora Benn',
  'Lucan Hart',
  'Maeve Corrie',
  'Malik Orrin',
  'Marisa Teague',
  'Nico Brandt',
  'Nkiru Dale',
  'Odette Lyle',
  'Olamide Fox',
  'Orrin Gale',
  'Paloma Ree',
  'Quentin Ashby',
  'Rhiannon Tey',
  'Rosalind Pyke',
  'Sacha Delve',
  'Saoirse Lund',
  'Tariq Bloom',
  'Thea Marlow',
  'Ulric Crane',
  'Valentina Rook',
  'Wilder Penn',
  'Xanthe Morrow',
  'Yara Selby',
  'Zeb Kettering',
  'Zola Haverly',
];

/** A family the roster generator may draw (the competition engine's `RosterFamily`). */
export interface CanopyRosterFamily {
  familyId: FamilyId;
  types: readonly TypeId[];
}

/**
 * The region's family pool for generated entrants: every non-legendary Canopy family whose
 * first stage is in the catalog and whose final-stage forms (the stage an entrant fields) are
 * all in the catalog and share one type set, so a drawn family never fields a form from
 * outside the region and the type cap counts what is fielded. Sorted by family id.
 */
export function canopyRosterFamilies(db: Pick<ContentDb, 'families' | 'forms'>): CanopyRosterFamily[] {
  const inCatalog = new Set<FormId>([...CANOPY_CATALOG.exclusive, ...CANOPY_CATALOG.shared]);
  const out: CanopyRosterFamily[] = [];
  for (const fam of db.families.values()) {
    const forms = fam.forms.map((id) => db.forms.get(id)).filter((f) => f !== undefined);
    const root = db.forms.get(fam.root);
    if (!root || !inCatalog.has(root.id) || root.legendary) continue;
    const top = Math.max(...forms.map((f) => f.stage));
    const finals = forms.filter((f) => f.stage === top);
    if (!finals.every((f) => inCatalog.has(f.id))) continue;
    const key = (t: readonly TypeId[]) => [...t].sort().join('/');
    const first = finals[0];
    if (!first || !finals.every((f) => key(f.types) === key(first.types))) continue;
    out.push({ familyId: fam.id, types: [...first.types] });
  }
  return out.sort((a, b) => (a.familyId < b.familyId ? -1 : 1));
}

/** The staff ids in battle order, for `ChampionshipSetup`. */
export const CANOPY_COUNCIL_IDS: readonly TrainerId[] = CANOPY_COUNCIL.map((t) => t.id);
export const CANOPY_CHAMPION_ID: TrainerId = CANOPY_CHAMPION.id;
