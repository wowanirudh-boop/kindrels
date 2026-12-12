/**
 * The five Sky Shelf halls (story bible §4.7; owner answer M4a: 5 halls in the first advanced
 * region), in story order: Starstone (astra), Updraft (air), Mindforge (psychic and metal),
 * Twinstep (combo, doubles) and Wyrmrest (dragon). Each hall has a master and three junior
 * trainers. Halls differ by element and by strategy: a defensive stone wall, a fast air
 * pivot, an exact setup hall, a doubles combo hall and a proud dragon counter hall.
 *
 * Masters field only forms of the Sky Shelf catalog. Where a family branches, or has a regional
 * form outside this catalog at the stage story position picks, the member pins the catalog form
 * of that same stage (`formOverride`); the validators check the pin matches the stage.
 */
import type { CrestId, HallId, RegionId, TypeId } from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import {
  area,
  call,
  type Facing,
  fam,
  kitted,
  member,
  mv,
  type TrainerPlacement,
  tid,
  trainer,
} from './common';
import { withDifficultyAlternates } from './difficulty';

const region: RegionId = 'sky-shelf';

/** Where the master and the three juniors stand in every hall (16 × 14 interiors, dais at the north). */
const MASTER_SPOT = { x: 8, y: 1, facing: 'down' as Facing };
const JUNIOR_SPOTS = [
  { x: 5, y: 10, facing: 'right' as Facing },
  { x: 10, y: 7, facing: 'left' as Facing },
  { x: 5, y: 4, facing: 'right' as Facing },
] as const;

interface HallBundle {
  hall: HallDef;
  master: TrainerDef;
  juniors: TrainerDef[];
}

function hall(
  h: Omit<HallDef, 'regionId' | 'hallMasterId' | 'juniorTrainerIds' | 'crestId' | 'leaderTeamSize'> & {
    master: TrainerDef;
    juniors: TrainerDef[];
  },
): HallBundle {
  const { master, juniors, ...rest } = h;
  return {
    hall: {
      ...rest,
      regionId: region,
      hallMasterId: master.id,
      juniorTrainerIds: juniors.map((j) => j.id),
      crestId: `${String(h.id)}-crest` as CrestId,
      // The size every difficulty but its own extras fields (alternates swap a slot, never add one).
      leaderTeamSize: master.team.members.filter((m) => !m.difficulties || m.difficulties.includes('normal'))
        .length,
    },
    master,
    juniors,
  };
}

