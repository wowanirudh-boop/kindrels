/**
 * Faction and story battles of the Canopy Ruins (trainers-competition §3.6; story bible §4.1 and
 * §4.6; track T24). Data only: the scenes that start them are the story track's.
 *
 * - **The Dominion, in part.** Canopy has no local villain. The Dominion appears only as
 *   foreshadowing: a courteous "Ministry of Works" survey crew mapping the Loom. Its battles are
 *   the crew's guards keeping the player off their survey lines, at the aqueduct survey camp and
 *   at the great sinkhole near the loom chamber, plus one site chief. No faction leader: Marshal
 *   Kael is not met here. Dominion doctrine (§3.6): doubles drills, Coordinate, uniform teams;
 *   no stage bias (only the Ascendancy forces evolution).
 * - **The Canopy Council** is a local faction, not an antagonist. Its warden spars with the player
 *   in the council scene (story placeholder id `canopy-council-warden`).
 * - **The Loom's guardian** (story placeholder id `canopy-loom-guardian`) is a sad, ancient
 *   forced-evolved Kindrel met as a boss under Sinkward and never captured in the story. Its
 *   form is Canopy's legendary Mournloom.
 */
import type { CallId, FamilyId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { m, trainer } from './_build';

/** The Dominion's doctrine, in the shape of the halls engine's `FactionDoctrine`. */
export const CANOPY_DOMINION_DOCTRINE = {
  stageBias: 0,
  preferredFormats: ['doubles'] as ('singles' | 'doubles')[],
  profileBias: 'strategist',
  signatureCall: 'coordinate',
};

const DOMINION = 'dominion';
const COUNCIL = 'canopy-council';

/** Uniform survey-crew teams: the same three families, drilled for doubles. */
const crew = () => [m('riftspin'), m('onyxcoil'), m('micaflit')];

export const CANOPY_FACTION_TRAINERS: readonly TrainerDef[] = [
  trainer({
    id: 'canopy-survey-guard-1',
    name: 'Ellis',
    title: 'Survey guard',
    role: 'factionGrunt',
    rel: [230, 260],
    story: 400,
    cls: 'warden',
    ai: 'strategist',
    format: 'doubles',
    faction: DOMINION,
    team: crew(),
    plan: { archetype: 'callDriven', counter: 'Watch what each Call does.' },
    intro: 'Ministry of Works. The tripods are delicate; please step around. Or step up.',
    after: 'We are only mapping. The ministry likes maps.',
    defeat: 'Very good. Please do not touch the equipment.',
  }),
  trainer({
    id: 'canopy-survey-guard-2',
    name: 'Marten',
    title: 'Survey guard',
    role: 'factionGrunt',
    rel: [240, 270],
    story: 420,
    cls: 'warden',
    ai: 'strategist',
    format: 'doubles',
    faction: DOMINION,
    team: crew(),
    plan: { archetype: 'callDriven', counter: 'Watch what each Call does.' },
    intro: 'This line is being measured. You are standing on it.',
    after: 'The chief went ahead to Sinkward. Something about old stones.',
    defeat: 'Noted. Moving on.',
  }),
  trainer({
    id: 'canopy-survey-guard-3',
    name: 'Brin',
    title: 'Survey guard',
    role: 'factionGrunt',
    rel: [430, 460],
    story: 730,
    cls: 'warden',
    ai: 'strategist',
    format: 'doubles',
    faction: DOMINION,
    team: crew(),
    plan: { archetype: 'callDriven', counter: 'Watch what each Call does.' },
    intro: 'The lower chamber is closed for survey. By order of the Ministry.',
    after: 'The chamber past here is off limits. For your safety, of course.',
    defeat: 'The order stands. I just cannot enforce it.',
  }),
  trainer({
    id: 'canopy-survey-guard-4',
    name: 'Rook',
    title: 'Survey guard',
    role: 'factionGrunt',
    rel: [440, 470],
    story: 740,
    cls: 'warden',
    ai: 'strategist',
    format: 'doubles',
    faction: DOMINION,
    team: crew(),
    plan: { archetype: 'callDriven', counter: 'Watch what each Call does.' },
    intro: 'We have counted every stone in this chamber. Twice.',
    after: 'I follow orders. I don’t always like them.',
    defeat: 'Three times, then.',
  }),
  trainer({
    id: 'canopy-survey-chief',
    name: 'Chief Surveyor Hask',
    title: 'Site chief',
    role: 'factionAdmin',
    rel: [480, 510],
    story: 750,
    cls: 'tactician',
    format: 'doubles',
    faction: DOMINION,
    ai: 'disruptor',
    // Call-driven (track LEADERS-canopy): Coordinate on his strikers' turns, Brace on yours,
    // Disrupt your big moves, Rally his lead. Watch his CP; bait the Brace; spend your own.
    team: [
      m('riftspin', { item: 'thrift-knot' }),
      m('onyxcoil'),
      m('micaflit'),
      m('hailcub'),
      m('rivglim', { form: 'rivlantern' }),
      m('orbwade'),
      m('mythroll'),
      m('lodestride', { difficulties: ['casual', 'normal'] }),
      m('oxsickle', { difficulties: ['hard', 'master'] }),
    ],
    plan: {
      archetype: 'callDriven',
      lead: 'riftspin' as FamilyId,
      keyCalls: ['coordinate', 'brace', 'disrupt', 'rally'] as CallId[],
      counter:
        'Watch his CP: bait the Brace with a cheap move, Disrupt his striker, and spend your own Calls.',
    },
    intro: 'The Ministry likes to know where things are. Including challengers.',
    after: 'The ministry will finish this survey. With or without you.',
    defeat: 'Thorough. We will remember the name.',
  }),
];

export const CANOPY_STORY_TRAINERS: readonly TrainerDef[] = [
  trainer({
    id: 'canopy-council-warden',
    name: 'Ash Tolley',
    title: 'Council warden',
    role: 'story',
    rel: [220, 250],
    story: 300,
    cls: 'warden',
    ai: 'defensive',
    faction: COUNCIL,
    team: [m('nubhowl'), m('mossnip'), m('micaflit')],
    intro: 'The council asked me to see what you can do. Gently, it said.',
    defeat: 'Gently enough. The council will hear of it.',
  }),
  trainer({
    id: 'canopy-loom-guardian',
    name: 'The Loom’s guardian',
    title: 'Ancient',
    role: 'story',
    rel: [520, 540],
    story: 760,
    cls: 'warden',
    ai: 'defensive',
    team: [m('mournloom', { form: 'mournloom' })],
    intro: 'The old thing turns towards the light. It does not seem angry. Only tired.',
    defeat: 'It sinks back into the dark of the loom chamber, and is still.',
  }),
];
