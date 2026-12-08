/**
 * The six Starwell halls (track T24; story bible §4.4; owner answer M4a): each hall's
 * definition, its master and three junior trainers. Four halls are elemental (rock and terra,
 * coastal water, fire, astra and light) and two strategic (precision at the sun-clock
 * pillars, the night battlefield at Oasis Rest). Story order and band positions come from
 * `progress.ts`; juniors fight as route trainers (they pay route prizes, T28) a little below
 * their master. Every member is a Starwell catalog family; where a family's later stage
 * branches into a form outside the Starwell catalog, the member pins its catalog form.
 *
 * Team order: index 0 is the ace; each later member sits 0.03 of the band lower (draft §3.1).
 */
import type { CrestId, HallId, TrainerId } from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import { trainer } from './_helpers';
import { STARWELL_HALL_ORDER } from './progress';

const order = (hall: (typeof STARWELL_HALL_ORDER)[number]['hall']) => {
  const h = STARWELL_HALL_ORDER.find((x) => x.hall === hall);
  if (!h) throw new Error(`no hall ${hall}`);
  return h;
};

/** Junior band: 70–90 per mille below the master's ace. */
const junior = (hall: Parameters<typeof order>[0], drop: number) => {
  const h = order(hall);
  return { story: h.story, rel: [h.band[0] - drop, h.band[1] - drop] as const };
};

// ---- 1. Canyonmouth Hall: rock and terra, the canyon's own walls as cover ----

const canyonmouth = order('canyonmouth');
export const CANYONMOUTH_MASTER: TrainerDef = trainer({
  id: 'canyonmouth-master',
  after: 'Next, try Grassreach Hall. Take the Steppe Road north of Oasis Rest.',
  name: 'Basalt Oyelaran',
  title: 'Hall Master',
  role: 'hallMaster',
  rel: canyonmouth.band,
  story: canyonmouth.story,
  classId: 'warden',
  ai: 'defensive',
  archetype: 'canyon walls',
  team: [{ family: 'hailcub', held: 'rock-charm' }, 'outcrag', 'fossipinch', 'gritfluff'],
  intro: 'These walls have stood a thousand storms. Let us see if you can move them.',
  defeat: 'You found the crack in the stone. The crest of the canyon is yours.',
});

const CANYONMOUTH_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'canyonmouth-climber',
    after: 'Hold the wall with your feet, not your hands. Hands get tired first.',
    name: 'Kelan',
    title: 'Wall Climber',
    role: 'route',
    ...junior('canyonmouth', 70),
    ai: 'aggressor',
    team: ['gritfluff', 'jagscale'],
    intro: 'I climbed these walls before I could walk. Try to keep up!',
    defeat: 'I lost my grip on that one.',
  }),
  trainer({
    id: 'canyonmouth-rockhound',
    after: 'The master leads with the heaviest one. Hit it with Grass or Water.',
    name: 'Imre',
    title: 'Rockhound',
    role: 'route',
    ...junior('canyonmouth', 80),
    ai: 'defensive',
    team: ['fossipinch', 'jotquoll'],
    intro: 'Every stone here has a story. Mine end with you losing.',
    defeat: 'That one goes in my notebook.',
  }),
  trainer({
    id: 'canyonmouth-wallguard',
    after: 'Rest under the red roof before the master. Everyone does.',
    name: 'Saba',
    title: 'Wall Guard',
    role: 'route',
    ...junior('canyonmouth', 90),
    ai: 'attrition',
    team: ['outcrag', 'hailcub'],
    intro: 'You could walk round the wall. The master will know if you did.',
    defeat: 'The wall gives way. Go on, then.',
  }),
];

// ---- 2. Grassreach Hall: precision, a master who wins by timing, not force ----

const grassreach = order('grassreach');
export const GRASSREACH_MASTER: TrainerDef = trainer({
  id: 'grassreach-master',
  after: 'Nightwatch Hall is next, back in Oasis Rest. It battles in the dark.',
  name: 'Horatio Dunmore',
  title: 'Hall Master',
  role: 'hallMaster',
  rel: grassreach.band,
  story: grassreach.story,
  classId: 'tactician',
  ai: 'strategist',
  archetype: 'sun-clock timing',
  team: [{ family: 'cogwhorl', held: 'sight-lens' }, 'clackpip', 'humdrom', 'gaitling', 'lockantler'],
  intro: 'The pillars cast a shadow on the hour. You have until it moves.',
  defeat: 'Right on time. The crest of the pillars is yours.',
});