const STARSTONE = hall({
  id: 'starstone-hall' as HallId,
  areaId: area('starstone-hall'),
  relLevel: [150, 170],
  storyPos: 120,
  identity: 'astra' as TypeId,
  philosophy: 'The oldest island stays up because its stone does not move. Neither should you.',
  format: 'singles',
  teaches: 'Holding ground: defence, attrition and outlasting a faster foe.',
  master: trainer({
    id: 'sky-shelf-master-orla',
    name: 'Orla Venn',
    title: 'Starstone hall master',
    role: 'hallMaster',
    relLevel: [150, 170],
    storyPos: 120,
    classId: 'warden',
    aiProfile: 'strategist',
    plan: {
      archetype: 'weather',
      lead: fam('tektibun'),
      winCondition: [fam('asterfist')],
      keyMoves: mv('star-alignment'),
      switchRule: 'preserveWinCondition',
      counter: 'Count the five turns of Starfall: guard or Brace through them, or bring an astra resister.',
    },
    archetype: 'astra-wall',
    members: withDifficultyAlternates('sky-shelf-master-orla', [
      kitted('tektibun', ['star-alignment', 'nebula-ray', 'magnetic-lance', 'magma-surge'], {
        item: 'focus-prism',
      }),
      kitted('asterfist', ['bolide-crash', 'nebula-ray', 'crushing-hug', 'iron-stance']),
      kitted('pebblume', ['nebula-ray', 'dawn-ray', 'vortex-lance', 'star-alignment'], {
        item: 'astra-charm',
      }),
      kitted('urslow', ['nebula-ray', 'bolide-crash', 'mind-spike', 'echo-burst']),
      kitted('jotquoll', ['nebula-ray', 'bedrock-pulse', 'star-alignment', 'steady-breath']),
      kitted('heedkit', ['nebula-ray', 'gloom-pulse', 'bolide-crash', 'quick-step']),
      kitted('rusefist', ['bolide-crash', 'nebula-ray', 'guard-breaker', 'cheap-shot']),
      kitted('hailcub', ['bolide-crash', 'crystal-ray', 'boulder-roll', 'hold-fast']),
    ]),
    intro: 'This island has floated longer than anyone remembers. Let us see if you can move it.',
    defeat: 'You moved it. Take the Starstone crest, and keep your feet.',
  }),
  juniors: [
    trainer({
      id: 'sky-shelf-hall1-tamsin',
      name: 'Tamsin',
      title: 'Stone keeper',
      role: 'route',
      relLevel: [110, 140],
      storyPos: 120,
      aiProfile: 'defensive',
      plan: {
        archetype: 'setupSweeper',
        lead: fam('urslow'),
        keyMoves: mv('star-alignment'),
        counter: 'Hit the aligner before its boost lands, or guard the boosted hit.',
      },
      members: [
        kitted('urslow', ['nebula-ray', 'bolide-crash', 'mind-spike', 'echo-burst']),
        kitted('rusefist', ['star-alignment', 'bolide-crash', 'nebula-ray', 'cheap-shot']),
        { ...member('pebblume'), difficulties: ['hard'] },
      ],
      intro: 'Every visitor scuffs the floor. You will not scuff mine.',
      defeat: 'Fine. Mind the dais steps.',
    }),
    trainer({
      id: 'sky-shelf-hall1-bram',
      name: 'Bram',
      title: 'Stone keeper',
      role: 'route',
      relLevel: [120, 145],
      storyPos: 120,
      aiProfile: 'attrition',
      plan: {
        archetype: 'setupSweeper',
        lead: fam('asterfist'),
        keyMoves: mv('iron-stance'),
        counter: 'Hit the stance user before it stacks its guard.',
      },
      members: [
        kitted('asterfist', ['bolide-crash', 'nebula-ray', 'crushing-hug', 'iron-stance']),
        kitted('heedkit', ['nebula-ray', 'gloom-pulse', 'bolide-crash', 'quick-step']),
        { ...member('pebblume'), difficulties: ['hard'] },
      ],
      intro: 'The stone glows when it is pleased. It is not glowing yet.',
      defeat: 'There. Now it glows.',
    }),
    trainer({
      id: 'sky-shelf-hall1-wenna',
      name: 'Wenna',
      title: 'Stone keeper',
      role: 'route',
      relLevel: [130, 150],
      storyPos: 120,
      aiProfile: 'strategist',
      plan: {
        archetype: 'weather',
        lead: fam('tektibun'),
        keyMoves: mv('star-alignment'),
        counter: 'Knock out the Starfall caller first, then the sky stays clear.',
      },
      members: [
        kitted('tektibun', ['star-alignment', 'nebula-ray', 'magnetic-lance', 'magma-surge']),
        kitted('hailcub', ['bolide-crash', 'crystal-ray', 'boulder-roll', 'hold-fast']),
        { ...member('pebblume'), difficulties: ['hard', 'master'] },
        { ...member('jotquoll'), difficulties: ['hard', 'master'] },
      ],
      intro: 'Orla let me guard the last step. Do not make her regret it.',
      defeat: 'She will forgive me. Go on up.',
    }),
  ],
});

