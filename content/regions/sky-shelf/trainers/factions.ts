/**
 * Faction battles on Sky Shelf (story bible §4.7 and `content/story/factions.ts`: the Ascendancy
 * in full, the Dominion present through its hold on the lift engines). Data only: the scenes,
 * flags and the order the story plays them in are the story track's.
 *
 * Doctrines (trainers-competition §3.6): the Ascendancy forces evolution (`stageBias` +1, the
 * one exception to the story-position stage rule), the Dominion drills doubles with Coordinate
 * and fields uniform teams. Formats follow §3.6: an endurance line of grunts, a 2-versus-1
 * doubles check, a guard objective, single grunt battles, a co-op battle beside a rival
 * against the Dominion's engine crew, and two boss battles (the laboratory's provost and Strand).
 */
import type { BattleFormat } from '../../../../src/contracts/battle';
import {
  type AreaId,
  type CallId,
  type FactionId,
  factionId,
  type RivalId,
  rivalId,
  type TrainerId,
} from '../../../../src/contracts/ids';
import type { TrainerDef, TrainerPlan } from '../../../../src/contracts/trainer';
import { area, call, fam, kitted, member, mv, type TrainerPlacement, tid, trainer } from './common';
import { withDifficultyAlternates } from './difficulty';

export const ASCENDANCY: FactionId = factionId('ascendancy');
export const DOMINION: FactionId = factionId('dominion');

/** The shape of the halls engine's `FactionDoctrine`, written plainly (content imports no engine). */
export interface SkyShelfDoctrine {
  stageBias: number;
  preferredFormats: BattleFormat[];
  profileBias?: string;
  signatureCall?: CallId;
}

export const SKY_SHELF_DOCTRINES: Readonly<Record<'ascendancy' | 'dominion', SkyShelfDoctrine>> = {
  ascendancy: {
    stageBias: 1,
    preferredFormats: ['singles'],
    profileBias: 'aggressor',
    signatureCall: 'focus' as CallId,
  },
  dominion: {
    stageBias: 0,
    preferredFormats: ['doubles'],
    profileBias: 'strategist',
    signatureCall: 'coordinate' as CallId,
  },
};

export const FACTION_BATTLE_KINDS = ['single', 'endurance', 'twoVsOne', 'guard', 'coop', 'boss'] as const;
export type FactionBattleKind = (typeof FACTION_BATTLE_KINDS)[number];

export interface SkyShelfFactionBattle {
  id: string;
  factionId: FactionId;
  kind: FactionBattleKind;
  areaId: AreaId;
  /**
   * The opposing trainers. `endurance`: fought one after another without recovery. `twoVsOne`
   * and `coop`: both on the field at once, in doubles.
   */
  trainerIds: TrainerId[];
  format: BattleFormat;
  /** `guard`: what the player protects; the battle is lost if it falls. */
  objective?: string;
  /** `coop`: the rival who fights beside the player (the story picks the scene). */
  allyRivalId?: RivalId;
  /** Story position of the battle, per mille (matches its trainers'). */
  storyPos: number;
}

const asc = (
  id: string,
  name: string,
  title: string,
  role: 'factionGrunt' | 'factionAdmin' | 'factionLeader',
  rel: readonly [number, number],
  story: number,
  team: ReturnType<typeof member>[],
  intro: string,
  defeat: string,
  extra: { format?: BattleFormat; classId?: string; aiProfile?: string; plan?: TrainerPlan } = {},
): TrainerDef =>
  trainer({
    id,
    name,
    title,
    role,
    relLevel: rel,
    storyPos: story,
    aiProfile: extra.aiProfile ?? 'aggressor',
    members: team,
    intro,
    defeat,
    factionId: ASCENDANCY,
    ...(extra.format !== undefined ? { format: extra.format } : {}),
    ...(extra.classId !== undefined ? { classId: extra.classId } : {}),
    ...(extra.plan !== undefined ? { plan: extra.plan } : {}),
  });

const dom = (
  id: string,
  name: string,
  title: string,
  role: 'factionGrunt' | 'factionAdmin',
  rel: readonly [number, number],
  story: number,
  team: ReturnType<typeof member>[],
  intro: string,
  defeat: string,
  extra: { classId?: string; aiProfile?: string; plan?: TrainerPlan } = {},
): TrainerDef =>
  trainer({
    id,
    name,
    title,
    role,
    relLevel: rel,
    storyPos: story,
    aiProfile: extra.aiProfile ?? 'strategist',
    members: team,
    intro,
    defeat,
    factionId: DOMINION,
    format: 'doubles',
    ...(extra.classId !== undefined ? { classId: extra.classId } : {}),
    ...(extra.plan !== undefined ? { plan: extra.plan } : {}),
  });

