/**
 * The six halls of the Fjord Isles (track T24; story bible §4.5): each hall's master and three
 * hall trainers, and its `HallDef`. Halls differ by element and by strategy:
 *
 * 1. Harrowhaven Hall — water and ice weather: a master who calls the squall.
 * 2. Pinecrest Hall — ghost: quiet, patient, and harder than it looks.
 * 3. Windroost Hall — air: gusts off the cliffs and a long drop.
 * 4. Beaconholm Hall — metal: a miners' hall, honest work, heavy hitters.
 * 5. Steamholt Hall — fire: a spa keeper's warm welcome and hot temper.
 * 6. Northsound Hall — doubles: two ferry pilots who fight as one crew.
 *
 * Story order follows the walk (`FJORD_PLACES`): the Windroost door on the Cliff Walk comes
 * before Beaconholm, which is up the cliffs, so Windroost is the third hall and Beaconholm the
 * fourth (the bible's own list differs in places; the world track's buildings are binding).
 * Hall trainers have the route role (their prize is a route trainer's, `content/economy`).
 */
import type {
  AreaId,
  CallId,
  CrestId,
  FamilyId,
  HallId,
  MoveId,
  TrainerId,
  TypeId,
} from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import { m, mk, type PlacedTrainer, placed, trainer } from './define';

// ---- 1. Harrowhaven Hall: water and ice weather (story 100)
const harrow = {
  master: trainer({
    id: 'fjord-hall-harrow-master',
    name: 'Sigrun Vale',
    title: 'Squall Caller',
    role: 'hallMaster',
    relLevel: [180, 180],
    storyPos: 100,
    classId: 'naturalist',
    aiProfile: 'strategist',
    archetype: 'rain weather',
    plan: {
      archetype: 'weather',
      lead: 'kelpcalf' as FamilyId,
      winCondition: ['kvalfin', 'kipscut'] as FamilyId[],
      keyMoves: ['rain-chant', 'iron-stance', 'regal-poise'] as MoveId[],
      setupStages: 1,
      counter:
        'Rain lasts five turns: spend them on Water-resistant Kindrels, hit back with Grass or Electric, or call your own weather.',
    },
    members: [
      mk('kelpcalf', {
        moves: ['rain-chant', 'breaker-slam', 'alloy-lash', 'steady-breath'],
        item: 'bark-vest',
      }),
      mk('kvalfin', {
        moves: ['rain-chant', 'breaker-slam', 'crushing-hug', 'regal-poise'],
        item: 'weighted-band',
      }),
      mk('kipscut', { moves: ['rain-chant', 'breaker-slam', 'sweep-kick', 'iron-stance'] }),
      mk('langlet', { moves: ['rain-chant', 'breaker-slam', 'glacier-glide', 'steady-breath'] }),
      m('nacrab'),
      m('newtflick'),
      m('eiderpuff'),
      m('hoarsprig'),
    ],
    intro: ['The squall turns twice a day in Harrowhaven.', 'Let us see which way it turns for you.'],
    defeat: ['You read the weather better than I called it.', 'Take the Squall Crest.'],
    after: ['The next hall is in Pinecrest, past Heather Moor. Ghost type.'],
  }),
  juniors: [
    trainer({
      id: 'fjord-hall-harrow-1',
      name: 'Ivar',
      title: 'Rain Runner',
      role: 'route',
      relLevel: [110, 130],
      storyPos: 100,
      aiProfile: 'aggressor',
      members: [
        mk('kelpcalf', { moves: ['rain-chant', 'breaker-slam', 'current-ram', 'tide-pull'] }),
        m('hoarsprig'),
      ],
      intro: ['Rain first, then the master.'],
      defeat: ['Soaked through. Go on, then.'],
      after: ['Rain makes Water moves hit harder. Grass and Water Kindrels shrug them off.'],
    }),
    trainer({
      id: 'fjord-hall-harrow-2',
      name: 'Elin',
      title: 'Sleet Caller',
      role: 'route',
      relLevel: [130, 150],
      storyPos: 100,
      aiProfile: 'disruptor',
      members: [
        mk('langlet', { moves: ['rain-chant', 'steady-breath', 'breaker-slam', 'glacier-glide'] }),
        m('crysflit'),
      ],
      intro: ['Sleet slows everything down. Even you.'],
      defeat: ['Not slow enough, it seems.'],
      after: ['Rain or sleet, a squall lasts five turns. Count them.'],
    }),
    trainer({
      id: 'fjord-hall-harrow-3',
      name: 'Aksel',
      title: 'Storm Watcher',
      role: 'route',
      relLevel: [150, 160],
      storyPos: 100,
      aiProfile: 'opportunist',
      members: [
        mk('kryokit', { moves: ['snow-song', 'frost-lance', 'frost-armour', 'glacier-glide'] }),
        m('eiderpuff'),
      ],
      intro: ['I watch the sky so Sigrun does not have to.'],
      defeat: ['The sky did not warn me about you.'],
      after: ['Call your own weather and hers is gone. Sigrun calls the squall first.'],
    }),
  ],
};