const UPDRAFT = hall({
  id: 'updraft-hall' as HallId,
  areaId: area('updraft-hall'),
  relLevel: [300, 320],
  storyPos: 260,
  identity: 'air' as TypeId,
  philosophy: 'The gondolas never stop. A good line keeps moving and switches before it is caught.',
  format: 'singles',
  teaches: 'Tempo: speed, switching and taking the turn the foe wanted.',
  master: trainer({
    id: 'sky-shelf-master-ilka',
    name: 'Ilka Sorrel',
    title: 'Updraft hall master',
    role: 'hallMaster',
    relLevel: [300, 320],
    storyPos: 260,
    classId: 'tactician',
    aiProfile: 'adaptive',
    plan: {
      archetype: 'speedControl',
      lead: fam('rushpip'),
      keyMoves: mv('favouring-wind'),
      counter: 'Priority moves still go first in her wind; or guard and Brace until the four turns end.',
    },
    archetype: 'air-pivot',
    members: withDifficultyAlternates('sky-shelf-master-ilka', [
      kitted('rushpip', ['favouring-wind', 'vortex-lance', 'steady-breath', 'hold-fast'], {
        item: 'focus-prism',
      }),
      kitted('jetwisp', ['favouring-wind', 'talon-dive', 'quick-step', 'steady-breath'], {
        item: 'air-charm',
      }),
      kitted('folihop', ['talon-dive', 'eerie-whisper', 'steady-breath', 'hold-fast']),
      kitted('nettlepuff', ['gale-slice', 'blight-pulse', 'favouring-wind', 'quick-step']),
      kitted('nimbdip', ['favouring-wind', 'vortex-lance', 'undertow', 'talon-dive']),
      kitted('peachflit', ['vortex-lance', 'talon-dive', 'jolt-dash', 'breeze-cut']),
      kitted('uplume', ['vortex-lance', 'drone-wave', 'quick-step', 'favouring-wind']),
      kitted('plasmeda', ['numbing-pulse', 'arc-lance', 'jolt-dash', 'hold-fast']),
    ]),
    intro: 'I ran the Driftmere line for twelve years. Nobody missed a connection. Keep up.',
    defeat: 'Right on time. The Updraft crest is yours.',
  }),
  juniors: [
    trainer({
      id: 'sky-shelf-hall2-corin',
      name: 'Corin',
      title: 'Line rider',
      role: 'route',
      relLevel: [250, 280],
      storyPos: 260,
      aiProfile: 'aggressor',
      plan: {
        archetype: 'speedControl',
        lead: fam('uplume'),
        keyMoves: mv('favouring-wind'),
        counter: 'Strike first with a priority move, or guard through the wind.',
      },
      members: [
        kitted('uplume', ['favouring-wind', 'vortex-lance', 'drone-wave', 'quick-step']),
        kitted('pallidew', ['dawn-ray', 'gleam-lance', 'radiant-mend', 'hold-fast']),
      ],
      intro: 'Hold on to something. The vents are on.',
      defeat: 'You did not even sway. Impressive.',
    }),
    trainer({
      id: 'sky-shelf-hall2-sabeth',
      name: 'Sabeth',
      title: 'Line rider',
      role: 'route',
      relLevel: [260, 290],
      storyPos: 260,
      aiProfile: 'opportunist',
      plan: {
        archetype: 'speedControl',
        lead: fam('twillow'),
        keyMoves: mv('jolt-dash'),
        counter: 'Her quick strike is weak: take it and hit back hard.',
      },
      members: [
        kitted('twillow', ['vortex-lance', 'ancestral-blast', 'fault-line', 'echo-burst']),
        kitted('peachflit', ['vortex-lance', 'talon-dive', 'arc-lance', 'jolt-dash']),
      ],
      intro: 'Wind first, questions later.',
      defeat: 'Fair wind to you.',
    }),
    trainer({
      id: 'sky-shelf-hall2-dov',
      name: 'Dov',
      title: 'Line rider',
      role: 'route',
      relLevel: [270, 300],
      storyPos: 260,
      aiProfile: 'adaptive',
      plan: {
        archetype: 'speedControl',
        lead: fam('rushpip'),
        keyMoves: mv('favouring-wind'),
        counter: 'Four turns of wind: guard or Brace, then strike.',
      },
      members: [
        kitted('rushpip', ['favouring-wind', 'vortex-lance', 'deluge-beam', 'echo-burst']),
        kitted('jetwisp', ['vortex-lance', 'talon-dive', 'crushing-hug', 'quick-step']),
        kitted('folihop', ['talon-dive', 'timber-fall', 'husk-breaker', 'wraith-raid']),
      ],
      intro: 'Ilka trained me on the evening run. Let us see what that is worth.',
      defeat: 'Worth less than I hoped. Go, she is waiting.',
    }),
  ],
});

