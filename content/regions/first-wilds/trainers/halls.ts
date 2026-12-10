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
import { withHardAlternates } from './hard';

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
  // Hard and Master alternates (owner decision v0.76; `./hard.ts`) sit next to the slot they replace.
  const placed = row({ ...h.master, role: 'hallMaster', story: h.story, format: h.format });
  const master: PlacedTrainer = { ...placed, def: withHardAlternates(placed.def, h.master.id) };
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
      plan: {
        archetype: 'stall',
        lead: 'roastork',
        win: ['tombcarp', 'hexember'],
        keys: ['searing-brand', 'hold-fast', 'steady-breath', 'soul-siphon'],
        switch: 'stay',
        counter: 'Cure the burn with Recover, hit with special moves, and set up while he guards.',
      },
      team: [
        { f: 'roastork', moves: ['searing-brand', 'magma-surge', 'steady-breath', 'furnace-breath'] },
        { f: 'tombcarp', moves: ['hold-fast', 'soul-siphon', 'eerie-whisper', 'phantom-surge'] },
        { f: 'oasthatch', moves: ['searing-brand', 'magma-surge', 'blaze-rush', 'all-in-rush'] },
        { f: 'hexember', moves: ['steady-breath', 'searing-brand', 'quicksand-trap', 'magma-surge'] },
        { f: 'tektibun', moves: ['searing-brand', 'nebula-ray', 'magma-surge', 'pulsar-burst'] },
        { f: 'rakulit', moves: ['searing-brand', 'quicksand-trap', 'blaze-rush', 'tremor-stomp'] },
        { f: 'wickwing', moves: ['searing-brand', 'furnace-breath', 'talon-dive', 'magma-surge'] },
        { f: 'eeriefoal', moves: ['steady-breath', 'soul-siphon', 'eerie-whisper', 'phantom-surge'] },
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
        plan: {
          archetype: 'stall',
          lead: 'charlug',
          keys: ['searing-brand'],
          counter: 'Burns halve physical hits.',
        },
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
        plan: {
          archetype: 'stall',
          lead: 'tombcarp',
          keys: ['hold-fast', 'steady-breath'],
          switch: 'stay',
          counter: 'Set up while it guards.',
        },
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
      plan: {
        archetype: 'hazards',
        lead: 'voidhatch',
        win: ['jotquoll'],
        keys: ['shard-scatter', 'jagged-ground', 'star-alignment'],
        counter: 'Every switch pays the stones: switch less, and knock out the stone-layer first.',
      },
      team: [
        { f: 'voidhatch', moves: ['shard-scatter', 'tremor-stomp', 'eclipse-rend', 'cheap-shot'] },
        { f: 'oozeskip', moves: ['jagged-ground', 'riptide-rush', 'tremor-stomp', 'fault-line'] },
        { f: 'eonfern', moves: ['jagged-ground', 'ironbark-ram', 'tremor-stomp', 'bolide-crash'] },
        { f: 'wallowmud', moves: ['tremor-stomp', 'tectonic-crush', 'bracing-stance', 'fault-line'] },
        { f: 'jotquoll', moves: ['star-alignment', 'bedrock-pulse', 'nebula-ray', 'bolide-crash'] },
        { f: 'rubbun', moves: ['jagged-ground', 'tremor-stomp', 'crag-crash', 'quicksand-trap'] },
        { f: 'tuffcub', moves: ['shard-scatter', 'bracing-stance', 'crag-crash', 'monolith-drop'] },
        { f: 'veerpip', moves: ['crag-crash', 'talon-dive', 'monolith-drop', 'hold-fast'] },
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
        plan: {
          archetype: 'hazards',
          lead: 'tuskpup',
          keys: ['shard-scatter'],
          counter: 'Shards hurt every Kindrel sent in.',
        },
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
        plan: {
          archetype: 'hazards',
          lead: 'jotquoll',
          keys: ['jagged-ground'],
          counter: 'Caltrops stack; Air types float over them.',
        },
        team: [
          { f: 'jotquoll', moves: ['jagged-ground', 'star-alignment', 'core-eruption', 'steady-breath'] },
          { f: 'wakefoal', moves: ['jagged-ground', 'radiant-mend', 'bedrock-pulse', 'dawn-ray'] },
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
        plan: {
          archetype: 'hazards',
          lead: 'voidhatch',
          keys: ['shard-scatter', 'jagged-ground'],
          counter: 'Strike the stone-layer first.',
        },
        team: [
          { f: 'voidhatch', moves: ['shard-scatter', 'goad', 'tremor-stomp', 'hold-fast'] },
          { f: 'wallowmud', moves: ['jagged-ground', 'steady-breath', 'tectonic-crush', 'bracing-stance'] },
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
      plan: {
        archetype: 'speedControl',
        lead: 'firnfinch',
        win: ['zastrino'],
        keys: ['favouring-wind', 'biting-chill', 'quicksand-trap'],
        counter: 'The wind lasts four turns: guard through it, then strike the wind-callers.',
      },
      team: [
        { f: 'firnfinch', moves: ['favouring-wind', 'cold-snap', 'vortex-lance', 'frost-armour'] },
        { f: 'eiderpuff', moves: ['biting-chill', 'cold-snap', 'jetstream-burst', 'vortex-lance'] },
        { f: 'zastrino', moves: ['glacier-drop', 'monolith-drop', 'biting-chill', 'all-in-rush'] },
        {
          f: 'hexember',
          form: 'hexfrost',
          moves: ['quicksand-trap', 'cold-snap', 'core-eruption', 'tremor-stomp'],
        },
        { f: 'zirbud', moves: ['biting-chill', 'cold-snap', 'forest-fury', 'hold-fast'] },
        { f: 'algiloth', moves: ['permafrost-maul', 'glacier-drop', 'biting-chill', 'frost-armour'] },
        { f: 'nivisnout', moves: ['biting-chill', 'glacier-drop', 'hive-onslaught', 'frost-armour'] },
        { f: 'whirnymph', moves: ['numbing-pulse', 'arc-lance', 'vortex-lance', 'jolt-dash'] },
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
        plan: {
          archetype: 'speedControl',
          lead: 'eiderpuff',
          keys: ['favouring-wind'],
          counter: 'Count the four turns of wind.',
        },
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
        plan: {
          archetype: 'speedControl',
          lead: 'zirbud',
          keys: ['biting-chill'],
          counter: 'Slows stack while you stay in.',
        },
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
        plan: {
          archetype: 'speedControl',
          lead: 'eiderpuff',
          win: ['zastrino'],
          keys: ['favouring-wind', 'biting-chill'],
          counter: 'Guard the turn the wind rises.',
        },
        team: [
          { f: 'zastrino', moves: ['glacier-glide', 'glacier-drop', 'biting-chill', 'monolith-drop'] },
          { f: 'eiderpuff', moves: ['favouring-wind', 'cold-snap', 'jetstream-burst', 'biting-chill'] },
          { f: 'axomere', moves: ['calm-focus', 'mind-spike', 'dawn-ray', 'soul-siphon'] },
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
      plan: {
        archetype: 'weather',
        lead: 'woblobe',
        win: ['ebbpinch', 'oozeskip'],
        keys: ['rain-chant', 'storm-call', 'tidal-mend'],
        counter: 'Rain lasts five turns: resist Water, bring your own weather, or stop the callers.',
      },
      team: [
        { f: 'woblobe', moves: ['rain-chant', 'maelstrom-crush', 'riptide-rush', 'bracing-stance'] },
        { f: 'wetwader~-80', moves: ['rain-chant', 'steady-breath', 'riptide-rush', 'tide-pull'] },
        { f: 'ebbpinch~-80', moves: ['maelstrom-crush', 'fin-blade', 'tidal-mend', 'ambush-maul'] },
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
        {
          f: 'rushpip',
          form: 'rushgale',
          moves: ['deluge-beam', 'jetstream-burst', 'vortex-lance', 'undertow'],
        },
        { f: 'lampip', moves: ['lumen-ward', 'vortex-lance', 'radiant-mend', 'zenith-radiance'] },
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
        plan: {
          archetype: 'weather',
          lead: 'woblobe',
          keys: ['rain-chant'],
          counter: 'Rain makes Water strike half again as hard.',
        },
        team: [
          { f: 'woblobe', moves: ['rain-chant', 'riptide-rush', 'deluge-beam', 'bracing-stance'] },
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
        plan: {
          archetype: 'weather',
          lead: 'wetwader',
          keys: ['rain-chant', 'steady-breath'],
          counter: 'Outlast five turns of rain.',
        },
        team: [
          { f: 'wetwader', moves: ['rain-chant', 'riptide-rush', 'steady-breath', 'tide-pull'] },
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
        plan: {
          archetype: 'weather',
          lead: 'voltmite',
          keys: ['rain-chant', 'charged-field'],
          counter: 'Storm Electric never misses.',
        },
        team: [
          { f: 'voltmite', moves: ['charged-field', 'arc-lance', 'numbing-pulse', 'purge-draught'] },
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
        plan: {
          archetype: 'weather',
          lead: 'woblobe',
          win: ['rushpip'],
          keys: ['rain-chant'],
          counter: 'Stop the caller, and the sweeper loses its rain.',
        },
        team: [
          { f: 'woblobe', moves: ['rain-chant', 'riptide-rush', 'deluge-beam', 'bracing-stance'] },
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
      plan: {
        archetype: 'setupSweeper',
        lead: 'nookfern',
        win: ['yewcurl', 'exojab'],
        keys: [
          'bulwark-plating',
          'drowsy-pollen',
          'silver-mist',
          'wildwood-rite',
          'iron-stance',
          'swarm-signal',
        ],
        setup: 2,
        switch: 'preserveWinCondition',
        counter: 'Both of you strike the grower the turn it starts, and ignore the screens.',
      },
      team: [
        { f: 'nookfern', moves: ['steady-breath', 'drowsy-pollen', 'wildwood-rite', 'timber-fall'] },
        { f: 'yewcurl', moves: ['bracing-stance', 'timber-fall', 'ironbark-ram', 'fault-line'] },
        { f: 'ryefawn', moves: ['silver-mist', 'drowsy-pollen', 'timber-fall', 'steady-breath'] },
        {
          f: 'exojab',
          form: 'exopummel',
          moves: ['swarm-signal', 'iron-stance', 'hive-onslaught', 'mountain-breaker'],
        },
        { f: 'hopleaf', moves: ['swarm-signal', 'timber-fall', 'hive-onslaught', 'drowsy-pollen'] },
        { f: 'elmsprig', moves: ['bracing-stance', 'wildwood-rite', 'ironbark-ram', 'timber-fall'] },
        { f: 'oakshoot', moves: ['bulwark-plating', 'drowsy-pollen', 'anvil-drop', 'timber-fall'] },
        {
          f: 'eonfern',
          form: 'eonterran',
          moves: ['hold-fast', 'ironbark-ram', 'tremor-stomp', 'verdant-siphon'],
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
        plan: {
          archetype: 'setupSweeper',
          lead: 'nookfern',
          win: ['ryefawn'],
          keys: ['wildwood-rite', 'drowsy-pollen'],
          counter: 'Screens buy the grower time.',
        },
        team: [
          { f: 'nookfern', moves: ['steady-breath', 'drowsy-pollen', 'timber-fall', 'wildwood-rite'] },
          { f: 'ryefawn', moves: ['silver-mist', 'timber-fall', 'fault-line', 'drowsy-pollen'] },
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
        plan: {
          archetype: 'setupSweeper',
          lead: 'hopleaf',
          win: ['yewcurl'],
          keys: ['drowsy-pollen', 'bracing-stance'],
          counter: 'Sleep buys the grower time.',
        },
        team: [
          { f: 'yewcurl', moves: ['bracing-stance', 'timber-fall', 'ironbark-ram', 'steady-breath'] },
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
        plan: {
          archetype: 'setupSweeper',
          lead: 'elmsprig',
          win: ['aerofuzz'],
          keys: ['swarm-signal'],
          counter: 'Hit the grower before it is fast.',
        },
        team: [
          { f: 'elmsprig', moves: ['bracing-stance', 'timber-fall', 'ironbark-ram', 'steady-breath'] },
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
        plan: {
          archetype: 'setupSweeper',
          lead: 'oakshoot',
          win: ['exojab'],
          keys: ['bulwark-plating', 'drowsy-pollen', 'iron-stance'],
          counter: 'Strike the grower together.',
        },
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
