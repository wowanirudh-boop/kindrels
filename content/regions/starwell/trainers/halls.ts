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
import { applyDifficultyContent } from './difficulty';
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
export const CANYONMOUTH_MASTER: TrainerDef = applyDifficultyContent(
  trainer({
    id: 'canyonmouth-master',
    after: 'Next, try Grassreach Hall. Take the Steppe Road north of Oasis Rest.',
    name: 'Basalt Oyelaran',
    title: 'Hall Master',
    role: 'hallMaster',
    rel: canyonmouth.band,
    story: canyonmouth.story,
    classId: 'warden',
    ai: 'defensive',
    // Plan (LEADERS-starwell; `plan` below): walls behind shards. Very high Defence, Steady Breath to
    // heal back what physical hits do, Hold Fast on Hailcub, Shard Scatter once learned (Granite Set
    // and Battle Cry in the first leg). Counter: special attacks and Grass or Water hits that beat the
    // healing; switch little.
    archetype: 'stall walls',
    plan: {
      archetype: 'hazards',
      lead: 'hailcub',
      winCondition: ['fossipinch'],
      keyMoves: ['shard-scatter', 'steady-breath', 'hold-fast', 'granite-set', 'iron-stance'],
      switchRule: 'stay',
      counter:
        'Special attacks and Grass or Water hits break the walls; switch little, as the shards cut whoever comes in.',
    },
    // Three (GDD v0.72: halls 1 and 2 field three), the first-leg trio. None resists every move a
    // starter knows at levels 5–9 (the blind speedrun's wall was Outcrag against Gusherpup).
    team: [{ family: 'hailcub', held: 'rock-charm' }, 'fossipinch', 'halnip'],
    intro: 'These walls have stood a thousand storms. Let us see if you can move them.',
    defeat: 'You found the crack in the stone. The crest of the canyon is yours.',
  }),
);

const CANYONMOUTH_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'canyonmouth-climber',
    plan: { archetype: 'hazards', keyMoves: ['shard-scatter', 'hold-fast', 'dig-in'] },
    after: 'My punches bounced off. Special attacks go round a wall, not through it.',
    name: 'Kelan',
    title: 'Wall Climber',
    role: 'route',
    ...junior('canyonmouth', 70),
    ai: 'aggressor',
    team: ['gritfluff', 'nacrab'],
    intro: 'I climbed these walls before I could walk. Try to keep up!',
    defeat: 'I lost my grip on that one.',
  }),
  trainer({
    id: 'canyonmouth-rockhound',
    plan: { archetype: 'stall', keyMoves: ['steady-breath', 'granite-set'] },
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
    plan: {
      archetype: 'hazards',
      keyMoves: ['shard-scatter', 'granite-set', 'hold-fast'],
    },
    after: 'The master’s Kindrels heal. Hit hard enough to beat the healing.',
    name: 'Saba',
    title: 'Wall Guard',
    role: 'route',
    ...junior('canyonmouth', 90),
    ai: 'attrition',
    team: ['halnip', 'hailcub'],
    intro: 'You could walk round the wall. The master will know if you did.',
    defeat: 'The wall gives way. Go on, then.',
  }),
];

// ---- 2. Grassreach Hall: precision, a master who wins by timing, not force ----

const grassreach = order('grassreach');
export const GRASSREACH_MASTER: TrainerDef = applyDifficultyContent(
  trainer({
    id: 'grassreach-master',
    after: 'Nightwatch Hall is next, back in Oasis Rest. It battles in the dark.',
    name: 'Horatio Dunmore',
    title: 'Hall Master',
    role: 'hallMaster',
    rel: grassreach.band,
    story: grassreach.story,
    classId: 'tactician',
    ai: 'attrition',
    // Plan: speed control, in three (GDD v0.72): Gelmoth's Numbing Pulse (with a Sight Lens) and
    // Gristkit's Gravity Tug take your speed, Jetwisp finishes. Counter: cure or switch, priority, a
    // bulky lead.
    archetype: 'speed control',
    plan: {
      archetype: 'speedControl',
      lead: 'gelmoth',
      winCondition: ['jetwisp'],
      keyMoves: ['numbing-pulse', 'jolt-dash', 'favouring-wind', 'biting-chill'],
      switchRule: 'threatened',
      counter:
        'Cure the paralysis or switch the slowed Kindrel out; priority moves; lead with a bulky Kindrel.',
    },
    team: [{ family: 'gelmoth', held: 'sight-lens' }, 'jetwisp', 'gristkit'],
    intro: 'The pillars cast a shadow on the hour. You have until it moves.',
    defeat: 'Right on time. The crest of the pillars is yours.',
  }),
);