const GRASSREACH_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'grassreach-timekeeper',
    after: 'Speed wins here. The Kindrel that moves first sets the beat.',
    name: 'Lisette',
    title: 'Timekeeper',
    role: 'route',
    ...junior('grassreach', 70),
    ai: 'strategist',
    team: ['cogwhorl', 'ferrumble'],
    intro: 'One move per tick of the clock. Ready?',
    defeat: 'I was a beat too slow.',
  }),
  trainer({
    id: 'grassreach-sundial',
    after: 'Shadows say noon. My stomach agrees.',
    name: 'Abram',
    title: 'Sundial Scholar',
    role: 'route',
    ...junior('grassreach', 80),
    ai: 'counterSpecialist',
    team: ['humdrom', 'clackpip'],
    intro: 'I read the shadow on the stone. It says you lose.',
    defeat: 'The shadow lied to me.',
  }),
  trainer({
    id: 'grassreach-pacer',
    after: 'Pace yourself. The master never rushes, and never runs late.',
    name: 'Tove',
    title: 'Pacer',
    role: 'route',
    ...junior('grassreach', 90),
    ai: 'aggressor',
    team: ['gaitling', 'jetwisp'],
    intro: 'Speed is nothing without the right moment.',
    defeat: 'Good timing. Better than mine.',
  }),
];

// ---- 3. Nightwatch Hall (Oasis Rest): the night battlefield, fought only after dark ----

const nightwatch = order('nightwatch');
export const NIGHTWATCH_MASTER: TrainerDef = trainer({
  id: 'nightwatch-master',
  after: 'Next, Fogwharf Hall on the coast. Take the skiff across the forest river.',
  name: 'Zahra Nightingale',
  title: 'Hall Master',
  role: 'hallMaster',
  rel: nightwatch.band,
  story: nightwatch.story,
  classId: 'naturalist',
  ai: 'opportunist',
  archetype: 'night battlefield',
  team: [{ family: 'leerpine', held: 'dark-charm' }, 'jaspling', 'gloamray', 'gravebat', 'irnscute'],
  intro: 'The oasis sleeps. My Kindrels do not. Shall we begin?',
  defeat: 'You see well in the dark. The crest of the night watch is yours.',
});

const NIGHTWATCH_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'nightwatch-watcher',
    after: 'Your eyes get used to the dark. Give them a minute.',
    name: 'Corvin',
    title: 'Night Watcher',
    role: 'route',
    ...junior('nightwatch', 70),
    ai: 'opportunist',
    team: ['gravebat', 'cloakit'],
    intro: 'Shh. You will wake the whole oasis.',
    defeat: 'Quietly done.',
  }),
  trainer({
    id: 'nightwatch-snuffer',
    after: 'I put out lamps for a living. Mostly I trip over things.',
    name: 'Della',
    title: 'Lamp Snuffer',
    role: 'route',
    ...junior('nightwatch', 80),
    ai: 'disruptor',
    team: ['hazepod', 'jinxnip'],
    intro: 'Every lamp out means one fewer place to hide.',
    defeat: 'You found me without a lamp.',
  }),
  trainer({
    id: 'nightwatch-sentry',
    after: 'The master can see in the dark. You will have to listen.',
    name: 'Ruslan',
    title: 'Dusk Sentry',
    role: 'route',
    ...junior('nightwatch', 90),
    ai: 'defensive',
    team: ['gloamray', 'leerpine'],
    intro: 'Nobody passes the dusk post unchallenged.',
    defeat: 'Pass, then. The master waits.',
  }),
];

// ---- 4. Fogwharf Hall: coastal water, where the desert meets the sea, in fog (doubles) ----

const fogwharf = order('fogwharf');
export const FOGWHARF_MASTER: TrainerDef = trainer({
  id: 'fogwharf-master',
  after: 'Ember Hall is next, in the lava fields. Climb the slot canyon wall and go east.',
  name: 'Marisol Kettering',
  title: 'Hall Master',
  role: 'hallMaster',
  rel: fogwharf.band,
  story: fogwharf.story,
  classId: 'combat-specialist',
  ai: 'comboSpecialist',
  archetype: 'fog pairs',
  format: 'doubles',
  team: [
    { family: 'halnip', held: 'water-charm' },
    'ebbpinch',
    'glintnip',
    'gusherpup',
    'gillsprig',
    'galafin',
  ],
  intro: 'Two at a time, the way the tide comes in. Can you see through the fog?',
  defeat: 'The fog lifts for you. The crest of the wharf is yours.',
});

