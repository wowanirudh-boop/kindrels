/**
 * Faction battles of the Starwell Desert (track T24; story bible §4.1 and §4.4). Data only: the
 * scenes around them are the story track's.
 *
 * Starwell's plot has no villain. Its two local factions are the Starwell Observatory (Director
 * Amara Quell) and the Crater Claim Company (Dez Moreno). The Claim Company's diggers contest
 * the player at the salt lake camp, the tombs, the slot canyon, the lava fields and the crater;
 * they are the region's faction battles (roles `factionGrunt`, `factionAdmin`,
 * `factionLeader`). The Observatory's staff battle as story trainers (`field.ts`). The
 * Ascendancy is present only as "the buyer S." (bible §4.4): no Ascendancy battles here.
 *
 * Formats follow the draft's §17 list where the engine can express them: plain singles, and
 * 2-versus-1 doubles (one digger fielding two at once). Multi-grunt endurance and guard-an-ally
 * objectives need a battle-sequence or objective field the contract does not have yet; the
 * report lists them.
 */
import type { CallId, FactionId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { trainer } from './_helpers';
import { applyDifficultyContent } from './difficulty';

/** The engine's `FactionDoctrine` shape (src/engine/halls), restated: content may not import it. */
export interface StarwellDoctrine {
  factionId: FactionId;
  stageBias: number;
  preferredFormats: ('singles' | 'doubles')[];
  profileBias?: string;
  signatureCall?: CallId;
}

/**
 * The local factions' doctrines. Neither forces evolution (no stage bias): the Claim Company
 * fights fast and greedy, the Observatory carefully.
 */
export const STARWELL_DOCTRINES: readonly StarwellDoctrine[] = [
  {
    factionId: 'claim-company' as FactionId,
    stageBias: 0,
    preferredFormats: ['singles', 'doubles'],
    profileBias: 'aggressor',
    signatureCall: 'rally' as CallId,
  },
  {
    factionId: 'observatory' as FactionId,
    stageBias: 0,
    preferredFormats: ['singles'],
    profileBias: 'strategist',
    signatureCall: 'analyse' as CallId,
  },
];

const CLAIM = 'claim-company';

export const STARWELL_FACTION_TRAINERS: readonly TrainerDef[] = [
  // ---- Salt Lake Shore: the diggers crowd the caravan camp
  trainer({
    id: 'claim-digger-hosk',
    after: 'I just want to dig and go home. The boss is in the Ember Fields.',
    name: 'Hosk',
    title: 'Claim Digger',
    role: 'factionGrunt',
    rel: [200, 240],
    story: 200,
    factionId: CLAIM,
    ai: 'aggressor',
    team: ['gritfluff', 'hailcub'],
    intro: 'This shore is staked. Company ground. Move along or move me.',
    defeat: 'Fine, fine. The stake can wait.',
  }),
  trainer({
    id: 'claim-digger-petra',
    after: 'The stair by the rocks goes into the tombs. My crew went down there.',
    name: 'Petra',
    title: 'Claim Digger',
    role: 'factionGrunt',
    rel: [220, 260],
    story: 240,
    factionId: CLAIM,
    ai: 'aggressor',
    format: 'doubles',
    team: ['itchspin', 'jotquoll'],
    intro: 'Two shovels, two Kindrels. I dig twice as fast and fight twice as hard.',
    defeat: 'Half as hard, it turns out.',
  }),
  // ---- Slot Canyon
  trainer({
    id: 'claim-runner-vik',
    after: 'These papers go to Moreno in the Ember Fields. He signs without reading.',
    name: 'Vik',
    title: 'Claim Runner',
    role: 'factionGrunt',
    rel: [270, 310],
    story: 280,
    factionId: CLAIM,
    ai: 'opportunist',
    team: ['outcrag', 'humdrom'],
    intro: 'I carry claim papers to the crater. You are in my way.',
    defeat: 'The papers will be late. Again.',
  }),
  // ---- Sun Tombs: digging where they should not
  trainer({
    id: 'claim-digger-lusk',
    after: 'Strange marks on the walls down here. They look like stars.',
    name: 'Lusk',
    title: 'Claim Digger',
    role: 'factionGrunt',
    rel: [310, 350],
    story: 340,
    factionId: CLAIM,
    ai: 'aggressor',
    team: ['jotquoll', 'gristkit'],
    intro: 'The old stones are just stones. The stone under them is money.',
    defeat: 'Maybe the old stones are worth something after all.',
  }),
  trainer({
    id: 'claim-surveyor-brin',
    after: 'My chart shows dig spots all over the tombs. Bring a pick.',
    name: 'Brin',
    title: 'Claim Surveyor',
    role: 'factionGrunt',
    rel: [330, 370],
    story: 370,
    factionId: CLAIM,
    ai: 'strategist',
    format: 'doubles',
    team: ['cogwhorl', 'gravebat', 'hazepod'],
    intro: 'My chart says the seam runs right under you. Step aside.',
    defeat: 'My chart did not mention you.',
  }),
  trainer({
    id: 'claim-foreman-rusk',
    after: 'The old wall stays. Tell Moreno that. He might listen to you.',
    name: 'Rusk',
    title: 'Claim Foreman',
    role: 'factionAdmin',
    rel: [350, 380],
    story: 380,
    factionId: CLAIM,
    ai: 'aggressor',
    team: ['jotquoll', 'hailcub', 'jagscale', 'cogwhorl'],
    intro: 'Moreno pays by the crate. You are costing me crates.',
    defeat: 'All right. We stop at the old wall. For now.',
  }),
  // ---- Ember Fields: the prospectors' camp
  trainer({
    id: 'claim-digger-mabb',
    after: 'The crater gets hotter every week. The boss says that means good stone.',
    name: 'Mabb',
    title: 'Claim Digger',
    role: 'factionGrunt',
    rel: [510, 550],
    story: 610,
    factionId: CLAIM,
    ai: 'aggressor',
    team: ['gulpuff', 'hexember@hexvolt'],
    intro: 'Hot work, digging by the lava. Hot temper too.',
    defeat: 'Too hot to argue.',
  }),
  trainer({
    id: 'claim-digger-corrie',
    after: 'The boss camps to the east. He talks to anyone. He talks a lot.',
    name: 'Corrie',
    title: 'Claim Digger',
    role: 'factionGrunt',
    rel: [520, 560],
    story: 630,
    factionId: CLAIM,
    ai: 'aggressor',
    format: 'doubles',
    team: ['hailcub', 'rusefist'],
    intro: 'Star stone fell here first. We got here first. Simple.',
    defeat: 'Not so simple, then.',
  }),
  trainer({
    id: 'claim-hauler-tib',
    after: 'Star-stone crates go up by airship. I just carry them to the hook.',
    name: 'Tib',
    title: 'Claim Hauler',
    role: 'factionGrunt',
    rel: [540, 580],
    story: 650,
    factionId: CLAIM,
    ai: 'attrition',
    team: ['gnawchick', 'twigjab', 'outcrag'],
    intro: 'Every crate goes on the airship to the buyer. Every one.',
    defeat: 'One crate short. The buyer will notice.',
  }),
  applyDifficultyContent(
    trainer({
      id: 'claim-boss-moreno',
      after: 'A charter, then. Slower digging. I can live with slower.',
      name: 'Dez Moreno',
      title: 'Claim Boss',
      role: 'factionLeader',
      rel: [570, 590],
      story: 660,
      factionId: CLAIM,
      classId: 'beastmaster',
      // Plan (LEADERS-starwell; `plan` below): claim stakes. He switches between bulky Rock, Terra
      // and Metal Kindrels so each of your attacks meets a resisting one; the entry hazards
      // (Shard Scatter, Jagged Ground) wait for LEADERS-CORE's TrainerPlan. Counter: strong neutral
      // coverage and pressure on the Kindrel that is in, not chasing his switches.
      ai: 'counterSpecialist',
      archetype: 'claim stakes',
      plan: {
        archetype: 'pivot',
        lead: 'hailcub',
        winCondition: ['outcrag'],
        keyMoves: ['jagged-ground', 'shard-scatter', 'bulwark-plating', 'searing-brand', 'iron-stance'],
        keyCalls: ['withdraw'],
        switchRule: 'pivot',
        counter: 'Strong neutral coverage and pressure on the Kindrel that is in; do not chase his switches.',
      },
      team: [{ family: 'hailcub', held: 'rock-charm' }, 'gritfluff', 'outcrag', 'irnscute', 'hearthorn'],
      intro:
        'The towns out here are poor, and that stone is the first luck they have had. Convince me otherwise.',
      defeat: 'You fight like the Observatory talks. Fine. Let us write it down properly.',
    }),
  ),
  // ---- Crater Core: the deep claim
  trainer({
    id: 'claim-digger-haska',
    after: 'The core hums at night. I tell myself it is the drills.',
    name: 'Haska',
    title: 'Claim Digger',
    role: 'factionGrunt',
    rel: [530, 570],
    story: 640,
    factionId: CLAIM,
    ai: 'aggressor',
    team: ['gulpuff', 'zincoil'],
    intro: 'Deepest claim in the desert. Nobody else gets down here.',
    defeat: 'Except you, apparently.',
  }),
  trainer({
    id: 'claim-digger-venna',
    after: 'Go back up and rest. The core is no place to faint.',
    name: 'Venna',
    title: 'Claim Digger',
    role: 'factionGrunt',
    rel: [550, 590],
    story: 680,
    factionId: CLAIM,
    ai: 'opportunist',
    team: ['hailcub', 'lodestride'],
    intro: 'Hear that hum? That is the stone. Pure astra, and it is mine.',
    defeat: 'The hum stopped. Or I stopped hearing it.',
  }),
  trainer({
    id: 'claim-foreman-dace',
    after: 'Slower digging, fewer cracks. Write that on the charter for me.',
    name: 'Dace',
    title: 'Claim Foreman',
    role: 'factionAdmin',
    rel: [570, 590],
    story: 690,
    factionId: CLAIM,
    ai: 'attrition',
    team: ['gulpuff', 'rusefist', 'hailcub', 'lodestride'],
    intro: 'The tubes are cracking and the boss says dig faster. You want to argue? Argue with these.',
    defeat: 'Maybe slower is better. Tell the boss I said so.',
  }),
];