const GRASSREACH_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'grassreach-timekeeper',
    plan: { archetype: 'speedControl', lead: 'gelmoth', keyMoves: ['numbing-pulse', 'biting-chill'] },
    after: 'Paralysed? Cure it or swap it. A slow Kindrel never catches up.',
    name: 'Lisette',
    title: 'Timekeeper',
    role: 'route',
    ...junior('grassreach', 70),
    ai: 'strategist',
    team: ['gelmoth', 'glintnip'],
    intro: 'One move per tick of the clock. Ready?',
    defeat: 'I was a beat too slow.',
  }),
  trainer({
    id: 'grassreach-sundial',
    plan: { archetype: 'speedControl', keyMoves: ['gravity-tug', 'numbing-pulse', 'jolt-dash'] },
    after: 'Shadows say noon. Quick Step moves first, whatever the clock says.',
    name: 'Abram',
    title: 'Sundial Scholar',
    role: 'route',
    ...junior('grassreach', 80),
    ai: 'counterSpecialist',
    team: ['gristkit', 'cogwhorl'],
    intro: 'I read the shadow on the stone. It says you lose.',
    defeat: 'The shadow lied to me.',
  }),
  trainer({
    id: 'grassreach-pacer',
    plan: {
      archetype: 'speedControl',
      keyMoves: ['numbing-pulse', 'quick-step', 'jolt-dash'],
    },
    after: 'The master slows you, then outpaces you. Do not let it do both.',
    name: 'Tove',
    title: 'Pacer',
    role: 'route',
    ...junior('grassreach', 90),
    ai: 'aggressor',
    team: ['gaitling', 'gristkit'],
    intro: 'Speed is nothing without the right moment.',
    defeat: 'Good timing. Better than mine.',
  }),
];

// ---- 3. Nightwatch Hall (Oasis Rest): the night battlefield, fought only after dark ----

const nightwatch = order('nightwatch');
export const NIGHTWATCH_MASTER: TrainerDef = applyDifficultyContent(
  trainer({
    id: 'nightwatch-master',
    after: 'Next, Fogwharf Hall on the coast. Take the skiff across the forest river.',
    name: 'Zahra Nightingale',
    title: 'Hall Master',
    role: 'hallMaster',
    rel: nightwatch.band,
    story: nightwatch.story,
    classId: 'naturalist',
    ai: 'attrition',
    // Plan: sleep and confusion. Drowsy Pollen (with a Sight Lens) from the lead and Hopleaf, Lingering
    // Dread from the Ghosts, who then hit the sleepers. Counter: switch, cure, Bell Earring.
    archetype: 'sleep and confusion',
    plan: {
      archetype: 'stall',
      lead: 'hurlbur',
      winCondition: ['gloamray', 'cloakit'],
      keyMoves: ['drowsy-pollen', 'lingering-dread', 'wisp-bolt', 'steady-breath'],
      keyCombos: ['sleepers-bramble'],
      switchRule: 'threatened',
      counter:
        'Switch a sleeping Kindrel out or cure it, give the lead a Bell Earring, knock out the sleeper first.',
    },
    team: [
      { family: 'hurlbur', held: 'sight-lens' },
      'leerpine',
      'gloamray',
      'gravebat',
      'cloakit',
      'hopleaf',
    ],
    intro: 'The oasis sleeps. My Kindrels do not. Shall we begin?',
    defeat: 'You see well in the dark. The crest of the night watch is yours.',
  }),
);

const NIGHTWATCH_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'nightwatch-watcher',
    plan: { archetype: 'stall', lead: 'hopleaf', keyMoves: ['drowsy-pollen', 'silk-snare'] },
    after: 'A sleeping Kindrel is a free hit. Swap it out, or keep it awake.',
    name: 'Corvin',
    title: 'Night Watcher',
    role: 'route',
    ...junior('nightwatch', 70),
    ai: 'opportunist',
    team: ['hopleaf', 'gravebat'],
    intro: 'Shh. You will wake the whole oasis.',
    defeat: 'Quietly done.',
  }),
  trainer({
    id: 'nightwatch-snuffer',
    plan: { archetype: 'stall', keyMoves: ['lingering-dread', 'eerie-whisper'] },
    after: 'Confused Kindrels hit themselves. A switch clears the head.',
    name: 'Della',
    title: 'Lamp Snuffer',
    role: 'route',
    ...junior('nightwatch', 80),
    ai: 'disruptor',
    team: ['gloamray', 'jinxnip'],
    intro: 'Every lamp out means one fewer place to hide.',
    defeat: 'You found me without a lamp.',
  }),
  trainer({
    id: 'nightwatch-sentry',
    plan: { archetype: 'stall', lead: 'hurlbur', keyMoves: ['drowsy-pollen', 'goad'] },
    after: 'The master opens with a sleeper. Knock it out before it sings.',
    name: 'Ruslan',
    title: 'Dusk Sentry',
    role: 'route',
    ...junior('nightwatch', 90),
    ai: 'defensive',
    team: ['hurlbur', 'leerpine'],
    intro: 'Nobody passes the dusk post unchallenged.',
    defeat: 'Pass, then. The master waits.',
  }),
];