// ---- 2. Pinecrest Hall: ghost (story 250)
const pinecrest = {
  master: trainer({
    id: 'fjord-hall-pinecrest-master',
    name: 'Halvard Mott',
    title: 'Bell-Ringer',
    role: 'hallMaster',
    relLevel: [300, 300],
    storyPos: 250,
    classId: 'tactician',
    aiProfile: 'attrition',
    archetype: 'stall and status',
    plan: {
      archetype: 'stall',
      lead: 'lurewisp' as FamilyId,
      winCondition: ['threnwhelp'] as FamilyId[],
      keyMoves: ['drowsy-pollen', 'lingering-dread', 'soul-siphon'] as MoveId[],
      counter:
        'Switch out of confusion, cure sleep with Recover, and hit harder than the ghosts heal with Dark or Ghost moves.',
    },
    members: [
      mk('lurewisp', {
        moves: ['drowsy-pollen', 'lingering-dread', 'canopy-beam', 'sap-sip'],
      }),
      mk('threnwhelp', { moves: ['regal-poise', 'soul-siphon', 'ancestral-blast', 'eerie-whisper'] }),
      mk('newtflick', { moves: ['fin-blade', 'lingering-dread', 'breaker-slam', 'eerie-whisper'] }),
      mk('kirkskate', { moves: ['soul-siphon', 'eerie-whisper', 'wisp-bolt', 'steady-breath'] }),
      m('inkwisp'),
      m('jinxnip'),
      m('limbopus'),
      m('quobwrack'),
    ],
    intro: ['Sit a while. The bell rings when it is ready.', 'So do my Kindrels.'],
    defeat: ['Patience answered patience.', 'The Hush Crest is yours.'],
    after: ['Windroost Hall is next, on the Cliff Walk. Air Kindrels.'],
  }),
  juniors: [
    trainer({
      id: 'fjord-hall-pinecrest-1',
      name: 'Brita',
      title: 'Candle Keeper',
      role: 'route',
      relLevel: [230, 250],
      storyPos: 250,
      aiProfile: 'defensive',
      members: [
        mk('inkwisp', { moves: ['steady-breath', 'soul-siphon', 'hold-fast', 'wisp-bolt'] }),
        m('jinxnip'),
      ],
      intro: ['Mind the candles. They go out when you lose.'],
      defeat: ['Dark already? That was quick.'],
      after: ['My ghosts heal as they go. Hit harder than they heal: Dark moves bite.'],
    }),
    trainer({
      id: 'fjord-hall-pinecrest-2',
      name: 'Osvald',
      title: 'Sexton',
      role: 'route',
      relLevel: [240, 260],
      storyPos: 250,
      aiProfile: 'attrition',
      members: [
        mk('lurewisp', { moves: ['drowsy-pollen', 'canopy-beam', 'sap-sip', 'hold-fast'] }),
        mk('inkwisp', { moves: ['lingering-dread', 'wisp-bolt', 'eerie-whisper', 'steady-breath'] }),
      ],
      intro: ['I sweep this hall every evening. You are in the way.'],
      defeat: ['Fine. Walk on, then.'],
      after: ['Confused? Switch out and it clears. Recover wakes a sleeper.'],
    }),
    trainer({
      id: 'fjord-hall-pinecrest-3',
      name: 'Tora',
      title: 'Mist Walker',
      role: 'route',
      relLevel: [250, 270],
      storyPos: 250,
      aiProfile: 'disruptor',
      members: [
        mk('limbopus', { moves: ['soul-siphon', 'steady-breath', 'undertow', 'hold-fast'] }),
        mk('jinxnip', { moves: ['soul-siphon', 'steady-breath', 'halo-strike', 'dig-in'] }),
      ],
      intro: ['You cannot hit what you cannot see.'],
      defeat: ['You saw well enough.'],
      after: ['They drain what they deal. A long fight is Halvard’s fight.'],
    }),
  ],
};

