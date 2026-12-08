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
import { area, type Facing, kitted, member, type TrainerPlacement, tid, trainer } from './common';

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
      leaderTeamSize: master.team.members.length,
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
    aiProfile: 'defensive',
    archetype: 'astra-wall',
    members: [
      kitted('tektibun', ['starfall-rite', 'nebula-ray', 'magnetic-lance', 'quick-step'], {
        item: 'astra-charm',
      }),
      kitted('asterfist', ['bolide-crash', 'nebula-ray', 'crushing-hug', 'iron-stance'], {
        item: 'weighted-band',
      }),
      kitted('hailcub', ['bolide-crash', 'crystal-ray', 'fault-line', 'hold-fast']),
      kitted('heedkit', ['nebula-ray', 'umbral-wave', 'bolide-crash', 'quick-step']),
      kitted('rusefist', ['bolide-crash', 'nebula-ray', 'guard-breaker', 'quick-step']),
    ],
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
      members: [member('heedkit'), member('urslow')],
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
      members: [member('tektibun'), member('asterfist')],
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
      members: [member('jotquoll'), member('hailcub')],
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
    aiProfile: 'opportunist',
    archetype: 'air-pivot',
    members: [
      member('rushpip'),
      member('jetwisp'),
      member('nimbdip'),
      member('peachflit'),
      member('folihop'),
    ],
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
      members: [member('nettlepuff'), member('uplume')],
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
      members: [member('twillow'), member('peachflit')],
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
      members: [member('jetwisp'), member('rushpip'), member('folihop')],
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
    aiProfile: 'strategist',
    archetype: 'psychic-metal-setup',
    members: [
      member('humdrom', 'humseer'),
      member('pangroll', undefined, -60),
      member('ponderlet', undefined, -60),
      member('rivglim', 'rivlantern', -90),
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
      members: [member('ulubell'), member('lockantler')],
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
      members: [member('humdrom'), member('irnscute')],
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
      members: [member('oakshoot'), member('cuspecter'), member('pangroll')],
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
    archetype: 'doubles-combo',
    members: [
      member('rheokit', 'rheostorm'),
      member('purlgob'),
      member('pugstilt'),
      member('plasmeda'),
      member('puddlop'),
      member('pyrepray'),
    ],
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
      members: [member('zestink', 'zestoxin'), member('ebbpinch')],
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
      members: [member('lazepup'), member('tinsbill')],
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
      members: [member('oozeskip'), member('cowlwhip')],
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
    archetype: 'dragon-counter',
    members: [
      member('jaspling', 'jaspermaw'),
      member('threnwhelp'),
      member('lindhelm'),
      member('twillow', 'twyrmillow'),
      member('ponderlet'),
      member('rheokit', 'rheostorm'),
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
      members: [member('jaspling', 'jaspermaw'), member('rimspark')],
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
      members: [member('threnwhelp'), member('lockantler')],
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
      members: [member('ponderlet'), member('riftspin'), member('lindhelm')],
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