// ---- 4. Fogwharf Hall: coastal water, where the desert meets the sea, in fog (doubles) ----

const fogwharf = order('fogwharf');
export const FOGWHARF_MASTER: TrainerDef = applyDifficultyContent(
  trainer({
    id: 'fogwharf-master',
    after: 'Ember Hall is next, in the lava fields. Climb the slot canyon wall and go east.',
    name: 'Marisol Kettering',
    title: 'Hall Master',
    role: 'hallMaster',
    rel: fogwharf.band,
    story: fogwharf.story,
    classId: 'combat-specialist',
    ai: 'comboSpecialist',
    // Plan: rain and thunder pairs. Halnip calls the rain (Water ×1.5) beside Water and Electric
    // partners that cover each other's weak spots. Counter: hit the rain caller first, Grass.
    archetype: 'rain and thunder pairs',
    plan: {
      archetype: 'doublesSynergy',
      lead: 'halnip',
      winCondition: ['galafin', 'cymbolt'],
      keyMoves: ['rain-chant', 'numbing-pulse', 'jolt-dash'],
      keyCalls: ['coordinate'],
      switchRule: 'preserveWinCondition',
      counter: 'Focus both Kindrels on the rain caller; lead with Grass, which resists Water and Electric.',
    },
    format: 'doubles',
    team: [
      { family: 'halnip', held: 'water-charm' },
      'gelmoth',
      'cymbolt',
      'galafin',
      'ebbpinch',
      'gristkit',
    ],
    intro: 'Two at a time, the way the tide comes in. Can you see through the fog?',
    defeat: 'The fog lifts for you. The crest of the wharf is yours.',
  }),
);

const FOGWHARF_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'fogwharf-fisher',
    plan: { archetype: 'doublesSynergy', lead: 'halnip', keyMoves: ['rain-chant'] },
    after: 'My rain caller fell first and the rest washed out. Hit the caller.',
    name: 'Anouk',
    title: 'Fog Fisher',
    role: 'route',
    ...junior('fogwharf', 70),
    ai: 'aggressor',
    format: 'doubles',
    team: ['halnip', 'ebbpinch'],
    intro: 'I fish blind every morning. Fighting blind is easier.',
    defeat: 'The one that got away was me.',
  }),
  trainer({
    id: 'fogwharf-netmender',
    plan: { archetype: 'doublesSynergy', keyMoves: ['numbing-pulse', 'rain-chant'] },
    after: 'Water and lightning together. Grass shrugs off both.',
    name: 'Ewan',
    title: 'Net Mender',
    role: 'route',
    ...junior('fogwharf', 80),
    ai: 'defensive',
    format: 'doubles',
    team: ['gelmoth', 'galafin'],
    intro: 'Mind the nets. Mind my Kindrels more.',
    defeat: 'Torn right through. I have mending to do.',
  }),
  trainer({
    id: 'fogwharf-pilot',
    plan: {
      archetype: 'doublesSynergy',
      lead: 'halnip',
      keyMoves: ['rain-chant', 'numbing-pulse'],
    },
    after: 'Focus both your Kindrels on one target. Two hits end a pair faster.',
    name: 'Ilka',
    title: 'Harbour Pilot',
    role: 'route',
    ...junior('fogwharf', 90),
    ai: 'comboSpecialist',
    format: 'doubles',
    team: ['halnip', 'gristkit'],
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
  ai: 'disruptor',
  // Plan: burn and venom attrition. Searing Brand (Charlug with a Sight Lens, Gusherpup) and Venom
  // Dose (Gnawchick) wear you down while Oasthatch and Lampip heal; Jadebud covers the Water and
  // Terra that answer Fire. Counter: Damp Moss, special attackers, cures, fast knock-outs.
  archetype: 'burn attrition',
  plan: {
    archetype: 'combo',
    lead: 'charlug',
    winCondition: ['charlug', 'gusherpup'],
    keyMoves: ['searing-brand', 'venom-dose', 'steady-breath', 'radiant-mend'],
    keyCombos: ['brand-and-lash'],
    switchRule: 'threatened',
    counter: 'Damp Moss and special attackers beat the burn; cure early and knock out the burners fast.',
  },
  team: [
    { family: 'charlug@chartusk', held: 'sight-lens' },
    'gnawchick',
    'jadebud@jadefrond',
    'gusherpup',
    'oasthatch@oastcrown',
    'lampip',
    'gulpuff',
    'hearthorn',
  ],
  intro: 'The crater does not hurry. It just keeps burning. So do we.',
  defeat: 'You outlasted the heat. The crest of the fields is yours.',
});