// ---- The Ascendancy: the Lattice Works and the hollow core ----
// Story positions 0.42–0.70: stage = 1 + floor(s·n) + 1, so grunts already field middle or
// final forms that a route trainer at the same point would not.

const GATE_1 = asc(
  'sky-shelf-asc-gate-1',
  'Lab porter',
  'Ascendancy porter',
  'factionGrunt',
  [440, 470],
  450,
  [member('rakulit'), member('poxpuff')],
  'Visitors sign in at the academy, not here.',
  'Fine. The next desk will stop you.',
);
const GATE_2 = asc(
  'sky-shelf-asc-gate-2',
  'Lab porter',
  'Ascendancy porter',
  'factionGrunt',
  [450, 480],
  450,
  [member('pinnabud'), member('prowlasp')],
  'Did the first desk let you through? Unfortunate.',
  'The third desk is less polite.',
);
const GATE_3 = asc(
  'sky-shelf-asc-gate-3',
  'Lab supervisor',
  'Ascendancy supervisor',
  'factionGrunt',
  [460, 490],
  450,
  [member('pugstilt'), member('eavehang'), member('usnipede')],
  'Results, not visitors. Ours evolve on schedule.',
  'On schedule, and still beaten. I will log that.',
);
const TWIN_A = asc(
  'sky-shelf-asc-twin-a',
  'Lab tech',
  'Ascendancy technician',
  'factionGrunt',
  [480, 500],
  470,
  [member('plasmeda'), member('pyrepray')],
  'Two of us, one of you. That is just arithmetic.',
  'Arithmetic is wrong today.',
  { format: 'doubles' },
);
const TWIN_B = asc(
  'sky-shelf-asc-twin-b',
  'Lab tech',
  'Ascendancy technician',
  'factionGrunt',
  [480, 500],
  470,
  [member('peachflit'), member('pallidew')],
  'Stay where you are. We are nearly done with the batch.',
  'The batch can wait. Apparently.',
  { format: 'doubles' },
);
const CORE_CUTTER = asc(
  'sky-shelf-asc-core-cutter',
  'Core cutter',
  'Ascendancy miner',
  'factionGrunt',
  [480, 520],
  520,
  [member('rubbun'), member('rakulit')],
  'The core gives stone. The academy gives scholarships. Everybody wins.',
  'Except the island, you mean. Fine.',
);
const HEART_WARDEN = asc(
  'sky-shelf-asc-heart-warden',
  'Core foreman',
  'Ascendancy foreman',
  'factionGrunt',
  [560, 600],
  560,
  [member('umbersnout'), member('pagofin'), member('pendusk')],
  'Those miners are on our payroll. Leave them be.',
  'Take them up, then. The stone is cracking anyway.',
);
const ROOT_CUTTER = asc(
  'sky-shelf-asc-root-cutter',
  'Core cutter',
  'Ascendancy miner',
  'factionGrunt',
  [620, 660],
  600,
  [member('purlgob'), member('poxpuff')],
  'We are almost through the roots. Do not shake anything.',
  'You shook everything.',
);
const PROVOST = asc(
  'sky-shelf-asc-provost-liesl',
  'Liesl Varga',
  'Provost of the Lattice Works',
  'factionAdmin',
  [600, 640],
  640,
  [
    kitted('prowlasp', ['drowsy-pollen', 'rot-crush', 'timber-fall', 'steady-breath'], {
      item: 'poison-charm',
    }),
    kitted('pinnabud', ['drowsy-pollen', 'verdant-siphon', 'timber-fall', 'steady-breath']),
    kitted('tenebrit', ['venom-dose', 'goad', 'corroding-claw', 'gloom-pulse']),
    kitted('itchspin', ['venom-dose', 'steady-breath', 'rot-crush', 'husk-breaker'], { form: 'itchweaver' }),
  ],
  'Every Kindrel in this hall was given a better body. You only came to take that away.',
  'Better bodies, blank eyes. Perhaps you have a point. I will not say so twice.',
  {
    classId: 'combat-specialist',
    aiProfile: 'defensive',
    plan: {
      archetype: 'stall',
      lead: fam('prowlasp'),
      keyMoves: mv('drowsy-pollen', 'venom-dose', 'steady-breath'),
      counter: 'Cure and pivot: Recover clears sleep and venom; switch out of a lost matchup.',
    },
  },
);
const STRAND = asc(
  'sky-shelf-asc-strand',
  'Dr Severin Strand',
  'Head of the Halo Spire academy',
  'factionLeader',
  [680, 720],
  700,
  withDifficultyAlternates('sky-shelf-asc-strand', [
    kitted('ponderlet', ['horncrest-charge', 'kinetic-shove', 'furnace-breath', 'cheap-shot']),
    kitted('pugstilt', ['mountain-breaker', 'ambush-maul', 'second-wind', 'iron-stance']),
    kitted('pebblume', ['pulsar-burst', 'radiant-rush', 'vortex-lance', 'quick-step']),
    kitted('purlgob', ['riptide-rush', 'crystal-ray', 'tidal-mend', 'rain-chant']),
  ]),
  'Your professor and I asked the same question. She stopped asking. I did not.',
  'Brittle, yes. Blank, sometimes. I thought we could fix that later. I was wrong about later.',
  {
    classId: 'artificer',
    aiProfile: 'strategist',
    plan: {
      archetype: 'callDriven',
      lead: fam('ponderlet'),
      keyCalls: [call('brace'), call('disrupt'), call('focus')],
      counter: 'Spend his Call points: bait the Brace with a light hit, save your Calls for the big turn.',
    },
  },
);

