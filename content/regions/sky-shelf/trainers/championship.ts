/**
 * The Sky Shelf championship at Halo Spire (trainers-competition §3.7–3.8): the High Council
 * (four councillors, fought as one endurance stage), the champion, the authored trainers who
 * return as entrants, and the culture name list the 64-entrant generator draws from. The
 * generator (`generateEntrants`) fills the rest of the 63 NPC places; rivals come from their
 * careers (story and the rivals engine).
 *
 * Levels: councillors at 0.96–0.99 of the band, the champion at 1.0. Story position is the
 * championship's (0.9): with the council and champion stage bonus every family fields its
 * final stage. Councillors field seven Kindrels and the champion eight, from the region's
 * catalog; each councillor has a theme, and together they cover the shelf's climates.
 */
import type { FormId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { type EntrantTierName, fam, kitted, member, mv, trainer } from './common';
import { SKY_SHELF_HALL_JUNIORS, SKY_SHELF_HALL_MASTERS } from './halls';
import { SKY_SHELF_ROUTE_TRAINERS } from './routes';

/** The championship's story position (the engine's `CHAMPIONSHIP_STORY_POS`). */
const STORY = 900;

export const SKY_SHELF_COUNCIL: readonly TrainerDef[] = [
  trainer({
    id: 'sky-shelf-council-frida',
    name: 'Frida Holm',
    title: 'High Council of the Frostcap',
    role: 'councillor',
    relLevel: [960, 960],
    storyPos: STORY,
    classId: 'naturalist',
    aiProfile: 'attrition',
    archetype: 'snow-core',
    members: [
      member('pagofin'),
      member('frostbur'),
      member('crysflit'),
      member('langlet', 'langrampart'),
      member('newtflick'),
      member('lockantler'),
      member('twillow', 'tundrillow'),
    ],
    intro: 'The cold keeps what it takes. Let us see how much of you it keeps.',
    defeat: 'You came through the snow. Go on, the next door is warmer.',
  }),
  trainer({
    id: 'sky-shelf-council-tor',
    name: 'Tor Abernathy',
    title: 'High Council of the Rift',
    role: 'councillor',
    relLevel: [970, 970],
    storyPos: STORY,
    classId: 'tactician',
    aiProfile: 'opportunist',
    archetype: 'storm-rock',
    members: [
      member('riftspin'),
      member('plasmeda'),
      member('rimspark'),
      member('revclick'),
      member('jagscale', 'jagbastion'),
      member('tinsbill'),
      member('hailcub'),
    ],
    intro: 'The islands crack along the rifts. So do plans. Mine have spares.',
    defeat: 'No spares left. Well played.',
  }),
  trainer({
    id: 'sky-shelf-council-sabine',
    name: 'Sabine Morrow',
    title: 'High Council of the Undershade',
    role: 'councillor',
    relLevel: [980, 980],
    storyPos: STORY,
    classId: 'artificer',
    aiProfile: 'disruptor',
    archetype: 'shade-status',
    members: [
      member('pendusk'),
      member('ulubell', 'ulushroud'),
      member('tenebrit'),
      member('leerpine'),
      member('cowlwhip'),
      member('tombcarp'),
      member('cuspecter'),
    ],
    intro: 'Under the shelf it is always evening. My Kindrels like it that way.',
    defeat: 'The light found you anyway. One more door.',
  }),
  trainer({
    id: 'sky-shelf-council-ruan',
    name: 'Ruan Kiln',
    title: 'High Council of the Kiln',
    role: 'councillor',
    relLevel: [990, 990],
    storyPos: STORY,
    classId: 'combat-specialist',
    aiProfile: 'aggressor',
    archetype: 'heat-sweep',
    members: [
      member('rakulit'),
      member('phosella'),
      member('ruckspur', 'ruckblaze'),
      member('tektibun', 'tektiflare'),
      member('oasthatch', 'oastcrown'),
      member('roastork'),
      member('rubbun'),
    ],
    intro: 'Last door before the champion. It is hot behind it, and I like it hot.',
    defeat: 'Cooled down at last. The champion is waiting.',
  }),
];

export const SKY_SHELF_CHAMPION: TrainerDef = trainer({
  id: 'sky-shelf-champion-aurel',
  name: 'Aurel Vance',
  title: 'Champion of Halo Spire',
  role: 'champion',
  relLevel: [930, 930],
  storyPos: STORY,
  classId: 'beastmaster',
  aiProfile: 'adaptive',
  archetype: 'sky-hazards',
  plan: {
    archetype: 'hazards',
    lead: fam('rockpika'),
    keyMoves: mv('shard-scatter', 'jagged-ground'),
    switchRule: 'pivot',
    counter: 'Switch less and lead strong: knock out the setter, then trade one for one.',
  },
  members: [
    kitted('rockpika', ['shard-scatter', 'monolith-drop', 'guard-breaker', 'quick-step']),
    kitted('umbersnout', ['jagged-ground', 'tremor-stomp', 'fault-line', 'quick-step']),
    kitted('purlgob', ['riptide-rush', 'crystal-ray', 'tidal-mend', 'steady-breath']),
    kitted('jotquoll', ['jagged-ground', 'pulsar-burst', 'bedrock-pulse', 'crystal-ray']),
    kitted('oozeskip', ['jagged-ground', 'riptide-rush', 'bedrock-pulse', 'hold-fast'], {
      form: 'oozebarrow',
    }),
    kitted('cragpup', ['shard-scatter', 'monolith-drop', 'crag-crash', 'magnetic-lance']),
  ],
  intro: 'I was a lift warden before I was a champion. I still check the cables every morning. Let us begin.',
  defeat: 'The shelf has a new name to remember. Well fought, champion.',
});

const aldo = SKY_SHELF_HALL_MASTERS.find((t) => t.id === 'sky-shelf-master-aldo');
if (!aldo) throw new Error('Mindforge is missing its hall master');
const aldoEntrant: TrainerDef = {
  ...aldo,
  team: {
    ...aldo.team,
    members: aldo.team.members.map((m) =>
      m.familyId === 'humdrom' ? { ...m, formOverride: 'humseer' as FormId } : m,
    ),
  },
};

/**
 * Authored trainers who return as championship entrants (about twelve, §3.8), with their tier.
 * Hall masters return as A or B; route and hall trainers as B to D, by where they stood in the
 * region. Their teams are their authored ones, built at championship levels and stage.
 */
export const SKY_SHELF_RETURNING: readonly {
  trainerId: string;
  tier: EntrantTierName;
  trainer?: TrainerDef;
}[] = [
  { trainerId: 'sky-shelf-master-wyn', tier: 'A' },
  { trainerId: 'sky-shelf-master-marit', tier: 'A' },
  { trainerId: aldo.id, tier: 'B', trainer: aldoEntrant },
  { trainerId: 'sky-shelf-hall5-sefa', tier: 'B' },
  { trainerId: 'sky-shelf-shatter-bastian', tier: 'B' },
  { trainerId: 'sky-shelf-shatter-alder', tier: 'B' },
  { trainerId: 'sky-shelf-shatter-noor', tier: 'C' },
  { trainerId: 'sky-shelf-frost-brenna', tier: 'C' },
  { trainerId: 'sky-shelf-core-heart-vida', tier: 'C' },
  { trainerId: 'sky-shelf-falls-orrin', tier: 'C' },
  { trainerId: 'sky-shelf-lee-dusa', tier: 'D' },
  { trainerId: 'sky-shelf-meadow-quill', tier: 'D' },
];

/** Every authored trainer an entrant can return from. */
export const SKY_SHELF_RETURNABLE: readonly TrainerDef[] = [
  ...SKY_SHELF_HALL_MASTERS,
  ...SKY_SHELF_HALL_JUNIORS,
  ...SKY_SHELF_ROUTE_TRAINERS,
];

/**
 * Sky Shelf names for generated entrants: island and lift-town names, short and plain. More
 * than the generated places (about 46) so draws vary between saves.
 */
export const SKY_SHELF_ENTRANT_NAMES: readonly string[] = [
  'Aila',
  'Arno',
  'Bettany',
  'Bryn',
  'Caddo',
  'Calla',
  'Daria',
  'Dunstan',
  'Edda',
  'Emeric',
  'Fia',
  'Garrow',
  'Greer',
  'Hesper',
  'Ilse',
  'Isolde',
  'Jarrow',
  'Kestra',
  'Lio',
  'Linnea',
  'Mabry',
  'Marten',
  'Nessa',
  'Niall',
  'Odile',
  'Orrick',
  'Perrin',
  'Quenby',
  'Rhosyn',
  'Roald',
  'Saoirse',
  'Selby',
  'Talia',
  'Teodor',
  'Ula',
  'Vesper',
  'Wilda',
  'Wystan',
  'Yara',
  'Zephyrine',
  'Anselm',
  'Briony',
  'Cormac',
  'Delphine',
  'Evander',
  'Fennick',
  'Gisela',
  'Hollis',
  'Iver',
  'Juniper',
  'Kit',
  'Lowen',
  'Merryn',
  'Oriel',
  'Piran',
  'Rowena',
];