const FOGWHARF_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'fogwharf-fisher',
    after: 'Two on two means two plans. Bring a Kindrel that guards its friend.',
    name: 'Anouk',
    title: 'Fog Fisher',
    role: 'route',
    ...junior('fogwharf', 70),
    ai: 'aggressor',
    format: 'doubles',
    team: ['ebbpinch', 'gusherpup'],
    intro: 'I fish blind every morning. Fighting blind is easier.',
    defeat: 'The one that got away was me.',
  }),
  trainer({
    id: 'fogwharf-netmender',
    after: 'A torn net still holds one fish. Keep fighting with what you have.',
    name: 'Ewan',
    title: 'Net Mender',
    role: 'route',
    ...junior('fogwharf', 80),
    ai: 'defensive',
    team: ['halnip', 'nacrab@nacrestone'],
    intro: 'Mind the nets. Mind my Kindrels more.',
    defeat: 'Torn right through. I have mending to do.',
  }),
  trainer({
    id: 'fogwharf-pilot',
    after: 'The master starts strong. Save a fresh Kindrel for the end.',
    name: 'Ilka',
    title: 'Harbour Pilot',
    role: 'route',
    ...junior('fogwharf', 90),
    ai: 'adaptive',
    team: ['glintnip', 'galafin'],
    intro: 'I bring every ship in through the fog. You are next.',
    defeat: 'Safe in harbour, and beaten.',
  }),
];

// ---- 5. Ember Hall (Lava Fields): fire, heat and attrition at the crater's edge ----

const ember = order('ember');
export const EMBER_MASTER: TrainerDef = trainer({
  id: 'ember-master',
  after: 'Last is Starwell Hall, up the Observatory Range. Dress warm.',
  name: 'Ignatius Salo',
  title: 'Hall Master',
  role: 'hallMaster',
  rel: ember.band,
  story: ember.story,
  classId: 'beastmaster',
  ai: 'attrition',
  archetype: 'crater heat',
  team: [
    { family: 'gulpuff', held: 'fire-charm' },
    'gusherpup',
    'hearthorn',
    'oasthatch@oastcrown',
    'charlug@chartusk',
    'hexember@hexember',
  ],
  intro: 'The crater does not hurry. It just keeps burning. So do we.',
  defeat: 'You outlasted the heat. The crest of the fields is yours.',
});

const EMBER_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'ember-kilnhand',
    after: 'Water moves cool this hall down fast. Bring plenty.',
    name: 'Brann',
    title: 'Kiln Hand',
    role: 'route',
    ...junior('ember', 70),
    ai: 'attrition',
    team: ['gulpuff', 'hexember@hexember'],
    intro: 'Hot enough for you yet?',
    defeat: 'Cooled off, just like that.',
  }),
  trainer({
    id: 'ember-cinderrunner',
    after: 'Burns heal with a salve. Carry a few in here.',
    name: 'Faye',
    title: 'Cinder Runner',
    role: 'route',
    ...junior('ember', 80),
    ai: 'aggressor',
    team: ['oasthatch@oastcrown', 'gnawchick'],
    intro: 'I run the lava paths barefoot. Well, almost.',
    defeat: 'Ouch. That one stung.',
  }),
  trainer({
    id: 'ember-ashwalker',
    after: 'The master’s fire never goes out. Wear it down slowly.',
    name: 'Dorian',
    title: 'Ash Walker',
    role: 'route',
    ...junior('ember', 90),
    ai: 'defensive',
    team: ['charlug@chartusk', 'twigjab@twigmaul'],
    intro: 'The ash remembers every footstep. Leave a good one.',
    defeat: 'A good footstep. The master is ahead.',
  }),
];

// ---- 6. Starwell Dome: astra and light, the astronomers' hall under the open roof ----

const starwell = order('starwell');
export const STARWELL_MASTER: TrainerDef = trainer({
  id: 'starwell-master',
  after: 'That was the last hall. The arena opens once the desert’s trouble is settled.',
  name: 'Celestine Aubry',
  title: 'Hall Master',
  role: 'hallMaster',
  rel: starwell.band,
  story: starwell.story,
  classId: 'artificer',
  ai: 'adaptive',
  archetype: 'open roof',
  team: [
    { family: 'jemscope', held: 'astra-charm' },
    'heedkit',
    'jotquoll',
    'glimbush',
    'lampip',
    'hourshell',
  ],
  intro: 'The roof is open and the stars are watching. Show them something worth seeing.',
  defeat: 'A bright fight. The crest of the dome is yours.',
});

