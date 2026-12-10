/**
 * Faction battles of the Fjord Isles (track T24; story bible §4.1 and §4.5). Data only: the
 * scenes around them are the story track's.
 *
 * - **The Liberation Front** (Tamsin Hale): frees Beaconholm's lighthouse Kindrels (premise),
 *   keeps a lookout on the Cliff Walk, holds the drowned church with a lieutenant, and Hale
 *   herself stands on the beacon (confrontation).
 * - **Copperhold** (Orrin Tallow): works Kindrels to exhaustion in the old copper mine
 *   (escalation); its foremen and mine captain fight to keep the mine open.
 * - **The Dominion** is present only as a Ministry of Supply clerk who buys copper and copies
 *   the championship records. Copying public records is legal and the bible gives him no
 *   battle, so the region has no Dominion trainers; the Ascendancy is not in the Fjord Isles.
 *
 * Faction trainers' story positions follow the beats below, not the walk: the drowned church
 * and the beacon are revisited after the mine. Grunts fight singles, endurance pairs and one
 * 2-against-1 doubles (§3.6 formats); the doctrine biases are the story's (none of these two
 * regional factions forces evolution, so stages follow the story position).
 */
import {
  type AreaId,
  type CallId,
  type FamilyId,
  factionId,
  type MoveId,
} from '../../../../src/contracts/ids';
import { m, mk, type PlacedTrainer, placed, trainer } from './define';
import { withDifficulties } from './difficulty';

/** The story beats faction battles sit at: an area and a story position. */
export const FJORD_FACTION_BEATS = {
  frontLookout: { areaId: 'cliff-walk' as AreaId, storyPos: 380 },
  frontLighthouse: { areaId: 'beaconholm' as AreaId, storyPos: 460 },
  copperholdMine: { areaId: 'copper-mine' as AreaId, storyPos: 560 },
  copperholdCaptain: { areaId: 'copper-mine' as AreaId, storyPos: 580 },
  frontChurch: { areaId: 'kelp-sound' as AreaId, storyPos: 600 },
  frontLieutenant: { areaId: 'kelp-sound' as AreaId, storyPos: 610 },
  hale: { areaId: 'beaconholm' as AreaId, storyPos: 650 },
} as const;
export type FjordFactionBeat = keyof typeof FJORD_FACTION_BEATS;

type Spec = Omit<Parameters<typeof trainer>[0], 'storyPos'>;

/** A faction trainer at a beat: the beat's area and story position. */
const atBeat = (beat: FjordFactionBeat, s: Spec): PlacedTrainer & { beat: FjordFactionBeat } => ({
  ...placed(
    FJORD_FACTION_BEATS[beat].areaId,
    withDifficulties(trainer({ ...s, storyPos: FJORD_FACTION_BEATS[beat].storyPos })),
  ),
  beat,
});

/** The story's faction ids (`content/story/factions.ts`); the tests check they exist. */
export const LIBERATION_FRONT = factionId('liberation-front');
export const COPPERHOLD = factionId('copperhold');

const front = { factionId: LIBERATION_FRONT };
const copper = { factionId: COPPERHOLD };

