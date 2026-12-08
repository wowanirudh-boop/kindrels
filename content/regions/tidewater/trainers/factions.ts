/**
 * Faction battles in the Tidewater Delta (track T24; story bible §4.1–4.2, trainers-competition
 * §3.6). Data only: the scenes that start the story battles are the story track's
 * (`content/regions/tidewater/story/spine.ts`), which already names `tidewater-order-sentry` and
 * `tidewater-teague`.
 *
 * - **The Preservation Order's delta cell** under lieutenant Bram Teague sabotages the guild's
 *   sluices. Its trainers favour disruption, the Disrupt Call and Kindrels of the reeds and the
 *   drains; the doctrine adds no stages (only the Ascendancy forces evolution).
 * - **The Dominion** is present only in part, as the Ministry of Works' polite offer (bible §3.2:
 *   the global factions appear in standard regions as foreshadowing). It fights no battles here.
 * - The Lantern Market guild is a local faction with no battles.
 *
 * The battle formats are §17's: a lone scout, a multi-trainer endurance run in the flooded
 * catacombs, a two-on-one doubles at the weir, the cell's sentry, and Teague's boss battle.
 */
import type { CallId, FactionId, TrainerId } from '../../../../src/contracts/ids';
import { placementsOf, type TrainerSpot, trainer } from './define';
import { TIDEWATER_LEADER_PLANS } from './leader-plans';

export const PRESERVATION_ORDER: FactionId = 'preservation-order' as FactionId;

/**
 * A faction's battle doctrine, in the shape of the halls engine's `FactionDoctrine` (content may
 * not import the engine; the region test checks the two agree).
 */
export interface DoctrineData {
  stageBias: number;
  preferredFormats: ('singles' | 'doubles')[];
  profileBias?: string;
  signatureCall?: CallId;
}

export const TIDEWATER_DOCTRINES: Readonly<Record<string, DoctrineData>> = {
  [PRESERVATION_ORDER]: {
    stageBias: 0,
    preferredFormats: ['singles', 'doubles'],
    profileBias: 'disruptor',
    signatureCall: 'disrupt' as CallId,
  },
};

const ORDER = PRESERVATION_ORDER as string;

export const TIDEWATER_FACTION_TRAINERS: readonly TrainerSpot[] = [
  trainer({
    id: 'tidewater-order-scout',
    name: 'Linnet',
    title: 'Order scout',
    role: 'factionGrunt',
    rel: [200, 240],
    story: 200,
    ai: 'disruptor',
    factionId: ORDER,
    team: ['cowlwhip', 'tarnewtle'],
    intro: 'You did not see me by the sluice. Understood?',
    defeat: 'Fine. You saw me. The mangroves still need their silt.',
    after: 'The mangroves need their silt. Remember that.',
    at: ['rootwater-mangrove', 42, 17, 'left'],
  }),
  trainer({
    id: 'tidewater-order-lookout',
    name: 'Corrie',
    title: 'Order lookout',
    role: 'factionGrunt',
    rel: [340, 370],
    story: 350,
    ai: 'disruptor',
    factionId: ORDER,
    team: ['bitternook', 'cowlwhip'],
    intro: 'The cellars are closed. Order business.',
    defeat: 'The lieutenant will hear about this.',
    after: 'Don’t tell the lieutenant I let you by.',
    at: ['customs-cellars', 27, 13, 'right'],
  }),
  trainer({
    id: 'tidewater-order-sentry',
    name: 'Order sentry',
    title: 'Order',
    role: 'factionGrunt',
    rel: [350, 380],
    story: 350,
    ai: 'disruptor',
    factionId: ORDER,
    team: ['tarnewtle', 'nettlepuff', 'cowlwhip'],
    intro: 'Lieutenant says you go. My Kindrels agree.',
    defeat: 'Go on, then. Talk to her.',
  }),
  trainer({
    id: 'tidewater-order-diver-one',
    name: 'Fitch',
    title: 'Order diver',
    role: 'factionGrunt',
    rel: [330, 360],
    story: 450,
    ai: 'attrition',
    factionId: ORDER,
    team: ['bobspin', 'hazepod'],
    intro: 'Nobody was meant to be down here when it flooded. Turn back.',
    defeat: 'Go on. Get them out. I will hold the stair.',
    after: 'Hurry, if they’re still down there. The water won’t wait.',
    at: ['drowned-catacombs', 6, 12, 'right'],
  }),
  trainer({
    id: 'tidewater-order-diver-two',
    name: 'Rue',
    title: 'Order diver',
    role: 'factionGrunt',
    rel: [340, 370],
    story: 450,
    ai: 'disruptor',
    factionId: ORDER,
    team: ['tarnewtle', 'brookskip'],
    intro: 'This was not the plan. None of this was the plan.',
    defeat: 'The workers are past the gallery. Hurry.',
    after: 'The stair is clear. I made sure.',
    at: ['drowned-catacombs', 14, 17, 'up'],
  }),
  trainer({
    id: 'tidewater-order-weir-reed',
    name: 'Reed',
    title: 'Order saboteur',
    role: 'factionGrunt',
    rel: [560, 590],
    story: 650,
    ai: 'disruptor',
    factionId: ORDER,
    format: 'doubles',
    team: ['tarnewtle', 'nimbdip'],
    intro: 'Two of us, one of you. The weir stays open.',
    defeat: 'The lieutenant is at the sluice. She will not fold like us.',
    after: 'The lieutenant meant well. We all did, I think.',
    at: ['eveningtide-flats', 44, 26, 'up'],
  }),
  trainer({
    id: 'tidewater-order-weir-sedge',
    name: 'Sedge',
    title: 'Order saboteur',
    role: 'factionGrunt',
    rel: [570, 600],
    story: 650,
    ai: 'comboSpecialist',
    factionId: ORDER,
    format: 'doubles',
    team: ['coronip', 'langlet'],
    intro: 'Reed takes the left. I take whatever is left of you.',
    defeat: 'Nothing left. Fair.',
    after: 'Nothing left to jam. Just reeds now.',
    at: ['eveningtide-flats', 46, 26, 'up'],
  }),
  // LEADERS-tidewater: disruption, "muddy the water". Every Kindrel spoils the challenger's
  // aim, speed or special attack (Buffeting Wind, Foul Mist, Tide Pull, Dim Thoughts), poisons,
  // and guards; from kit 4 (k ≥ 2) the Disrupt Call too. The counter: switch to clear the
  // drops, Focus, and knock out the disrupter first.
  trainer({
    id: 'tidewater-teague',
    name: 'Bram Teague',
    title: 'Order lieutenant',
    role: 'factionAdmin',
    rel: [620, 660],
    story: 700,
    ai: 'disruptor',
    plan: TIDEWATER_LEADER_PLANS.teague,
    classId: 'naturalist',
    factionId: ORDER,
    archetype: 'muddy-water',
    team: [
      'tarnewtle>tarwarden@poison-charm:venom-prick,foul-mist,hold-fast,sly-nip',
      'nimbdip>nimbstorm~8:buffeting-wind,current-ram,hold-fast,breeze-cut',
      'coronip~16:bile-spit,thought-lance,dim-thoughts,hold-fast',
      'langlet>langrampart~24:tide-pull,current-ram,hold-fast,frost-nip',
      'bitternook~32:buffeting-wind,cheap-shot,hold-fast,breeze-cut',
      'boughkin~40:sticky-sap,leaf-dart,hold-fast,mud-fling',
    ],
    intro: 'Then we settle it the delta way. On the water.',
    defeat: 'You battle like someone who read the channels. All right. Show Marsh.',
  }),
];