// ---- 3. Windroost Hall on the Cliff Walk: air (story 400)
const windroost = {
  master: trainer({
    id: 'fjord-hall-windroost-master',
    name: 'Brynja Fell',
    title: 'Cliff Diver',
    role: 'hallMaster',
    relLevel: [420, 420],
    storyPos: 400,
    classId: 'combat-specialist',
    aiProfile: 'aggressor',
    archetype: 'speed control',
    plan: {
      archetype: 'speedControl',
      lead: 'leewing' as FamilyId,
      winCondition: ['twillow', 'lomskitter'] as FamilyId[],
      keyMoves: ['favouring-wind', 'biting-chill'] as MoveId[],
      counter:
        'The wind lasts four turns: guard, brace or switch to a sturdy Kindrel until it drops; priority still goes first.',
    },
    members: [
      mk('leewing', {
        moves: ['favouring-wind', 'talon-dive', 'glacier-glide', 'biting-chill'],
        item: 'weighted-band',
      }),
      mk('twillow', {
        form: 'typhillow',
        moves: ['favouring-wind', 'vortex-lance', 'talon-dive', 'biting-chill'],
        item: 'focus-prism',
      }),
      mk('lomskitter', { moves: ['favouring-wind', 'vortex-lance', 'rime-dart', 'hold-fast'] }),
      mk('firnfinch', { moves: ['frost-lance', 'gale-slice', 'biting-chill', 'glacier-glide'] }),
      mk('nettlepuff', { moves: ['favouring-wind', 'blight-pulse', 'gale-slice', 'hold-fast'] }),
      m('tizzfly', 'tizzhawk'),
      m('lullmoth'),
      m('aerofuzz', 'aerosilk'),
    ],
    intro: ['The wind off these cliffs never waits.', 'Neither will I.'],
    defeat: ['You kept your feet in my gale.', 'The Gale Crest, with my respect.'],
    after: ['Beaconholm is at the top of the walk. Its hall is Metal.'],
  }),
  juniors: [
    trainer({
      id: 'fjord-hall-windroost-1',
      name: 'Aud',
      title: 'Glider',
      role: 'route',
      relLevel: [350, 370],
      storyPos: 400,
      aiProfile: 'aggressor',
      members: [
        mk('leewing', { moves: ['talon-dive', 'glacier-glide', 'quick-step', 'biting-chill'] }),
        m('nettlepuff'),
      ],
      intro: ['Up here, the first strike is the only strike.'],
      defeat: ['Then I struck second.'],
      after: ['Up here, the first strike wins. Priority moves strike first.'],
    }),
    trainer({
      id: 'fjord-hall-windroost-2',
      name: 'Kjell',
      title: 'Updraft Rider',
      role: 'route',
      relLevel: [360, 380],
      storyPos: 400,
      aiProfile: 'opportunist',
      members: [
        mk('lomskitter', { moves: ['favouring-wind', 'vortex-lance', 'hold-fast', 'rime-dart'] }),
        m('tizzfly'),
      ],
      intro: ['Feel that draught? Brynja keeps the doors open.'],
      defeat: ['Blown clean off the ledge.'],
      after: ['The wind I call lasts four turns. Guard or switch and it dies down.'],
    }),
    trainer({
      id: 'fjord-hall-windroost-3',
      name: 'Randi',
      title: 'Gull Keeper',
      role: 'route',
      relLevel: [370, 390],
      storyPos: 400,
      aiProfile: 'adaptive',
      members: [
        mk('firnfinch', { moves: ['biting-chill', 'frost-lance', 'gale-slice', 'glacier-glide'] }),
        mk('eiderpuff', { moves: ['biting-chill', 'frost-lance', 'gale-slice', 'steady-breath'] }),
      ],
      intro: ['My birds have watched you since the stairs.'],
      defeat: ['They will watch you leave, too.'],
      after: ['Slow them down and the race turns. Brynja chills you before she strikes.'],
    }),
  ],
};