export const FJORD_FACTION_TRAINERS: readonly (PlacedTrainer & { beat: FjordFactionBeat })[] = [
  // ---- The Liberation Front
  atBeat('frontLookout', {
    ...front,
    id: 'fjord-front-pernille',
    name: 'Pernille',
    title: 'Front Lookout',
    role: 'factionGrunt',
    relLevel: [290, 330],
    aiProfile: 'opportunist',
    members: [m('eiderpuff'), m('lichenback')],
    intro: ['Turn back. Nothing up these cliffs concerns you.'],
    defeat: ['Fine. But think about who keeps those lamps lit.'],
    after: ['We free the lamp Kindrels. Ask yourself who chained them.'],
  }),
  atBeat('frontLighthouse', {
    ...front,
    id: 'fjord-front-tuva',
    name: 'Tuva',
    title: 'Front Activist',
    role: 'factionGrunt',
    relLevel: [340, 380],
    aiProfile: 'aggressor',
    members: [m('lampip'), m('leewing')],
    intro: ['They kept these Kindrels in the lamp room for years. We opened the door.'],
    defeat: ['You can beat me. You cannot lock them back in.'],
    after: ['The lighthouse lamp was a Kindrel once. Did you know that?'],
  }),
  atBeat('frontLighthouse', {
    ...front,
    id: 'fjord-front-mads',
    name: 'Mads',
    title: 'Front Activist',
    role: 'factionGrunt',
    relLevel: [350, 390],
    aiProfile: 'disruptor',
    members: [m('kandlit'), m('tinsbill')],
    intro: ['A ship ran aground? That was never the plan.'],
    defeat: ['Hale will know what to do. She always does.'],
    after: ['Hale used to be champion. She gave it all up for this.'],
  }),
  atBeat('frontLighthouse', {
    ...front,
    id: 'fjord-front-rolf-siri',
    name: 'Rolf and Siri',
    title: 'Front Activists',
    role: 'factionGrunt',
    relLevel: [360, 400],
    aiProfile: 'comboSpecialist',
    format: 'doubles',
    members: [m('lomskitter'), m('kerafrill'), m('quobwrack')],
    intro: ['Two of us, one of you. That is how the Front fights.'],
    defeat: ['Even two was not enough.'],
    after: ['Two on two is harder than it looks. Northsound fights like that.'],
  }),
  atBeat('frontChurch', {
    ...front,
    id: 'fjord-front-edvin',
    name: 'Edvin',
    title: 'Front Courier',
    role: 'factionGrunt',
    relLevel: [440, 480],
    aiProfile: 'attrition',
    members: [m('kirkskate'), m('kavespin')],
    intro: ['The church is ours tonight. Go home.'],
    defeat: ['The lieutenant is inside. She will not move.'],
    after: ['The drowned church floods at high tide. Watch your step in there.'],
  }),
  atBeat('frontChurch', {
    ...front,
    id: 'fjord-front-hege',
    name: 'Hege',
    title: 'Front Courier',
    role: 'factionGrunt',
    relLevel: [450, 490],
    aiProfile: 'aggressor',
    members: [m('kipscut'), m('inkwisp')],
    intro: ['You saw the mine. You know we are right.'],
    defeat: ['Right and beaten. Not the same thing.'],
    after: ['I still think we are right. You can think what you like.'],
  }),
  atBeat('frontLieutenant', {
    ...front,
    id: 'fjord-front-edda-krag',
    name: 'Edda Krag',
    title: 'Front Lieutenant',
    role: 'factionAdmin',
    relLevel: [500, 520],
    aiProfile: 'strategist',
    members: [m('limbopus'), m('kavespin'), m('leerpine'), m('newtflick')],
    intro: ['This church drowned because nobody listened.', 'I will not drown with it. Come on, then.'],
    defeat: ['Go up to the beacon. Hale is waiting for you.'],
    after: ['Hale is up at the beacon. Talk to her before you fight.'],
  }),
  atBeat('hale', {
    ...front,
    id: 'fjord-front-hale',
    name: 'Tamsin Hale',
    title: 'Leader of the Liberation Front',
    role: 'factionLeader',
    relLevel: [620, 640],
    classId: 'tactician',
    aiProfile: 'counterSpecialist',
    archetype: 'pivoting',
    plan: {
      archetype: 'pivot',
      lead: 'lindhelm' as FamilyId,
      winCondition: ['kvalfin', 'leamling'] as FamilyId[],
      keyMoves: ['regal-poise', 'numbing-pulse'] as MoveId[],
      switchRule: 'pivot',
      keyCalls: ['withdraw'] as CallId[],
      counter: 'Do not chase her switches: use strong neutral moves, and set up while she pivots.',
    },
    members: [
      mk('lindhelm', {
        moves: ['alloy-lash', 'ancestral-blast', 'plate-up', 'crushing-hug'],
      }),
      mk('leamling', {
        form: 'leamstorm',
        moves: ['coil-lash', 'ancestral-blast', 'numbing-pulse', 'jolt-dash'],
      }),
      mk('kvalfin', {
        moves: ['breaker-slam', 'permafrost-maul', 'regal-poise', 'hold-fast'],
      }),
      mk('lithgaze', { form: 'lithmurk', moves: ['venom-dose', 'blight-pulse', 'goad', 'boulder-roll'] }),
      mk('lampip', { moves: ['dawn-ray', 'radiant-mend', 'nebula-ray', 'hold-fast'] }),
    ],
    intro: ['I held the title at Northsound once. I gave it back.', 'Show me why you still want it.'],
    defeat: ['You fight like they chose you.', 'Maybe they did.'],
    after: ['Whatever you choose, ask your Kindrels first. They will tell you.'],
  }),
  // ---- Copperhold
  atBeat('copperholdMine', {
    ...copper,
    id: 'fjord-copperhold-brede',
    name: 'Brede',
    title: 'Shift Foreman',
    role: 'factionGrunt',
    relLevel: [380, 410],
    aiProfile: 'aggressor',
    members: [m('zincoil'), m('kuprapede')],
    intro: ['Shift is not over. Out of the gallery.'],
    defeat: ['Mister Tallow will hear about this.'],
    after: ['Tallow pays by the cart. The Kindrels get nothing.'],
  }),
  atBeat('copperholdMine', {
    ...copper,
    id: 'fjord-copperhold-jostein',
    name: 'Jostein',
    title: 'Hauler',
    role: 'factionGrunt',
    relLevel: [390, 420],
    aiProfile: 'attrition',
    members: [m('leadwart'), m('cragpup')],
    intro: ['The carts do not fill themselves.'],
    defeat: ['Look at them. They are worn out. So am I.'],
    after: ['Go easy on the rails. The carts run without brakes.'],
  }),
  atBeat('copperholdMine', {
    ...copper,
    id: 'fjord-copperhold-ottar',
    name: 'Ottar',
    title: 'Blaster',
    role: 'factionGrunt',
    relLevel: [400, 430],
    aiProfile: 'opportunist',
    members: [m('leycoil'), m('fossipinch')],
    intro: ['Stand back from the charges. Or stand and fight.'],
    defeat: ['All right. No more blasting today.'],
    after: ['Rock moves bounce off Metal Kindrels. Bring Fire down here.'],
  }),
  atBeat('copperholdMine', {
    ...copper,
    id: 'fjord-copperhold-vigdis',
    name: 'Vigdis',
    title: 'Tally Clerk',
    role: 'factionGrunt',
    relLevel: [410, 440],
    aiProfile: 'defensive',
    format: 'doubles',
    members: [m('jotquoll'), m('ridgetusk')],
    intro: ['Every cart is counted. You are not on my list.'],
    defeat: ['I will write that down as a loss.'],
    after: ['The tallies don’t add up. Someone worked them double.'],
  }),
  atBeat('copperholdCaptain', {
    ...copper,
    id: 'fjord-copperhold-gunnar-slag',
    name: 'Gunnar Slag',
    title: 'Mine Captain',
    role: 'factionAdmin',
    relLevel: [460, 490],
    aiProfile: 'defensive',
    members: [m('kuprapede'), m('leycoil'), m('ridgetusk'), m('loamsnout')],
    intro: ['The company feeds this town. The mine stays open.'],
    defeat: ['Tallow will not like it. Neither do I, now.'],
    after: ['I’ll send the Kindrels up for a soak in Steamholt. They earned it.'],
  }),
];