// ---- The Dominion: the lift engines ----
const ENGINE_HAND = dom(
  'sky-shelf-dom-engine-hand',
  'Engine hand',
  'Dominion engine crew',
  'factionGrunt',
  [560, 600],
  580,
  [member('lazepup'), member('langlet')],
  'Lift is closed for inspection. Ministry orders.',
  'Inspection over, I suppose.',
);
const CREW_HAND = dom(
  'sky-shelf-dom-crew-hand',
  'Engine hand',
  'Dominion engine crew',
  'factionGrunt',
  [700, 740],
  740,
  [member('cragpup'), member('jagscale', 'jagbastion')],
  'Formation, both of you. By the book.',
  'The book did not cover this.',
);
const ENGINE_CAPTAIN = dom(
  'sky-shelf-dom-captain-brask',
  'Odo Brask',
  'Dominion engine captain',
  'factionAdmin',
  [720, 760],
  740,
  [
    kitted('rimspark', ['storm-call', 'arc-lance', 'monolith-drop', 'jolt-dash']),
    kitted('lockantler', ['bulwark-plating', 'forge-hammer', 'magnetic-lance', 'quick-step']),
    kitted('plasmeda', ['arc-lance', 'jolt-dash', 'numbing-pulse', 'steady-breath']),
    kitted('hailcub', ['monolith-drop', 'bolide-crash', 'hold-fast', 'crystal-ray']),
    kitted('riftspin', ['storm-call', 'arc-lance', 'locust-storm', 'crystal-ray'], { item: 'focus-prism' }),
    kitted('rockpika', ['granite-set', 'monolith-drop', 'crag-crash', 'quick-step']),
  ],
  'The Marshal holds these engines. I hold them for him. Two of you changes nothing.',
  'Report it as you like. The Marshal plans for losses.',
  {
    classId: 'tactician',
    aiProfile: 'opportunist',
    plan: {
      archetype: 'doublesSynergy',
      lead: fam('rimspark'),
      keyMoves: mv('storm-call', 'bulwark-plating', 'granite-set', 'steady-breath'),
      keyCalls: [call('coordinate')],
      counter: 'Break the engine: knock out the storm caller first, or guard until the storm ends.',
    },
  },
);

export const SKY_SHELF_FACTION_TRAINERS: readonly TrainerDef[] = [
  GATE_1,
  GATE_2,
  GATE_3,
  TWIN_A,
  TWIN_B,
  CORE_CUTTER,
  HEART_WARDEN,
  ROOT_CUTTER,
  PROVOST,
  STRAND,
  ENGINE_HAND,
  CREW_HAND,
  ENGINE_CAPTAIN,
];

const battle = (b: Omit<SkyShelfFactionBattle, 'trainerIds'> & { trainers: TrainerDef[] }) => {
  const { trainers, ...rest } = b;
  return { ...rest, trainerIds: trainers.map((t) => t.id) };
};