// ---- 4. Beaconholm Hall: metal (story 500)
const beaconholm = {
  master: trainer({
    id: 'fjord-hall-beaconholm-master',
    name: 'Torvald Rask',
    title: 'Foundry Master',
    role: 'hallMaster',
    relLevel: [520, 520],
    storyPos: 500,
    classId: 'warden',
    aiProfile: 'defensive',
    archetype: 'entry hazards and walls',
    plan: {
      archetype: 'hazards',
      lead: 'jagscale' as FamilyId,
      winCondition: ['lockantler', 'lindhelm'] as FamilyId[],
      keyMoves: ['shard-scatter', 'plate-up', 'venom-dose'] as MoveId[],
      setupStages: 2,
      switchRule: 'stay',
      counter:
        'Every switch pays the shards: pick your answer once and stay in; special moves and Fire break the plated walls.',
    },
    members: [
      mk('jagscale', {
        form: 'jagbastion',
        moves: ['shard-scatter', 'plate-up', 'crystal-ray', 'alloy-lash'],
        item: 'bark-vest',
      }),
      mk('lockantler', { moves: ['plate-up', 'forge-hammer', 'alloy-lash', 'steady-breath'] }),
      mk('leadwart', {
        moves: ['venom-dose', 'blight-pulse', 'breaker-slam', 'plate-up'],
        item: 'calm-pendant',
      }),
      mk('lodestride', { moves: ['searing-brand', 'magnetic-lance', 'plate-up', 'steady-breath'] }),
      mk('lindhelm', { moves: ['ancestral-blast', 'alloy-lash', 'plate-up', 'crushing-hug'] }),
      m('clackpip'),
      m('cogwhorl'),
      m('cragpup'),
    ],
    intro: ['Miners built this hall, stone by stone.', 'Hit it as hard as you like.'],
    defeat: ['Honest work, that. The Anvil Crest is yours.'],
    after: ['Go on to Steamholt, past the glacier and the vents. Fire hall.'],
  }),
  juniors: [
    trainer({
      id: 'fjord-hall-beaconholm-1',
      name: 'Hjalmar',
      title: 'Smith',
      role: 'route',
      relLevel: [440, 460],
      storyPos: 500,
      aiProfile: 'defensive',
      members: [
        mk('zincoil', { moves: ['plate-up', 'drone-wave', 'gear-grind', 'furrow-charge'] }),
        mk('leadwart', { moves: ['venom-dose', 'blight-pulse', 'plate-up', 'breaker-slam'] }),
      ],
      intro: ['Every dent tells me something. Make one.'],
      defeat: ['That one tells me plenty.'],
      after: ['Walls and venom wear you down slowly. Fire melts metal.'],
    }),
    trainer({
      id: 'fjord-hall-beaconholm-2',
      name: 'Sunniva',
      title: 'Welder',
      role: 'route',
      relLevel: [450, 470],
      storyPos: 500,
      aiProfile: 'strategist',
      members: [
        mk('lockantler', { moves: ['plate-up', 'forge-hammer', 'alloy-lash', 'steady-breath'] }),
        m('cogwhorl'),
      ],
      intro: ['Hold still. This needs a steady seam.'],
      defeat: ['Seam split. Good hit.'],
      after: ['Plate Up stops physical hits, not special ones. Remember that for Torvald.'],
    }),
    trainer({
      id: 'fjord-hall-beaconholm-3',
      name: 'Bendik',
      title: 'Rigger',
      role: 'route',
      relLevel: [460, 480],
      storyPos: 500,
      aiProfile: 'counterSpecialist',
      members: [
        mk('jagscale', {
          form: 'jagbastion',
          moves: ['shard-scatter', 'alloy-lash', 'crystal-ray', 'plate-up'],
        }),
        m('clackpip'),
      ],
      intro: ['Heavy loads, heavy hitters. Ready?'],
      defeat: ['Dropped the load. Torvald is up the ramp.'],
      after: ['Shards bite every Kindrel you send in. Switch less; pick your answer once.'],
    }),
  ],
};

