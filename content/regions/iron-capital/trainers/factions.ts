/**
 * Faction battles in the Iron Capital (track T24; trainers-competition draft §3.6; story bible
 * chapter 7, "Conscription"). Data only: the scenes around them belong to the story track,
 * which fires them from R7's script hooks (`world/scripts.ts`).
 *
 * The Dominion acts here in full: conscription officers at the depots, drills at the
 * smokestacks, forced-evolved conscripts in the depot bunkers (the Ascendancy's method in
 * Dominion hands: a +1 stage bias, the only exception to the story-position stage rule),
 * Kael's adjutant Mira Stoll, the clock-tower guard, and Marshal Kael at the Citadel. The
 * Liberation Front is present in the story but has no scripted battle in the bible; the story
 * track may add one.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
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
import type { TrainerDef, TrainerPlan, TrainerRole } from '../../../../src/contracts/trainer';
import { type AiProfile, alt, CLASS, type MemberSpec, plan, spot, type TrainerSpot, trainer } from './common';
import { leaderPlan } from './plans';

export const DOMINION: FactionId = factionId('dominion');

/** A faction's doctrine as data (the shape of the halls engine's `FactionDoctrine`). */
export interface DoctrineData {
  factionId: FactionId;
  stageBias: number;
  preferredFormats: BattleFormat[];
  profileBias?: AiProfile;
  signatureCall?: CallId;
}

/** Draft §3.6: doubles drills, Coordinate, uniform teams. */
export const DOMINION_DOCTRINE: DoctrineData = {
  factionId: DOMINION,
  stageBias: 0,
  preferredFormats: ['doubles'],
  profileBias: 'strategist',
  signatureCall: 'coordinate' as CallId,
};

/** The §17 faction formats. */
export type FactionBattleKind = 'endurance' | 'twoOnOne' | 'guard' | 'coop' | 'boss';

export interface FactionBattle {
  id: string;
  kind: FactionBattleKind;
  areaId: AreaId;
  /** R7's script hook the story track fires the battle from. */
  hookId: string;
  storyPos: number;
  format: BattleFormat;
  /**
   * The opposing trainers. `endurance`: fought in order without healing. `twoOnOne`: both at
   * once, one Kindrel each in front. Otherwise one battle.
   */
  trainerIds: TrainerId[];
  /** Stage bias for every opposing team (`doctrineCtx`): the doctrine's, plus any override. */
  stageBias: number;
  /** `coop`: the rival who fights beside the player. */
  allyRivalId?: RivalId;
  /** `guard`: what the player protects; the battle is lost if it falls. */
  objective?: string;
}

interface Grunt {
  id: string;
  name: string;
  title: string;
  role: TrainerRole;
  rel: RelLevel;
  s: number;
  format: BattleFormat;
  team: MemberSpec[];
  ai?: AiProfile;
  plan?: TrainerPlan;
  intro: string;
  defeat: string;
  after?: string;
}

const dominion = (g: Grunt): TrainerDef =>
  trainer({
    ...g,
    cls: g.role === 'factionGrunt' ? CLASS.warden : CLASS.tactician,
    ai: g.ai ?? 'strategist',
    faction: DOMINION,
  });

// ---- The depots: three conscription officers, back to back ----
const DEPOT: TrainerDef[] = [
  dominion({
    id: 'ic-dominion-depot-officer-a',
    name: 'Officer Haas',
    title: 'Conscription officer',
    role: 'factionGrunt',
    rel: [150, 190],
    s: 100,
    format: 'singles',
    team: ['scrapmutt', 'twillow'],
    intro: 'Your name is not on today’s list. Step away from the depot.',
    defeat: 'Noted. Your name will be on tomorrow’s.',
    after: 'The list is the list. I only read it out.',
  }),
  dominion({
    id: 'ic-dominion-depot-officer-b',
    name: 'Officer Krall',
    title: 'Conscription officer',
    role: 'factionGrunt',
    rel: [150, 190],
    s: 100,
    format: 'singles',
    team: ['scrapmutt', 'loamsnout'],
    intro: 'The lottery is fair. Interfering with it is not.',
    defeat: 'Fall back. Report it.',
    after: 'Report filed. Go on, then. I will not stop you twice.',
  }),
  dominion({
    id: 'ic-dominion-depot-officer-c',
    name: 'Sergeant Lenk',
    title: 'Depot sergeant',
    role: 'factionGrunt',
    rel: [170, 200],
    s: 100,
    format: 'singles',
    team: ['scrapmutt', 'tizzfly', 'logcub'],
    intro: 'Two down. You will not make it three.',
    defeat: 'Three. The Marshal will hear of you.',
    after: 'Three wins. The depot gate stays open for you.',
  }),
];