const STARWELL_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'starwell-stargazer',
    after: 'I count stars when I can’t sleep. I lost count again tonight.',
    name: 'Orla',
    title: 'Stargazer',
    role: 'route',
    ...junior('starwell', 70),
    ai: 'strategist',
    team: ['glimbush', 'clackpip@clacknova'],
    intro: 'I have counted every star above this dome. Count your Kindrels.',
    defeat: 'I miscounted.',
  }),
  trainer({
    id: 'starwell-lensgrinder',
    after: 'Light types shine bright. Hit them before they get going.',
    name: 'Piet',
    title: 'Lens Grinder',
    role: 'route',
    ...junior('starwell', 80),
    ai: 'counterSpecialist',
    team: ['lampip', 'rivglim@rivlantern'],
    intro: 'A good lens shows every flaw. Let me look at yours.',
    defeat: 'Not a flaw in sight. Well done.',
  }),
  trainer({
    id: 'starwell-domekeeper',
    after: 'The dome opens at night. The master likes to battle under the stars.',
    name: 'Halima',
    title: 'Dome Keeper',
    role: 'route',
    ...junior('starwell', 90),
    ai: 'defensive',
    team: ['hailcub', 'jadebud'],
    intro: 'I open the roof each night. Tonight it opens for a battle.',
    defeat: 'Go on up. The master is waiting under the stars.',
  }),
];

// ---- Hall definitions ----

const hall = (
  slug: string,
  master: TrainerDef,
  juniors: readonly TrainerDef[],
  h: (typeof STARWELL_HALL_ORDER)[number],
  rest: Pick<HallDef, 'philosophy' | 'teaches'> & { identity?: HallDef['identity'] },
): HallDef => ({
  id: `starwell-${slug}` as HallId,
  regionId: 'starwell' as HallDef['regionId'],
  areaId: h.area as HallDef['areaId'],
  relLevel: h.band,
  storyPos: h.story,
  ...(rest.identity !== undefined ? { identity: rest.identity } : {}),
  philosophy: rest.philosophy,
  format: master.format,
  leaderTeamSize: master.team.members.length,
  hallMasterId: master.id,
  juniorTrainerIds: juniors.map((j) => j.id),
  crestId: `starwell-${slug}-crest` as CrestId,
  teaches: rest.teaches,
});

/** The halls in story order (the order `RegionDef.hallIds` lists them). */
export const STARWELL_HALL_DEFS: readonly HallDef[] = [
  hall('canyonmouth', CANYONMOUTH_MASTER, CANYONMOUTH_JUNIORS, canyonmouth, {
    identity: 'rock',
    philosophy: 'Stand firm and let the walls do the work.',
    teaches: 'Defence and cover: bulky Kindrels and guarding moves blunt an aggressive opponent.',
  }),
  hall('grassreach', GRASSREACH_MASTER, GRASSREACH_JUNIORS, grassreach, {
    philosophy: 'The right move at the right moment beats the strongest move too late.',
    teaches: 'Precision and speed control: accuracy, priority and turn order.',
  }),
  hall('nightwatch', NIGHTWATCH_MASTER, NIGHTWATCH_JUNIORS, nightwatch, {
    philosophy: 'In the dark, the one who strikes first and unseen wins.',
    teaches: 'Reading the field: switching, prediction and opportunist play at night.',
  }),
  hall('fogwharf', FOGWHARF_MASTER, FOGWHARF_JUNIORS, fogwharf, {
    identity: 'water',
    philosophy: 'Two together, like the tide and the fog.',
    teaches: 'Doubles: pairs that cover each other, Coordinate and combos.',
  }),
  hall('ember', EMBER_MASTER, EMBER_JUNIORS, ember, {
    identity: 'fire',
    philosophy: 'Heat wins slowly: wear the opponent down.',
    teaches: 'Attrition and stamina: Rally, status and outlasting.',
  }),
  hall('starwell', STARWELL_MASTER, STARWELL_JUNIORS, starwell, {
    identity: 'astra',
    philosophy: 'Under the open roof, every Kindrel shows what it truly is.',
    teaches: 'Adapting: reading a varied team and changing plans mid-battle.',
  }),
];

/** Every hall trainer: masters and juniors, in hall order. */
export const STARWELL_HALL_TRAINERS: readonly TrainerDef[] = [
  CANYONMOUTH_MASTER,
  ...CANYONMOUTH_JUNIORS,
  GRASSREACH_MASTER,
  ...GRASSREACH_JUNIORS,
  NIGHTWATCH_MASTER,
  ...NIGHTWATCH_JUNIORS,
  FOGWHARF_MASTER,
  ...FOGWHARF_JUNIORS,
  EMBER_MASTER,
  ...EMBER_JUNIORS,
  STARWELL_MASTER,
  ...STARWELL_JUNIORS,
];

/** `RegionDef.hallIds` for Starwell, in story order (region.ts is R3's; the integrator links it). */
export const STARWELL_HALL_IDS: readonly HallId[] = STARWELL_HALL_DEFS.map((h) => h.id);

/** The master of each hall, by hall id. */
export const STARWELL_HALL_MASTER_IDS: Readonly<Record<string, TrainerId>> = Object.fromEntries(
  STARWELL_HALL_DEFS.map((h) => [h.id, h.hallMasterId]),
);