const EMBER_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'ember-kilnhand',
    plan: { archetype: 'combo', keyMoves: ['searing-brand', 'venom-dose'] },
    after: 'A burn softens body blows, not special ones. Keep that in mind.',
    name: 'Brann',
    title: 'Kiln Hand',
    role: 'route',
    ...junior('ember', 70),
    ai: 'attrition',
    team: ['lodestride', 'gulpuff'],
    intro: 'Hot enough for you yet?',
    defeat: 'Cooled off, just like that.',
  }),
  trainer({
    id: 'ember-cinderrunner',
    plan: { archetype: 'combo', keyMoves: ['venom-dose', 'searing-brand'] },
    after: 'Venom gets worse each turn. Cure it early, not late.',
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
    plan: { archetype: 'combo', keyMoves: ['searing-brand', 'steady-breath'] },
    after: 'The master burns you, then heals. Damp Moss stops the burning.',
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
export const STARWELL_MASTER: TrainerDef = applyDifficultyContent(
  trainer({
    id: 'starwell-master',
    after: 'That was the last hall. The arena opens once the desert’s trouble is settled.',
    name: 'Celestine Aubry',
    title: 'Hall Master',
    role: 'hallMaster',
    rel: starwell.band,
    story: starwell.story,
    classId: 'artificer',
    ai: 'comboSpecialist',
    // Plan: set-up sweeper. Gelmoth's Numbing Pulse buys the turn; Galafin, Jotquoll and Chasmole
    // raise Special Attack and Special Defence (Star Alignment, Calm Focus) and sweep; Jemscope's Goad
    // stops your own set-up; Lampip heals. Counter: no free turns, physical hits, Goad of your own.
    archetype: 'set-up sweeper',
    plan: {
      archetype: 'setupSweeper',
      lead: 'gelmoth',
      winCondition: ['galafin', 'jotquoll', 'chasmole'],
      keyMoves: ['numbing-pulse', 'star-alignment', 'calm-focus', 'dim-thoughts', 'radiant-mend'],
      setupStages: 2,
      switchRule: 'preserveWinCondition',
      counter: 'Give no free turns: hit the set-up Kindrel at once, physically, or Goad it.',
    },
    team: [
      { family: 'gelmoth', held: 'sight-lens' },
      'jemscope',
      'chasmole@chasmseer',
      'galafin',
      'lampip',
      'jotquoll',
      'clackpip@clacknova',
      'glimbush',
    ],
    intro: 'The roof is open and the stars are watching. Show them something worth seeing.',
    defeat: 'A bright fight. The crest of the dome is yours.',
  }),
);

const STARWELL_JUNIORS: TrainerDef[] = [
  trainer({
    id: 'starwell-stargazer',
    plan: {
      archetype: 'setupSweeper',
      lead: 'gelmoth',
      keyMoves: ['numbing-pulse', 'star-alignment'],
    },
    after: 'My first Kindrel slows you so the next can power up. Clever, no?',
    name: 'Orla',
    title: 'Stargazer',
    role: 'route',
    ...junior('starwell', 70),
    ai: 'strategist',
    team: ['gelmoth', 'glimbush'],
    intro: 'I have counted every star above this dome. Count your Kindrels.',
    defeat: 'I miscounted.',
  }),
  trainer({
    id: 'starwell-lensgrinder',
    plan: { archetype: 'setupSweeper', keyMoves: ['calm-focus', 'radiant-mend'] },
    after: 'A Kindrel that powers up must be hit at once, and hit physically.',
    name: 'Piet',
    title: 'Lens Grinder',
    role: 'route',
    ...junior('starwell', 80),
    ai: 'counterSpecialist',
    team: ['glaredown', 'hourshell'],
    intro: 'A good lens shows every flaw. Let me look at yours.',
    defeat: 'Not a flaw in sight. Well done.',
  }),
  trainer({
    id: 'starwell-domekeeper',
    plan: {
      archetype: 'setupSweeper',
      keyMoves: ['dim-thoughts', 'calm-focus', 'star-alignment'],
    },
    after: 'Under the open roof, every free turn makes the master stronger.',
    name: 'Halima',
    title: 'Dome Keeper',
    role: 'route',
    ...junior('starwell', 90),
    ai: 'defensive',
    team: ['jemscope', 'chasmole@chasmseer'],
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
  // The Normal team (GDD v0.76: Hard- and Master-only members are listed after it).
  leaderTeamSize: master.team.members.filter((m) => !m.difficulties || m.difficulties.includes('normal'))
    .length,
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