// ---- 5. Steamholt Hall: fire (story 720)
const steamholt = {
  master: trainer({
    id: 'fjord-hall-steamholt-master',
    name: 'Ottilie Brann',
    title: 'Spa Keeper',
    role: 'hallMaster',
    relLevel: [700, 700],
    storyPos: 720,
    classId: 'beastmaster',
    aiProfile: 'comboSpecialist',
    archetype: 'set-up sweeper',
    plan: {
      archetype: 'setupSweeper',
      lead: 'kandlit' as FamilyId,
      winCondition: ['kettoad', 'oasthatch'] as FamilyId[],
      keyMoves: ['kindle', 'searing-brand'] as MoveId[],
      setupStages: 2,
      switchRule: 'preserveWinCondition',
      counter: 'Never give a Kindler a free turn: strike it at once, or stop it with paralysis or sleep.',
    },
    members: [
      mk('kandlit', { moves: ['searing-brand', 'kindle', 'dawn-ray', 'radiant-mend'] }),
      mk('kettoad', {
        moves: ['kindle', 'furnace-breath', 'prism-dart', 'steady-breath'],
        item: 'focus-prism',
      }),
      mk('oasthatch', {
        form: 'oastcrown',
        moves: ['kindle', 'furnace-breath', 'arc-lance', 'steady-breath'],
        item: 'calm-pendant',
      }),
      mk('charlug', {
        form: 'chartusk',
        moves: ['kindle', 'furnace-breath', 'gleam-lance', 'searing-brand'],
      }),
      mk('logcub', { moves: ['blaze-rush', 'bramble-swipe', 'searing-brand', 'dig-in'] }),
      mk('kolskink', { moves: ['quicksand-trap', 'fault-line', 'crystal-ray', 'steady-breath'] }),
      m('knotnymph'),
      m('quagback'),
    ],
    intro: ['Welcome, welcome! Towels by the door.', 'Now then. Let us turn up the heat.'],
    defeat: ['Ha! You kept your head in the steam.', 'The Ember Crest. Come back for a bath.'],
    after: ['Last hall is Northsound, over the Basalt Flats. Two on two.'],
  }),
  juniors: [
    trainer({
      id: 'fjord-hall-steamholt-1',
      name: 'Hanne',
      title: 'Bath Keeper',
      role: 'route',
      relLevel: [620, 640],
      storyPos: 720,
      aiProfile: 'attrition',
      members: [
        mk('kettoad', { moves: ['kindle', 'furnace-breath', 'steady-breath', 'prism-dart'] }),
        m('quagback'),
      ],
      intro: ['The water is lovely. The battle is not.'],
      defeat: ['Out you go, then. Mind the steps.'],
      after: ['Each Kindle makes the next blast hotter. Hit it before it stacks.'],
    }),
    trainer({
      id: 'fjord-hall-steamholt-2',
      name: 'Eilif',
      title: 'Stoker',
      role: 'route',
      relLevel: [630, 650],
      storyPos: 720,
      aiProfile: 'aggressor',
      members: [
        mk('logcub', { moves: ['searing-brand', 'blaze-rush', 'bramble-swipe', 'dig-in'] }),
        m('kolskink'),
      ],
      intro: ['I keep the boilers fed. You look like fuel.'],
      defeat: ['Burnt out. Fair enough.'],
      after: ['A burn halves your physical hits. Damp Moss keeps it off.'],
    }),
    trainer({
      id: 'fjord-hall-steamholt-3',
      name: 'Marit',
      title: 'Kiln Hand',
      role: 'route',
      relLevel: [640, 660],
      storyPos: 720,
      aiProfile: 'strategist',
      members: [
        mk('charlug', { form: 'chartusk', moves: ['kindle', 'furnace-breath', 'gleam-lance', 'dig-in'] }),
        mk('oasthatch', {
          form: 'oastcrown',
          moves: ['kindle', 'furnace-breath', 'arc-lance', 'steady-breath'],
        }),
      ],
      intro: ['Ottilie smiles. I do not. Let us begin.'],
      defeat: ['All right. I smiled a little.'],
      after: ['Ottilie burns your hitters, then Kindles. Never give her a free turn.'],
    }),
  ],
};