/** The battle shapes of trainers-competition §3.6 (design document §17). */
export type FactionBattleKind = 'single' | 'endurance' | 'twoOnOne' | 'story' | 'boss';

export interface FactionBattle {
  id: string;
  kind: FactionBattleKind;
  factionId: FactionId;
  areaId: string;
  storyPos: number;
  format: 'singles' | 'doubles';
  /** In battle order; a two-on-one lists both opponents of the one doubles battle. */
  trainerIds: TrainerId[];
  /** The story scene that starts it, when a scene does. */
  scene?: string;
  /** For endurance runs: no recovery between the battles. */
  noRecovery?: boolean;
}

const tid = (...xs: string[]) => xs as TrainerId[];

export const TIDEWATER_FACTION_BATTLES: readonly FactionBattle[] = [
  {
    id: 'tidewater-order-scouting',
    kind: 'single',
    factionId: PRESERVATION_ORDER,
    areaId: 'rootwater-mangrove',
    storyPos: 200,
    format: 'singles',
    trainerIds: tid('tidewater-order-scout'),
  },
  {
    id: 'tidewater-order-cellars-lookout',
    kind: 'single',
    factionId: PRESERVATION_ORDER,
    areaId: 'customs-cellars',
    storyPos: 350,
    format: 'singles',
    trainerIds: tid('tidewater-order-lookout'),
  },
  {
    id: 'tidewater-order-cell-sentry',
    kind: 'story',
    factionId: PRESERVATION_ORDER,
    areaId: 'customs-cellars',
    storyPos: 350,
    format: 'singles',
    trainerIds: tid('tidewater-order-sentry'),
    scene: 'tidewater-order-cell',
  },
  {
    id: 'tidewater-catacomb-flood-run',
    kind: 'endurance',
    factionId: PRESERVATION_ORDER,
    areaId: 'drowned-catacombs',
    storyPos: 450,
    format: 'singles',
    trainerIds: tid('tidewater-order-diver-one', 'tidewater-order-diver-two'),
    noRecovery: true,
  },
  {
    id: 'tidewater-weir-pair',
    kind: 'twoOnOne',
    factionId: PRESERVATION_ORDER,
    areaId: 'eveningtide-flats',
    storyPos: 650,
    format: 'doubles',
    trainerIds: tid('tidewater-order-weir-reed', 'tidewater-order-weir-sedge'),
  },
  {
    id: 'tidewater-sluice-confrontation',
    kind: 'boss',
    factionId: PRESERVATION_ORDER,
    areaId: 'eveningtide-flats',
    storyPos: 700,
    format: 'singles',
    trainerIds: tid('tidewater-teague'),
    scene: 'tidewater-confrontation',
  },
];

export const TIDEWATER_FACTION_PLACEMENTS = placementsOf(TIDEWATER_FACTION_TRAINERS);