// ---- The smokestacks: a drill pair, two against one ----
const STACKS: TrainerDef[] = [
  dominion({
    id: 'ic-dominion-drill-a',
    name: 'Private Roth',
    title: 'Drill private',
    role: 'factionGrunt',
    rel: [200, 240],
    s: 160,
    format: 'doubles',
    team: ['scrapmutt', 'tektibun'],
    intro: 'Drill two! On my left!',
    defeat: 'Drill failed. Again from the top.',
    after: 'Left, right, lost. Drill is over.',
  }),
  dominion({
    id: 'ic-dominion-drill-b',
    name: 'Private Wendt',
    title: 'Drill private',
    role: 'factionGrunt',
    rel: [200, 240],
    s: 160,
    format: 'doubles',
    team: ['scrapmutt', 'impkin'],
    intro: 'On your right! Together!',
    defeat: 'We stayed together. We still lost.',
    after: 'We drill every day. You do not seem to need it.',
  }),
];

// ---- The depot bunkers: forced-evolved conscripts ----
const BUNKER: TrainerDef[] = [
  dominion({
    id: 'ic-dominion-handler-a',
    name: 'Handler Gros',
    title: 'Conscript handler',
    role: 'factionGrunt',
    rel: [430, 470],
    s: 620,
    format: 'singles',
    team: ['sablepinch', 'scrapmutt', 'tuskpup'],
    intro: 'These were household Kindrels a month ago. Now they are ready. Faster this way.',
    defeat: 'Ready, they said. They were not ready.',
  }),
  dominion({
    id: 'ic-dominion-handler-b',
    name: 'Handler Pohl',
    title: 'Conscript handler',
    role: 'factionGrunt',
    rel: [440, 480],
    s: 620,
    format: 'singles',
    team: ['slinkpaw', 'silkchime', 'scrapmutt'],
    intro: 'Stone-pushed, every one. They do not tire, they do not question.',
    defeat: 'They did not question. They also did not win.',
  }),
];

// ---- The bunker vault: Kael's adjutant, with a rival at the player's side ----
const STOLL = dominion({
  id: 'ic-dominion-adjutant-stoll',
  name: 'Mira Stoll',
  title: 'Adjutant to the Marshal',
  role: 'factionAdmin',
  rel: [480, 520],
  s: 660,
  format: 'doubles',
  ai: 'strategist',
  team: ['scrapmutt', 'sablepinch', 'tenebrit', 'threnwhelp', 'turrivet'],
  intro: 'The Marshal said you would come here. He is rarely wrong. Two of you is acceptable.',
  defeat: 'Logged. The Marshal will read it before you reach the Citadel.',
});
const STOLL_AIDE = dominion({
  id: 'ic-dominion-adjutant-aide',
  name: 'Corporal Fiala',
  title: 'Adjutant’s aide',
  role: 'factionGrunt',
  rel: [460, 500],
  s: 660,
  format: 'doubles',
  team: ['scrapmutt', 'sootflit', 'smudgelid'],
  intro: 'Behind the adjutant. Always behind the adjutant.',
  defeat: 'Still behind her.',
});

// ---- The clock tower: hold the broadcast room ----
const TOWER: TrainerDef[] = [
  dominion({
    id: 'ic-dominion-tower-a',
    name: 'Lieutenant Brauer',
    title: 'Tower detail',
    role: 'factionGrunt',
    rel: [520, 560],
    s: 720,
    format: 'doubles',
    team: ['scrapmutt', 'tanglewisp', 'sablepinch'],
    intro: 'Nobody broadcasts tonight. Stand aside from the microphone.',
    defeat: 'The line is open. Nothing to be done now.',
  }),
  dominion({
    id: 'ic-dominion-tower-b',
    name: 'Ensign Kopp',
    title: 'Tower detail',
    role: 'factionGrunt',
    rel: [520, 560],
    s: 720,
    format: 'doubles',
    team: ['scrapmutt', 'tinsbill', 'twillow'],
    intro: 'Cut the cable! Cut it!',
    defeat: 'Too late. They can all hear it.',
  }),
];