const MINDFORGE = hall({
  id: 'mindforge-hall' as HallId,
  areaId: area('mindforge-hall'),
  relLevel: [460, 480],
  storyPos: 440,
  identity: 'psychic' as TypeId,
  philosophy: 'Measure twice. A plan that is set up properly does not need luck.',
  format: 'singles',
  teaches: 'Setup and prediction: boost safely, then convert the advantage.',
  master: trainer({
    id: 'sky-shelf-master-aldo',
    name: 'Aldo Kestrel',
    title: 'Mindforge hall master',
    role: 'hallMaster',
    relLevel: [460, 480],
    storyPos: 440,
    classId: 'artificer',
    aiProfile: 'defensive',
    plan: {
      archetype: 'setupSweeper',
      lead: fam('pangroll'),
      winCondition: [fam('humdrom')],
      keyMoves: mv('bulwark-plating', 'calm-focus', 'plate-up'),
      setupStages: 2,
      switchRule: 'preserveWinCondition',
      counter: 'Stop the boosts at one: hit the booster at once, or Disrupt it; never race its boosts.',
    },
    archetype: 'psychic-metal-setup',
    members: [
      kitted('pangroll', ['bulwark-plating', 'plate-up', 'magnetic-lance', 'forge-hammer']),
      kitted('humdrom', ['calm-focus', 'mind-spike', 'nebula-ray', 'ancestral-blast']),
      kitted('irnscute', ['umbral-wave', 'magnetic-lance', 'blaze-rush', 'cheap-shot']),
      kitted('oakshoot', ['forge-hammer', 'timber-fall', 'fault-line', 'drowsy-pollen']),
      kitted('ponderlet', ['calm-focus', 'clear-mind', 'ancestral-blast', 'kinetic-shove']),
      kitted('lindhelm', ['plate-up', 'bulwark-plating', 'forge-hammer', 'horncrest-charge']),
      kitted('cuspecter', ['wraith-raid', 'forge-hammer', 'magnetic-lance', 'lingering-dread']),
      kitted('ulubell', ['calm-focus', 'steady-breath', 'mind-spike', 'phantom-surge']),
    ],
    intro: 'I have calculated this battle three ways. You lose in all of them. Prove me careless.',
    defeat: 'A fourth way. I will write it down. The Mindforge crest, as promised.',
  }),
  juniors: [
    trainer({
      id: 'sky-shelf-hall3-nell',
      name: 'Nell',
      title: 'Lattice apprentice',
      role: 'route',
      relLevel: [400, 430],
      storyPos: 440,
      aiProfile: 'strategist',
      plan: {
        archetype: 'setupSweeper',
        lead: fam('lockantler'),
        keyMoves: mv('bulwark-plating', 'plate-up'),
        counter: 'Screens fade in five turns; set up your own hits behind them.',
      },
      members: [
        kitted('lockantler', ['bulwark-plating', 'forge-hammer', 'magnetic-lance', 'quick-step']),
        kitted('pangroll', ['plate-up', 'forge-hammer', 'magnetic-lance', 'quick-step']),
        { ...member('ulubell'), difficulties: ['hard'] },
      ],
      intro: 'The machines hum in a minor key today. Bad sign for you.',
      defeat: 'Or a bad sign for me. Noted.',
    }),
    trainer({
      id: 'sky-shelf-hall3-oskar',
      name: 'Oskar',
      title: 'Lattice apprentice',
      role: 'route',
      relLevel: [410, 440],
      storyPos: 440,
      aiProfile: 'counterSpecialist',
      plan: {
        archetype: 'setupSweeper',
        lead: fam('humdrom'),
        keyMoves: mv('calm-focus'),
        counter: 'Hit the focuser before its second boost.',
      },
      members: [
        kitted('humdrom', ['calm-focus', 'mind-spike', 'nebula-ray', 'quick-step']),
        kitted('irnscute', ['bulwark-plating', 'gloom-pulse', 'magnetic-lance', 'forge-hammer']),
        { ...member('ponderlet'), difficulties: ['hard'] },
      ],
      intro: 'I can tell what you will do. Mostly.',
      defeat: 'Mostly is not enough. I see that now.',
    }),
    trainer({
      id: 'sky-shelf-hall3-petra',
      name: 'Petra',
      title: 'Lattice apprentice',
      role: 'route',
      relLevel: [420, 450],
      storyPos: 440,
      aiProfile: 'defensive',
      plan: {
        archetype: 'setupSweeper',
        lead: fam('pangroll'),
        keyMoves: mv('bulwark-plating', 'calm-focus'),
        counter: 'Screen, then boost: stop the boost, not the screen.',
      },
      members: [
        kitted('pangroll', ['bulwark-plating', 'piston-drive', 'magnetic-lance', 'quick-step']),
        kitted('ponderlet', ['calm-focus', 'clear-mind', 'ancestral-blast', 'kinetic-shove']),
        kitted('cuspecter', ['wraith-raid', 'forge-hammer', 'magnetic-lance', 'lingering-dread']),
      ],
      intro: 'Metal does not tire. Do you?',
      defeat: 'Apparently not. Go on.',
    }),
  ],
});