export const SKY_SHELF_FACTION_BATTLES: readonly SkyShelfFactionBattle[] = [
  battle({
    id: 'sky-shelf-lab-gate',
    factionId: ASCENDANCY,
    kind: 'endurance',
    areaId: area('lattice-works'),
    trainers: [GATE_1, GATE_2, GATE_3],
    format: 'singles',
    storyPos: 450,
  }),
  battle({
    id: 'sky-shelf-lab-twin-check',
    factionId: ASCENDANCY,
    kind: 'twoVsOne',
    areaId: area('lattice-works'),
    trainers: [TWIN_A, TWIN_B],
    format: 'doubles',
    storyPos: 470,
  }),
  battle({
    id: 'sky-shelf-core-cutter',
    factionId: ASCENDANCY,
    kind: 'single',
    areaId: area('hollow-core-upper'),
    trainers: [CORE_CUTTER],
    format: 'singles',
    storyPos: 520,
  }),
  battle({
    id: 'sky-shelf-core-heart-miners',
    factionId: ASCENDANCY,
    kind: 'guard',
    areaId: area('hollow-core-heart'),
    trainers: [HEART_WARDEN],
    format: 'singles',
    objective: 'the trapped Lattice miners and their Kindrels',
    storyPos: 560,
  }),
  battle({
    id: 'sky-shelf-core-root-cutter',
    factionId: ASCENDANCY,
    kind: 'single',
    areaId: area('hollow-core-root'),
    trainers: [ROOT_CUTTER],
    format: 'singles',
    storyPos: 600,
  }),
  battle({
    id: 'sky-shelf-lab-provost',
    factionId: ASCENDANCY,
    kind: 'boss',
    areaId: area('lattice-works'),
    trainers: [PROVOST],
    format: 'singles',
    storyPos: 640,
  }),
  battle({
    id: 'sky-shelf-lab-strand',
    factionId: ASCENDANCY,
    kind: 'boss',
    areaId: area('lattice-works'),
    trainers: [STRAND],
    format: 'singles',
    storyPos: 700,
  }),
  battle({
    id: 'sky-shelf-undershore-lift',
    factionId: DOMINION,
    kind: 'single',
    areaId: area('undershore'),
    trainers: [ENGINE_HAND],
    format: 'doubles',
    storyPos: 580,
  }),
  battle({
    id: 'sky-shelf-halo-lift-engines',
    factionId: DOMINION,
    kind: 'coop',
    areaId: area('shattered-isle'),
    trainers: [ENGINE_CAPTAIN, CREW_HAND],
    format: 'doubles',
    allyRivalId: rivalId('cassia'),
    storyPos: 740,
  }),
];

/** Faction trainers stand in the laboratory, the hollow core and by the lifts. */
export const SKY_SHELF_FACTION_PLACEMENTS: readonly TrainerPlacement[] = [
  { trainerId: tid(GATE_1.id), areaId: area('lattice-works'), x: 14, y: 19, facing: 'down' },
  { trainerId: tid(GATE_2.id), areaId: area('lattice-works'), x: 16, y: 16, facing: 'down' },
  { trainerId: tid(GATE_3.id), areaId: area('lattice-works'), x: 14, y: 13, facing: 'down' },
  { trainerId: tid(TWIN_A.id), areaId: area('lattice-works'), x: 7, y: 11, facing: 'right' },
  { trainerId: tid(TWIN_B.id), areaId: area('lattice-works'), x: 7, y: 12, facing: 'right' },
  { trainerId: tid(PROVOST.id), areaId: area('lattice-works'), x: 21, y: 6, facing: 'left' },
  { trainerId: tid(STRAND.id), areaId: area('lattice-works'), objectId: 'lab-core' },
  { trainerId: tid(CORE_CUTTER.id), areaId: area('hollow-core-upper'), x: 30, y: 13, facing: 'down' },
  { trainerId: tid(HEART_WARDEN.id), areaId: area('hollow-core-heart'), x: 20, y: 13, facing: 'down' },
  { trainerId: tid(ROOT_CUTTER.id), areaId: area('hollow-core-root'), x: 30, y: 13, facing: 'down' },
  { trainerId: tid(ENGINE_HAND.id), areaId: area('undershore'), x: 30, y: 6, facing: 'down' },
  { trainerId: tid(ENGINE_CAPTAIN.id), areaId: area('shattered-isle'), x: 48, y: 28, facing: 'left' },
  { trainerId: tid(CREW_HAND.id), areaId: area('shattered-isle'), x: 48, y: 27, facing: 'left' },
];
