/**
 * The five halls of the First Wilds (track T24; trainers-competition §3.5), in story order,
 * one per hall building (`region.ts`, `FIRST_WILDS_HALL_AREAS`). The elements and
 * philosophies are the ones the hall signs already name (fire and kindling, terra and
 * endurance, ice and reflection, water and patience, grass and origin), with the story
 * outline's lines folded in where they agree (`content/story/arc.ts`). Halls differ by
 * element and by strategy: a slow-burn fire hall, a defensive terra hall, an ice doubles hall
 * that answers the player, a water hall built on timing and weather, and a grass doubles hall
 * whose team grows together.
 *
 * Band positions rise hall by hall, and each master sits above its own hall trainers. Hall
 * trainers battle as route trainers (role `route`) in the hall's format. The master stands on
 * the dais; the hall trainers flank the carpet.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import type { AreaId, CrestId, HallId, TypeId } from '../../../../src/contracts/ids';
import type { HallDef } from '../../../../src/contracts/trainer';
import { type PlacedTrainer, REGION, row, type TrainerRow } from './defs';

type HallTrainerRow = Omit<TrainerRow, 'role' | 'story' | 'format'>;

interface HallRow {
  area: string;
  identity: string;
  format: BattleFormat;
  story: number;
  crest: string;
  philosophy: string;
  teaches: string;
  master: HallTrainerRow;
  juniors: readonly HallTrainerRow[];
}

export interface FirstWildsHall {
  def: HallDef;
  master: PlacedTrainer;
  juniors: readonly PlacedTrainer[];
}

function hall(h: HallRow): FirstWildsHall {
  const master = row({ ...h.master, role: 'hallMaster', story: h.story, format: h.format });
  const juniors = h.juniors.map((j) => row({ ...j, role: 'route', story: h.story, format: h.format }));
  const town = h.area.replace(/-hall$/, '');
  const def: HallDef = {
    id: `first-wilds-${town}` as HallId,
    regionId: REGION,
    areaId: h.area as AreaId,
    relLevel: h.master.rel as RelLevel,
    storyPos: h.story,
    identity: h.identity as TypeId,
    philosophy: h.philosophy,
    format: h.format,
    leaderTeamSize: h.master.team.length,
    hallMasterId: master.def.id,
    juniorTrainerIds: juniors.map((j) => j.def.id),
    crestId: `first-wilds-${h.crest}-crest` as CrestId,
    teaches: h.teaches,
  };
  return { def, master, juniors };
}

export const FIRST_WILDS_HALLS: readonly FirstWildsHall[] = [
  hall({
    area: 'emberroot-hall',
    identity: 'fire',
    format: 'singles',
    story: 150,
    crest: 'kindling',
    philosophy: 'Kindling: heat that waits. Light it small, feed it slowly, and it outlasts any blaze.',
    teaches:
      'Status stall: burns halve physical hits and chip every turn behind guards and heals. Cure it, or hit with special moves.',
    master: {
      id: 'imre',
      name: 'Elder Imre Vaskel',
      title: 'Elder of Emberroot',
      rel: [180, 200],
      cls: 'naturalist',
      ai: 'attrition',
      plan: 'status-stall',
      team: [
        { f: 'roastork', moves: ['searing-brand', 'magma-surge', 'steady-breath', 'furnace-breath'] },
        { f: 'tombcarp~-80', moves: ['hold-fast', 'soul-siphon', 'lingering-dread', 'phantom-surge'] },
        { f: 'oasthatch~-80', moves: ['searing-brand', 'magma-surge', 'blaze-rush', 'crushing-hug'] },
        { f: 'crinoplume~-80', moves: ['steady-breath', 'nebula-ray', 'bolide-crash', 'star-alignment'] },
        { f: 'tektibun~-80', moves: ['searing-brand', 'nebula-ray', 'magma-surge', 'pulsar-burst'] },
      ],
      intro: 'A fire that rushes burns out. Mine has been lit for sixty years.',
      defeat: 'You kept your fire banked. Take the Kindling Crest.',
      at: ['emberroot-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'sabine',
        name: 'Sabine',
        title: 'Kiln apprentice',
        rel: [130, 160],
        cls: 'artificer',
        ai: 'attrition',
        plan: 'status-stall',
        team: [
          { f: 'charlug', moves: ['searing-brand', 'furnace-breath', 'blaze-rush', 'crushing-hug'] },
          { f: 'oasthatch', moves: ['searing-brand', 'magma-surge', 'steady-breath', 'kindle'] },
        ],
        intro: 'The elder says I burn too fast. Let us find out.',
        defeat: 'Too fast again.',
        at: ['emberroot-hall', 5, 9, 'right'],
      },
      {
        id: 'lukas',
        name: 'Lukas',
        title: 'Ember warden',
        rel: [130, 160],
        cls: 'warden',
        ai: 'defensive',
        plan: 'status-stall',
        team: [
          { f: 'tombcarp', moves: ['hold-fast', 'soul-siphon', 'steady-breath', 'phantom-surge'] },
          { f: 'logcub', moves: ['searing-brand', 'blaze-rush', 'steady-breath', 'furnace-breath'] },
        ],
        intro: 'No one reaches the elder cold.',
        defeat: 'Warm enough. Go up.',
        at: ['emberroot-hall', 10, 7, 'left'],
      },
    ],
  }),
  hall({
    area: 'stonecircle-hall',
    identity: 'terra',
    format: 'singles',
    story: 300,
    crest: 'standing',
    philosophy:
      'Endurance: the stones remember every battle fought among them. Stand long enough and you become one.',
    teaches:
      'Entry hazards: shards and caltrops tax every Kindrel sent in. Switch less, and strike the stone-layer first.',
    master: {
      id: 'halma',
      name: 'Elder Halma Grist',
      title: 'Elder of Stonecircle',
      rel: [300, 320],
      cls: 'warden',
      ai: 'defensive',
      plan: 'entry-hazards',
      team: [
        { f: 'voidhatch', moves: ['shard-scatter', 'goad', 'tremor-stomp', 'eclipse-rend'] },
        { f: 'oozeskip~-60', moves: ['jagged-ground', 'purge-draught', 'riptide-rush', 'tremor-stomp'] },
        { f: 'eonfern~-60', moves: ['jagged-ground', 'steady-breath', 'timber-fall', 'tremor-stomp'] },
        { f: 'rubbun~-60', moves: ['jagged-ground', 'tremor-stomp', 'crag-crash', 'quicksand-trap'] },
        { f: 'onyxcoil~-60', moves: ['shard-scatter', 'steady-breath', 'crag-crash', 'landslip-barrage'] },
        { f: 'jotquoll~-60', moves: ['star-alignment', 'bedrock-pulse', 'nebula-ray', 'bolide-crash'] },
      ],
      intro: 'Every battle in this circle is remembered. Make yours worth keeping.',
      defeat: 'I will remember that one. The Standing Crest is yours.',
      at: ['stonecircle-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'joris',
        name: 'Joris',
        title: 'Stone setter',
        rel: [250, 290],
        cls: 'warden',
        ai: 'defensive',
        plan: 'entry-hazards',
        team: [
          { f: 'tuskpup', moves: ['shard-scatter', 'steady-breath', 'crag-crash', 'frost-armour'] },
          { f: 'rubbun', moves: ['jagged-ground', 'steady-breath', 'tremor-stomp', 'dig-in'] },
        ],
        intro: 'Set your feet. This hall does not hurry.',
        defeat: 'You stood firm.',
        at: ['stonecircle-hall', 5, 9, 'right'],
      },
      {
        id: 'anneke',
        name: 'Anneke',
        title: 'Circle scribe',
        rel: [250, 290],
        cls: 'tactician',
        ai: 'strategist',
        plan: 'entry-hazards',
        team: [
          { f: 'jotquoll', moves: ['jagged-ground', 'star-alignment', 'core-eruption', 'steady-breath'] },
          { f: 'wakefoal', moves: ['jagged-ground', 'radiant-mend', 'tremor-stomp', 'dawn-ray'] },
        ],
        intro: 'I write down every battle here. Give me a good page.',
        defeat: 'A good page. Thank you.',
        at: ['stonecircle-hall', 10, 7, 'left'],
      },
      {
        id: 'matteo',
        name: 'Matteo',
        title: 'Burrow keeper',
        rel: [250, 290],
        cls: 'beastmaster',
        ai: 'attrition',
        plan: 'entry-hazards',
        team: [
          { f: 'voidhatch', moves: ['shard-scatter', 'goad', 'tremor-stomp', 'hold-fast'] },
          { f: 'wallowmud', moves: ['jagged-ground', 'steady-breath', 'tectonic-crush', 'bulwark-plating'] },
          { f: 'onyxcoil', moves: ['shard-scatter', 'steady-breath', 'crag-crash', 'sand-call'] },
        ],
        intro: 'Dig in. The elder will.',
        defeat: 'Dug out.',
        at: ['stonecircle-hall', 5, 5, 'right'],
      },
    ],
  }),
  hall({
    area: 'mirror-lake-hall',
    identity: 'ice',
    format: 'doubles',
    story: 450,
    crest: 'mirror',
    philosophy: 'Reflection: the lake shows what you bring. Change what you bring, or be carried by it.',
    teaches:
      'Speed control: a tailwind doubles their Speed for four turns. Guard or wait it out, then strike the wind-caller.',
    master: {
      id: 'ylva',
      name: 'Elder Ylva Morrow',
      title: 'Elder of Mirror Lake',
      rel: [420, 440],
      cls: 'tactician',
      ai: 'opportunist',
      plan: 'speed-control',
      team: [
        { f: 'firnfinch', moves: ['favouring-wind', 'cold-snap', 'vortex-lance', 'glacier-glide'] },
        { f: 'eiderpuff~-60', moves: ['favouring-wind', 'biting-chill', 'cold-snap', 'jetstream-burst'] },
        { f: 'algiloth~-60', moves: ['permafrost-maul', 'glacier-drop', 'whiteout', 'piston-drive'] },
        { f: 'zastrino~-60', moves: ['glacier-drop', 'mountain-breaker', 'biting-chill', 'timber-fall'] },
        {
          f: 'hexember~-60',
          form: 'hexfrost',
          moves: ['quicksand-trap', 'cold-snap', 'core-eruption', 'steady-breath'],
        },
        { f: 'zirbud~-60', moves: ['biting-chill', 'cold-snap', 'forest-fury', 'hold-fast'] },
      ],
      intro: 'Look at the ice. That is you. Now watch it change.',
      defeat: 'You changed before the ice did. The Mirror Crest is yours.',
      at: ['mirror-lake-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'ansel',
        name: 'Ansel',
        title: 'Mirror twin',
        rel: [370, 410],
        cls: 'tactician',
        ai: 'counterSpecialist',
        plan: 'speed-control',
        team: [
          { f: 'eiderpuff', moves: ['favouring-wind', 'cold-snap', 'gale-slice', 'biting-chill'] },
          { f: 'firnfinch', moves: ['glacier-glide', 'cold-snap', 'vortex-lance', 'frost-armour'] },
        ],
        intro: 'My sister fights the way I do, only backwards.',
        defeat: 'Reflected, and beaten.',
        at: ['mirror-lake-hall', 5, 9, 'right'],
      },
      {
        id: 'annika',
        name: 'Annika',
        title: 'Mirror twin',
        rel: [370, 410],
        cls: 'tactician',
        ai: 'counterSpecialist',
        plan: 'speed-control',
        team: [
          { f: 'zirbud', moves: ['biting-chill', 'cold-snap', 'forest-fury', 'hold-fast'] },
          { f: 'wynmote', moves: ['biting-chill', 'dawn-ray', 'eclipse-rend', 'cold-snap'] },
        ],
        intro: 'My brother fights the way I do, only backwards.',
        defeat: 'Two of us, and still beaten.',
        at: ['mirror-lake-hall', 10, 7, 'left'],
      },
      {
        id: 'tobias',
        name: 'Tobias',
        title: 'Frost reader',
        rel: [370, 410],
        cls: 'naturalist',
        ai: 'strategist',
        plan: 'speed-control',
        team: [
          { f: 'zastrino', moves: ['glacier-glide', 'glacier-drop', 'biting-chill', 'mountain-breaker'] },
          { f: 'eiderpuff', moves: ['favouring-wind', 'cold-snap', 'jetstream-burst', 'biting-chill'] },
          { f: 'axomere', moves: ['calm-focus', 'mind-spike', 'canopy-beam', 'steady-breath'] },
        ],
        intro: 'The frost forms the same way twice. You will not.',
        defeat: 'You did not.',
        at: ['mirror-lake-hall', 5, 5, 'right'],
      },
    ],
  }),
  hall({
    area: 'reedmouth-hall',
    identity: 'water',
    format: 'singles',
    story: 600,
    crest: 'tide',
    philosophy: 'Patience: the estuary waits for the tide, and the tide always comes.',
    teaches:
      'Weather: rain makes Water strike half again as hard for five turns. Outlast it, replace it, or stop the caller.',
    master: {
      id: 'oswin',
      name: 'Elder Oswin Tarrant',
      title: 'Elder of Reedmouth',
      rel: [520, 540],
      cls: 'artificer',
      ai: 'strategist',
      plan: 'weather-rain',
      team: [
        { f: 'woblobe', moves: ['rain-chant', 'maelstrom-crush', 'riptide-rush', 'tidal-mend'] },
        { f: 'wetwader~-80', moves: ['rain-chant', 'tidal-mend', 'riptide-rush', 'tide-pull'] },
        { f: 'ebbpinch~-80', moves: ['maelstrom-crush', 'fin-blade', 'drone-wave', 'bedrock-pulse'] },
        {
          f: 'zestink~-100',
          form: 'zestplate',
          moves: ['rain-chant', 'riptide-rush', 'anvil-drop', 'magnetic-lance'],
        },
        {
          f: 'oozeskip~-100',
          form: 'oozebarrow',
          moves: ['rain-chant', 'maelstrom-crush', 'tremor-stomp', 'corroding-claw'],
        },
        { f: 'whirnymph~-120', moves: ['storm-call', 'tempest-arc', 'vortex-lance', 'jolt-dash'] },
      ],
      intro: 'Sit. Listen to the water. Now, when you are ready, begin.',
      defeat: 'You waited for your tide. The Tide Crest is yours.',
      at: ['reedmouth-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'clem',
        name: 'Clem',
        title: 'Tide watcher',
        rel: [470, 510],
        cls: 'naturalist',
        ai: 'strategist',
        plan: 'weather-rain',
        team: [
          { f: 'woblobe', moves: ['rain-chant', 'riptide-rush', 'deluge-beam', 'tidal-mend'] },
          { f: 'ebbpinch', moves: ['rain-chant', 'fin-blade', 'deluge-beam', 'tide-pull'] },
        ],
        intro: 'The tide is turning. Hope you noticed.',
        defeat: 'You noticed.',
        at: ['reedmouth-hall', 5, 9, 'right'],
      },
      {
        id: 'ines',
        name: 'Ines',
        title: 'Net caster',
        rel: [470, 510],
        cls: 'artificer',
        ai: 'attrition',
        plan: 'weather-rain',
        team: [
          { f: 'wetwader', moves: ['rain-chant', 'riptide-rush', 'tidal-mend', 'tide-pull'] },
          {
            f: 'zestink',
            form: 'zestoxin',
            moves: ['rain-chant', 'riptide-rush', 'hold-fast', 'purge-draught'],
          },
        ],
        intro: 'Into the net with you.',
        defeat: 'Slipped right through.',
        at: ['reedmouth-hall', 10, 7, 'left'],
      },
      {
        id: 'rasmus',
        name: 'Rasmus',
        title: 'Lock keeper',
        rel: [470, 510],
        cls: 'warden',
        ai: 'defensive',
        plan: 'weather-rain',
        team: [
          { f: 'voltmite', moves: ['storm-call', 'arc-lance', 'numbing-pulse', 'purge-draught'] },
          { f: 'oozeskip', moves: ['rain-chant', 'riptide-rush', 'tremor-stomp', 'hold-fast'] },
        ],
        intro: 'The lock stays shut until I say so.',
        defeat: 'The lock is open.',
        at: ['reedmouth-hall', 5, 5, 'right'],
      },
      {
        id: 'petra',
        name: 'Petra',
        title: 'Shallows guide',
        rel: [470, 510],
        cls: 'beastmaster',
        ai: 'opportunist',
        plan: 'weather-rain',
        team: [
          { f: 'woblobe', moves: ['rain-chant', 'riptide-rush', 'deluge-beam', 'tidal-mend'] },
          { f: 'rushpip', moves: ['deluge-beam', 'undertow', 'vortex-lance', 'favouring-wind'] },
          { f: 'ebbpinch', moves: ['rain-chant', 'fin-blade', 'riptide-rush', 'tidal-mend'] },
        ],
        intro: 'The shallows look calm. Mostly.',
        defeat: 'Calm water, strong current.',
        at: ['reedmouth-hall', 10, 3, 'left'],
      },
    ],
  }),
  hall({
    area: 'rootgather-hall',
    identity: 'grass',
    format: 'doubles',
    story: 750,
    crest: 'root',
    philosophy: 'Origin: every Kindrel grew from somewhere. Change is earned, never given.',
    teaches:
      'Set-up sweeping: screens and sleep buy one Kindrel time to grow. Strike the grower together, before it is ready.',
    master: {
      id: 'maelis',
      name: 'Elder Maelis Thorne',
      title: 'Elder of Rootgather',
      rel: [640, 660],
      cls: 'beastmaster',
      ai: 'comboSpecialist',
      plan: 'setup-sweeper',
      team: [
        { f: 'nookfern', moves: ['bulwark-plating', 'drowsy-pollen', 'wildwood-rite', 'timber-fall'] },
        { f: 'yewcurl', moves: ['iron-stance', 'timber-fall', 'ironbark-ram', 'mountain-breaker'] },
        { f: 'ryefawn', moves: ['crystal-ward', 'drowsy-pollen', 'timber-fall', 'steady-breath'] },
        {
          f: 'exojab',
          form: 'exopummel',
          moves: ['swarm-signal', 'iron-stance', 'hive-onslaught', 'mountain-breaker'],
        },
        { f: 'hopleaf', moves: ['swarm-signal', 'timber-fall', 'hive-onslaught', 'drowsy-pollen'] },
        { f: 'elmsprig', moves: ['plate-up', 'wildwood-rite', 'ironbark-ram', 'steady-breath'] },
        { f: 'oakshoot', moves: ['bulwark-plating', 'drowsy-pollen', 'anvil-drop', 'ironbark-ram'] },
        {
          f: 'eonfern',
          form: 'eonterran',
          moves: ['hold-fast', 'steady-breath', 'ironbark-ram', 'tremor-stomp'],
        },
      ],
      intro: 'You have come a long way to stand among roots. Show me what you grew.',
      defeat: 'Earned, not given. The Root Crest is yours.',
      at: ['rootgather-hall', 7, 2, 'down'],
    },
    juniors: [
      {
        id: 'ada',
        name: 'Ada',
        title: 'Seed keeper',
        rel: [590, 630],
        cls: 'naturalist',
        ai: 'adaptive',
        plan: 'setup-sweeper',
        team: [
          { f: 'nookfern', moves: ['bulwark-plating', 'drowsy-pollen', 'timber-fall', 'wildwood-rite'] },
          { f: 'ryefawn', moves: ['battle-cry', 'timber-fall', 'mountain-breaker', 'drowsy-pollen'] },
        ],
        intro: 'Seeds wait a long time. I have waited for you.',
        defeat: 'Worth the wait.',
        at: ['rootgather-hall', 5, 9, 'right'],
      },
      {
        id: 'bastian',
        name: 'Bastian',
        title: 'Grove tender',
        rel: [590, 630],
        cls: 'beastmaster',
        ai: 'defensive',
        plan: 'setup-sweeper',
        team: [
          { f: 'yewcurl', moves: ['iron-stance', 'timber-fall', 'ironbark-ram', 'steady-breath'] },
          { f: 'hopleaf', moves: ['drowsy-pollen', 'timber-fall', 'hive-onslaught', 'swarm-signal'] },
        ],
        intro: 'My grove, my rules: two at a time.',
        defeat: 'Your grove now.',
        at: ['rootgather-hall', 10, 7, 'left'],
      },
      {
        id: 'kit',
        name: 'Kit',
        title: 'Sapling runner',
        rel: [590, 630],
        cls: 'combat-specialist',
        ai: 'aggressor',
        plan: 'setup-sweeper',
        team: [
          { f: 'elmsprig', moves: ['plate-up', 'timber-fall', 'ironbark-ram', 'steady-breath'] },
          {
            f: 'aerofuzz',
            form: 'aerosilk',
            moves: ['swarm-signal', 'gale-slice', 'locust-storm', 'vortex-lance'],
          },
        ],
        intro: 'Saplings grow fast. Watch!',
        defeat: 'Not fast enough.',
        at: ['rootgather-hall', 5, 5, 'right'],
      },
      {
        id: 'noor',
        name: 'Noor',
        title: 'Elder’s aide',
        rel: [590, 630],
        cls: 'tactician',
        ai: 'strategist',
        plan: 'setup-sweeper',
        team: [
          { f: 'oakshoot', moves: ['bulwark-plating', 'drowsy-pollen', 'anvil-drop', 'timber-fall'] },
          {
            f: 'eonfern',
            form: 'eonterran',
            moves: ['hold-fast', 'steady-breath', 'ironbark-ram', 'tremor-stomp'],
          },
          {
            f: 'exojab',
            form: 'exopummel',
            moves: ['iron-stance', 'hive-onslaught', 'mountain-breaker', 'swarm-signal'],
          },
        ],
        intro: 'The elder sees everyone who reaches me. Not everyone gets past.',
        defeat: 'Go on. She is expecting you.',
        at: ['rootgather-hall', 10, 3, 'left'],
      },
    ],
  }),
];

/** The hall ids in story order: what `FIRST_WILDS_REGION.hallIds` should list. */
export const FIRST_WILDS_HALL_IDS: readonly HallId[] = FIRST_WILDS_HALLS.map((h) => h.def.id);