// ---- 6. Northsound Hall: doubles (story 840)
const northsound = {
  master: trainer({
    id: 'fjord-hall-northsound-master',
    name: 'Jens and Maren Arvik',
    title: 'Ferry Pilots',
    role: 'hallMaster',
    relLevel: [790, 790],
    storyPos: 840,
    classId: 'tactician',
    aiProfile: 'comboSpecialist',
    archetype: 'doubles synergy',
    format: 'doubles',
    plan: {
      archetype: 'doublesSynergy',
      lead: 'kipscut' as FamilyId,
      winCondition: ['kipscut', 'rheokit'] as FamilyId[],
      keyMoves: ['fault-line', 'numbing-pulse', 'hold-fast'] as MoveId[],
      keyCalls: ['coordinate'] as CallId[],
      counter:
        'Break the pair: knock out the Fault Line user first, then bring the flier down with Electric, Ice or Rock.',
    },
    members: [
      mk('kipscut', { moves: ['fault-line', 'breaker-slam', 'iron-stance', 'guard-breaker'] }),
      mk('lomskitter', { moves: ['vortex-lance', 'biting-chill', 'thought-lance', 'hold-fast'] }),
      mk('rheokit', {
        form: 'rheostorm',
        moves: ['numbing-pulse', 'coil-lash', 'ancestral-blast', 'jolt-dash'],
      }),
      mk('kvalfin', { moves: ['breaker-slam', 'crag-crash', 'regal-poise', 'ancestral-blast'] }),
      mk('lithgaze', {
        form: 'lithglyph',
        moves: ['miasma-wave', 'crystal-ray', 'calm-focus', 'mind-spike'],
      }),
      m('lunspur', 'lunswell'),
      m('quiddle'),
      m('folihop', 'foliscythe'),
    ],
    intro: ['Two pilots, one crew.', 'You steer, we answer. Ready to cast off?'],
    defeat: ['Clean crossing. The Tide Crest is yours.', 'Northsound will remember this.'],
    after: ['Six crests. The arena gate is in the yard here. Go win it.'],
  }),
  juniors: [
    trainer({
      id: 'fjord-hall-northsound-1',
      name: 'Torunn and Even',
      title: 'Deckhands',
      role: 'route',
      relLevel: [720, 740],
      storyPos: 840,
      aiProfile: 'comboSpecialist',
      format: 'doubles',
      members: [
        mk('kipscut', { moves: ['fault-line', 'breaker-slam', 'hold-fast', 'iron-stance'] }),
        mk('lomskitter', { moves: ['vortex-lance', 'hold-fast', 'biting-chill', 'thought-lance'] }),
      ],
      intro: ['Two of us, two of yours. Fair is fair.'],
      defeat: ['Overboard, both of us.'],
      after: ['Fault Line shakes everyone but a flier. Stop the shaker first.'],
    }),
    trainer({
      id: 'fjord-hall-northsound-2',
      name: 'Sindre',
      title: 'Ferry Bosun',
      role: 'route',
      relLevel: [730, 750],
      storyPos: 840,
      aiProfile: 'adaptive',
      format: 'doubles',
      members: [
        mk('kvalfin', { moves: ['breaker-slam', 'crag-crash', 'hold-fast', 'regal-poise'] }),
        mk('quiddle', { moves: ['crushing-hug', 'crystal-ray', 'gale-slice', 'hold-fast'] }),
      ],
      intro: ['On this deck, everyone pulls together.'],
      defeat: ['You pulled harder.'],
      after: ['Hit the one that helps the other. A pair falls apart without its helper.'],
    }),
    trainer({
      id: 'fjord-hall-northsound-3',
      name: 'Live',
      title: 'Navigator',
      role: 'route',
      relLevel: [740, 760],
      storyPos: 840,
      aiProfile: 'strategist',
      format: 'doubles',
      members: [
        mk('lithgaze', {
          form: 'lithglyph',
          moves: ['miasma-wave', 'crystal-ray', 'hold-fast', 'calm-focus'],
        }),
        mk('crysflit', { moves: ['numbing-pulse', 'arc-lance', 'frost-lance', 'hold-fast'] }),
      ],
      intro: ['I have charted every line you could take.'],
      defeat: ['Except that one. Noted.'],
      after: ['A guarding Kindrel takes nothing this turn. Hit its partner instead.'],
    }),
  ],
};