// ---- The Citadel: Marshal Kael ----
const KAEL = dominion({
  id: 'ic-dominion-marshal-kael',
  name: 'Idris Kael',
  title: 'Marshal of the Dominion',
  role: 'factionLeader',
  rel: [760, 790],
  s: 850,
  format: 'singles',
  ai: 'disruptor',
  // Plan (LEADERS-iron-capital): Call-driven. Heavy, costly moves kept swinging by Rally, Brace
  // on the turn the player swings, Disrupt on the player's big move, Withdraw out of bad trades.
  team: [
    plan('scrapmutt', ['bulwark-plating', 'piston-drive', 'fault-line', 'steady-breath'], 'bark-vest'),
    plan('sablepinch', ['goad', 'quicksand-trap', 'eclipse-rend', 'forge-hammer'], 'thrift-knot'),
    alt(plan('jamkit', ['goad', 'quicksand-trap', 'tremor-stomp', 'eclipse-rend'])),
    plan('jaspling>jaspermaw', ['tyrant-crush', 'skyrend-dive', 'ambush-maul', 'hoard-guard'], 'breath-bead'),
    plan('lodestride', ['pulsar-burst', 'magma-surge', 'crystal-ray', 'plate-up'], 'focus-prism'),
    plan('threnwhelp', ['hollowing-gaze', 'skyrend-dive', 'wraith-raid', 'regal-poise'], 'sight-lens'),
    plan('turrivet', ['piston-drive', 'crushing-hug', 'plate-up', 'steady-breath'], 'weighted-band'),
  ],
  plan: leaderPlan('ic-dominion-marshal-kael'),
  intro: 'You read the ledger aloud. Good. Now show me the strength to make the city listen.',
  defeat: 'You fought well. I note it. I have planned for this, too.',
});

export const IRON_CAPITAL_FACTION_TRAINERS: readonly TrainerDef[] = [
  ...DEPOT,
  ...STACKS,
  ...BUNKER,
  STOLL,
  STOLL_AIDE,
  ...TOWER,
  KAEL,
];

const ids = (ts: readonly TrainerDef[]) => ts.map((t) => t.id);

export const IRON_CAPITAL_FACTION_BATTLES: readonly FactionBattle[] = [
  {
    id: 'ic-depot-lists',
    kind: 'endurance',
    areaId: 'depot-row' as AreaId,
    hookId: 'ironcap-conscription-depots',
    storyPos: 100,
    format: 'singles',
    trainerIds: ids(DEPOT),
    stageBias: 0,
  },
  {
    id: 'ic-smokestack-drill',
    kind: 'twoOnOne',
    areaId: 'slagfield' as AreaId,
    hookId: 'ironcap-smokestacks',
    storyPos: 160,
    format: 'doubles',
    trainerIds: ids(STACKS),
    stageBias: 0,
  },
  {
    id: 'ic-bunker-conscripts',
    kind: 'endurance',
    areaId: 'bunker-complex' as AreaId,
    hookId: 'ironcap-clue-site',
    storyPos: 620,
    format: 'singles',
    trainerIds: ids(BUNKER),
    stageBias: 1,
  },
  {
    id: 'ic-bunker-adjutant',
    kind: 'coop',
    areaId: 'bunker-complex' as AreaId,
    hookId: 'ironcap-clue-site',
    storyPos: 660,
    format: 'doubles',
    trainerIds: ids([STOLL, STOLL_AIDE]),
    stageBias: 0,
    allyRivalId: rivalId('kasimir'),
  },
  {
    id: 'ic-clock-tower-broadcast',
    kind: 'guard',
    areaId: 'old-quarter' as AreaId,
    hookId: 'ironcap-clock-tower',
    storyPos: 720,
    format: 'doubles',
    trainerIds: ids(TOWER),
    stageBias: 0,
    objective: 'the broadcast room, while Speaker Fisk reads the ledger',
  },
  {
    id: 'ic-citadel-marshal',
    kind: 'boss',
    areaId: 'citadel-arena' as AreaId,
    hookId: 'ironcap-championship-venue',
    storyPos: 850,
    format: 'singles',
    trainerIds: ids([KAEL]),
    stageBias: 0,
  },
];

/**
 * Where faction trainers stand. Scene-driven battles (the bunker, the tower, the Citadel) are
 * placed by the story track's scenes; the depot officers and the drill pair stand in the open.
 */
export const IRON_CAPITAL_FACTION_SPOTS: readonly TrainerSpot[] = [
  spot('ic-dominion-depot-officer-a', 'depot-row', 41, 12, 'left'),
  spot('ic-dominion-depot-officer-b', 'depot-row', 35, 23, 'left'),
  spot('ic-dominion-depot-officer-c', 'depot-row', 27, 30, 'up'),
  spot('ic-dominion-drill-a', 'slagfield', 28, 2, 'down'),
  spot('ic-dominion-drill-b', 'slagfield', 41, 6, 'left'),
];