const TWINSTEP = hall({
  id: 'twinstep-hall' as HallId,
  areaId: area('twinstep-hall'),
  relLevel: [620, 640],
  storyPos: 600,
  philosophy: 'Two moves, one action, and the nerve to time them.',
  format: 'doubles',
  teaches: 'Combos and Coordinate: pair two allies so their moves land as one.',
  master: trainer({
    id: 'sky-shelf-master-marit',
    name: 'Marit Tallis',
    title: 'Twinstep hall master',
    role: 'hallMaster',
    relLevel: [620, 640],
    storyPos: 600,
    format: 'doubles',
    classId: 'combat-specialist',
    aiProfile: 'comboSpecialist',
    plan: {
      archetype: 'combo',
      lead: fam('plasmeda'),
      keyMoves: mv('rain-chant', 'numbing-pulse'),
      keyCalls: [call('coordinate')],
      counter: 'Break the pair: put both attacks on one half, Brace the target, Disrupt the rain caller.',
    },
    archetype: 'doubles-combo',
    members: withDifficultyAlternates('sky-shelf-master-marit', [
      kitted('plasmeda', ['numbing-pulse', 'arc-lance', 'vortex-lance', 'hold-fast']),
      kitted('purlgob', ['rain-chant', 'deluge-beam', 'breaker-slam', 'tidal-mend']),
      kitted('zestink', ['purge-draught', 'blight-pulse', 'riptide-rush', 'hold-fast'], { form: 'zestoxin' }),
      kitted('oozeskip', ['deluge-beam', 'bedrock-pulse', 'fault-line', 'hold-fast'], { form: 'oozebarrow' }),
      kitted('rheokit', ['coil-lash', 'horncrest-charge', 'jolt-dash', 'furnace-breath'], {
        form: 'rheostorm',
      }),
      kitted('pugstilt', ['mountain-breaker', 'ambush-maul', 'guard-breaker', 'quick-step']),
      kitted('pyrepray', ['blaze-rush', 'husk-breaker', 'furrow-charge', 'hold-fast']),
      kitted('lazepup', ['crag-crash', 'ambush-maul', 'crushing-hug', 'quick-step']),
    ]),
    intro: 'Down here the tide and the storm work together. Show me your pair, and your timing.',
    defeat: 'Clean timing. The Twinstep crest is yours, both halves of it.',
  }),
  juniors: [
    trainer({
      id: 'sky-shelf-hall4-ide-and-ola',
      name: 'Ide and Ola',
      title: 'Tide twins',
      role: 'route',
      relLevel: [560, 590],
      storyPos: 600,
      format: 'doubles',
      aiProfile: 'comboSpecialist',
      plan: {
        archetype: 'combo',
        lead: fam('zestink'),
        keyMoves: mv('rain-chant'),
        counter: 'Knock out the rain caller and the pair loses its combo.',
      },
      members: [
        kitted('zestink', ['rain-chant', 'blight-pulse', 'riptide-rush', 'hold-fast']),
        kitted('ebbpinch', ['riptide-rush', 'fin-blade', 'deluge-beam', 'quick-step']),
      ],
      intro: 'One of us starts it. The other one finishes it.',
      defeat: 'You finished it first. Rude, but fair.',
    }),
    trainer({
      id: 'sky-shelf-hall4-gus-and-fen',
      name: 'Gus and Fen',
      title: 'Dock partners',
      role: 'route',
      relLevel: [570, 600],
      storyPos: 600,
      format: 'doubles',
      aiProfile: 'aggressor',
      plan: {
        archetype: 'speedControl',
        lead: fam('tinsbill'),
        keyMoves: mv('numbing-pulse'),
        counter: 'Recover cures paralysis; focus the paralyser first.',
      },
      members: [
        kitted('tinsbill', ['arc-lance', 'radiant-rush', 'dawn-ray', 'numbing-pulse']),
        kitted('lazepup', ['crag-crash', 'ambush-maul', 'crushing-hug', 'quick-step']),
      ],
      intro: 'We haul nets together all day. This is easier.',
      defeat: 'Not easier. Not at all.',
    }),
    trainer({
      id: 'sky-shelf-hall4-rue-and-hal',
      name: 'Rue and Hal',
      title: 'Undershore pair',
      role: 'route',
      relLevel: [580, 610],
      storyPos: 600,
      format: 'doubles',
      aiProfile: 'disruptor',
      plan: {
        archetype: 'combo',
        lead: fam('puddlop'),
        keyMoves: mv('rain-chant'),
        counter: 'Both attacks on one of the pair breaks the combo.',
      },
      members: [
        kitted('puddlop', ['rain-chant', 'riptide-rush', 'bedrock-pulse', 'hold-fast']),
        kitted('peatsnail', ['bedrock-pulse', 'timber-fall', 'steady-breath', 'hold-fast']),
      ],
      intro: 'Marit says we argue too much to win. We will prove her wrong.',
      defeat: 'We will argue about whose fault that was.',
    }),
  ],
});