interface HallSpec {
  hall: string;
  identity?: TypeId;
  philosophy: string;
  teaches: string;
  crest: string;
  trainers: { master: TrainerDef; juniors: TrainerDef[] };
}

const SPECS: readonly HallSpec[] = [
  {
    hall: 'harrow-hall',
    identity: 'water' as TypeId,
    philosophy: 'The weather is a teammate: call it, then fight inside it.',
    teaches: 'weather: setting it, and fielding Kindrels that thrive in rain and hail',
    crest: 'squall-crest',
    trainers: harrow,
  },
  {
    hall: 'pinecrest-hall',
    identity: 'ghost' as TypeId,
    philosophy: 'Quiet and patient; the long game wins.',
    teaches: 'status and stamina: wearing a foe down instead of racing it',
    crest: 'hush-crest',
    trainers: pinecrest,
  },
  {
    hall: 'windroost-hall',
    identity: 'air' as TypeId,
    philosophy: 'Strike first and keep the pressure on.',
    teaches: 'speed and the first strike: when to attack and when to switch out',
    crest: 'gale-crest',
    trainers: windroost,
  },
  {
    hall: 'beaconholm-hall',
    identity: 'metal' as TypeId,
    philosophy: 'Honest work: stand firm and hit hard.',
    teaches: 'defence and matchups: breaking a wall with the right type',
    crest: 'anvil-crest',
    trainers: beaconholm,
  },
  {
    hall: 'steamholt-hall',
    identity: 'fire' as TypeId,
    philosophy: 'A warm welcome and a hot temper.',
    teaches: 'burns and pressure: playing around lasting damage',
    crest: 'ember-crest',
    trainers: steamholt,
  },
  {
    hall: 'northsound-hall',
    philosophy: 'Two as one crew: every move covers a partner.',
    teaches: 'doubles: targeting, partner cover and Coordinate',
    crest: 'tide-crest',
    trainers: northsound,
  },
];

/** The halls in story order (the region's `hallIds`). */
export const FJORD_HALL_IDS: readonly HallId[] = SPECS.map((s) => s.hall as HallId);

/** Story position and band position of each hall, from its master. */
export const FJORD_HALLS: readonly HallDef[] = SPECS.map((s) => {
  const master = s.trainers.master;
  return {
    id: s.hall as HallId,
    regionId: 'fjord',
    areaId: s.hall as AreaId,
    relLevel: master.relLevel,
    storyPos: master.storyPos,
    ...(s.identity ? { identity: s.identity } : {}),
    philosophy: s.philosophy,
    format: master.format,
    leaderTeamSize: master.team.members.length,
    hallMasterId: master.id,
    juniorTrainerIds: s.trainers.juniors.map((j) => j.id as TrainerId),
    crestId: s.crest as CrestId,
    teaches: s.teaches,
  };
});

/** Every hall trainer and master, placed in its hall's interior. */
export const FJORD_HALL_TRAINERS: readonly PlacedTrainer[] = SPECS.flatMap((s) => [
  ...s.trainers.juniors.map((t) => placed(s.hall, t)),
  placed(s.hall, s.trainers.master),
]);