const WYRMREST = hall({
  id: 'wyrmrest-hall' as HallId,
  areaId: area('wyrmrest-hall'),
  relLevel: [760, 780],
  storyPos: 780,
  identity: 'dragon' as TypeId,
  philosophy: 'Proud, and fair. A dragon does not hide its strength, and does not abuse it.',
  format: 'singles',
  teaches: 'Reading threats: answer power with the right counter, not more power.',
  master: trainer({
    id: 'sky-shelf-master-wyn',
    name: 'Wyn Halloran',
    title: 'Wyrmrest hall master',
    role: 'hallMaster',
    relLevel: [760, 780],
    storyPos: 780,
    classId: 'beastmaster',
    aiProfile: 'counterSpecialist',
    plan: {
      archetype: 'pivot',
      lead: fam('lindhelm'),
      keyMoves: mv('plate-up'),
      switchRule: 'pivot',
      counter: 'Read the pair: Analyse, then a move that hurts both halves; punish the switch.',
    },
    archetype: 'dragon-counter',
    members: [
      kitted('lindhelm', ['horncrest-charge', 'forge-hammer', 'ancestral-blast', 'quick-step'], {
        item: 'metal-charm',
      }),
      kitted('pangroll', ['plate-up', 'piston-drive', 'magnetic-lance', 'quick-step']),
      kitted('threnwhelp', ['wraith-raid', 'ancestral-blast', 'horncrest-charge', 'dawn-ray'], {
        item: 'dragon-charm',
      }),
      kitted('twillow', ['ancestral-blast', 'mind-spike', 'vortex-lance', 'bedrock-pulse'], {
        form: 'twyrmillow',
      }),
      kitted('jaspling', ['skyrend-dive', 'ambush-maul', 'crushing-hug', 'quick-step'], {
        form: 'jaspermaw',
      }),
      kitted('ponderlet', ['horncrest-charge', 'ancestral-blast', 'furnace-breath', 'ambush-maul']),
      kitted('rheokit', ['ancestral-blast', 'coil-lash', 'furnace-breath', 'jolt-dash'], {
        form: 'rheostorm',
      }),
      kitted('cuspecter', ['wraith-raid', 'forge-hammer', 'magnetic-lance', 'lingering-dread']),
    ],
    intro: 'The academy calls this its champion hall. I call it a fair fight. Begin.',
    defeat: 'Fairly won. The Wyrmrest crest, and my respect with it.',
  }),
  juniors: [
    trainer({
      id: 'sky-shelf-hall5-esk',
      name: 'Esk',
      title: 'Wyrm warden',
      role: 'route',
      relLevel: [700, 730],
      storyPos: 780,
      aiProfile: 'aggressor',
      plan: {
        archetype: 'pivot',
        lead: fam('jaspling'),
        keyMoves: mv('granite-set'),
        counter: 'Read the switch: hit the one coming in, not the one leaving.',
      },
      members: [
        kitted('jaspling', ['skyrend-dive', 'ambush-maul', 'crushing-hug', 'quick-step'], {
          form: 'jaspermaw',
        }),
        kitted('rimspark', ['monolith-drop', 'arc-lance', 'granite-set', 'cheap-shot']),
      ],
      intro: 'The wind out here is sharp. So are we.',
      defeat: 'Sharper than us, then.',
    }),
    trainer({
      id: 'sky-shelf-hall5-merrow',
      name: 'Merrow',
      title: 'Wyrm warden',
      role: 'route',
      relLevel: [710, 740],
      storyPos: 780,
      aiProfile: 'counterSpecialist',
      plan: {
        archetype: 'pivot',
        lead: fam('lockantler'),
        keyMoves: mv('plate-up', 'bulwark-plating'),
        counter: 'The metal wall takes the hit; aim past it at the dragon.',
      },
      members: [
        kitted('lockantler', ['plate-up', 'bulwark-plating', 'forge-hammer', 'crag-crash']),
        kitted('threnwhelp', ['wraith-raid', 'ancestral-blast', 'dawn-ray', 'horncrest-charge']),
      ],
      intro: 'Old dragons remember old battles. This one will remember you.',
      defeat: 'Kindly, I think.',
    }),
    trainer({
      id: 'sky-shelf-hall5-sefa',
      name: 'Sefa',
      title: 'Wyrm warden',
      role: 'route',
      relLevel: [720, 750],
      storyPos: 780,
      aiProfile: 'adaptive',
      plan: {
        archetype: 'pivot',
        lead: fam('lindhelm'),
        keyMoves: mv('plate-up'),
        counter: 'Carry a move that hurts both dragon and metal.',
      },
      members: [
        kitted('lindhelm', ['plate-up', 'horncrest-charge', 'forge-hammer', 'quick-step']),
        kitted('ponderlet', ['horncrest-charge', 'ancestral-blast', 'furnace-breath', 'ambush-maul']),
        kitted('riftspin', ['arc-lance', 'crystal-ray', 'locust-storm', 'jolt-dash']),
      ],
      intro: 'Wyn watches every match. Make this one worth watching.',
      defeat: 'It was. Go up.',
    }),
  ],
});

const BUNDLES: readonly HallBundle[] = [STARSTONE, UPDRAFT, MINDFORGE, TWINSTEP, WYRMREST];

/** The halls in story order; `SKY_SHELF_REGION.hallIds` should list these ids (see the PR). */
export const SKY_SHELF_HALLS: readonly HallDef[] = BUNDLES.map((b) => b.hall);
/**
 * Every type a hall specialises in. `HallDef.identity` holds one type, so Mindforge's second
 * (metal) is listed here; Twinstep is a strategy hall (combos in doubles) with no element.
 */
export const SKY_SHELF_HALL_TYPES: Readonly<Record<string, readonly TypeId[]>> = {
  'starstone-hall': ['astra'],
  'updraft-hall': ['air'],
  'mindforge-hall': ['psychic', 'metal'],
  'twinstep-hall': [],
  'wyrmrest-hall': ['dragon'],
};
export const SKY_SHELF_HALL_IDS: readonly HallId[] = SKY_SHELF_HALLS.map((h) => h.id);
export const SKY_SHELF_HALL_MASTERS: readonly TrainerDef[] = BUNDLES.map((b) => b.master);
export const SKY_SHELF_HALL_JUNIORS: readonly TrainerDef[] = BUNDLES.flatMap((b) => b.juniors);

/** Masters on the dais, juniors along the hall floor. */
export const SKY_SHELF_HALL_PLACEMENTS: readonly TrainerPlacement[] = BUNDLES.flatMap((b) => [
  { trainerId: b.master.id, areaId: b.hall.areaId, ...MASTER_SPOT },
  ...b.juniors.map((j, i) => ({
    trainerId: tid(j.id),
    areaId: b.hall.areaId,
    ...(JUNIOR_SPOTS[i] as (typeof JUNIOR_SPOTS)[number]),
  })),
]);
