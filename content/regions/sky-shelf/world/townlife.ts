/**
 * Town life (track TOWNLIFE-sky-shelf): a quest from every town, a story beat on every route,
 * and the people in each town's extra building. Everything here is an `interact` trigger or a
 * quest definition; `scripts.ts` adds them to `SKY_SHELF_NPC_LIFE` and `SKY_SHELF_QUESTS`, so the
 * region loader and the region's people tests see them.
 *
 * Quests by town (kind, where the work is):
 *   Tethergreen  Lio's kite        catch        a wild Kindrel on Meadow Steps
 *   Anchorrest   The sink posts    find person  Meadow Steps (track NPC-REGION, in scripts.ts)
 *   Driftmere    The pickers' word battle       two picker trainers on Orchard Rise
 *   Lattice      Too big, too quiet story step  the Lattice Works core, then a remedy tonic
 *   Undershore   Down the root door find person the hollow core's root
 *   Halo Spire   The slow way      battle       the academy hopeful on the Shattered Isle
 *
 * Rewards are consumables of the kinds the region's gifts already give (orbs, salves, tonics,
 * sparks), in small numbers; no manual, no travel item, nothing sellable as a find.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { routeBeat } from '../../../_lib/quests';
import { type SideQuestDef, sideQuest } from '../../../_lib/sideQuest';
import { type Box, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import { SKY_SHELF_LEVELS } from '../habitats/sky-shelf';
import { SKY_SHELF_HOMES } from './interiors';

const R = 'sky-shelf' as const;
const T = townsfolkFor(R);

// Story flags (`SKY` in ../story/spine.ts), written out as scripts.ts does.
const ACADEMY_MET = 'sky-shelf-academy-met';
const LATTICE_MET = 'sky-shelf-lattice-met';
const CORE_SEEN = 'sky-shelf-lab-core-seen';
const MARKER_READ = 'sky-shelf-marker-read';
const RIGS_STOPPED = 'sky-shelf-rigs-stopped';
const STORY_DONE = 'sky-shelf-story-done';

/** A placed trainer's defeat flag (engine/world/travel `trainerDefeatedFlag`). */
const beaten = (trainerId: string): string => `trainer-${trainerId}-defeated`;

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

type QuestDef = SideQuestDef;

/**
 * A staged quest: the giver asks, the work is done somewhere else (each step is a flag
 * expression: a trainer beaten, a story flag, a find), and the giver rewards on return, taking
 * an item first when the last step is a fetch. Built like `sideQuest`, whose giver script it
 * mirrors (the giver's first `if` reads the quest's own `sky-shelf-` done flag).
 */
interface StagedSpec {
  id: string;
  title: string;
  giver: { area: string; npc: string; speaker: string };
  ask: readonly Box[];
  reminder: readonly Box[];
  steps: readonly { label: string; flag: FlagExpr }[];
  returnLabel: string;
  /** A fetch on return: the item the giver takes, and what they say when it is missing. */
  take?: { item: string; count: number; missing: readonly Box[] };
  thanks: readonly Box[];
  reward: { item: string; qty: number };
  after: readonly Box[];
}

interface Staged {
  quest: QuestDef;
  trigger: TownTrigger;
  flags: { started: string; done: string };
}

function stagedQuest(q: StagedSpec): Staged {
  const questId = `${R}-${q.id}`;
  const started = `${R}-quest-${q.id}-started`;
  const done = `${R}-quest-${q.id}-done`;
  const ready = q.steps.map((s) => `(${s.flag})`).join(' && ');
  const g = q.giver;
  const reminder = sayAll(g.speaker, q.reminder);
  const reward: EventCmd[] = [
    ...(q.take
      ? [{ cmd: 'take', item: q.take.item, count: q.take.count, else: sayAll(g.speaker, q.take.missing) }]
      : []),
    ...sayAll(g.speaker, q.thanks),
    { cmd: 'give', item: q.reward.item, count: q.reward.qty },
    { cmd: 'setFlag', flag: done },
    ...sayAll(g.speaker, q.after),
  ];
  const ask: EventCmd[] = [
    { cmd: 'emote', actor: g.npc, emote: '!' },
    ...sayAll(g.speaker, q.ask),
    { cmd: 'setFlag', flag: started },
    { cmd: 'quest', quest: questId, start: true },
  ];
  return {
    quest: {
      id: questId,
      region: R,
      side: true,
      title: q.title,
      giver: { area: g.area, npc: g.npc, speaker: g.speaker },
      stages: [
        ...q.steps.map((s) => ({ label: s.label, objective: { flag: s.flag } })),
        { label: q.returnLabel, objective: { flag: done } },
      ],
    },
    trigger: {
      id: `${g.area}-${g.npc}`,
      on: 'interact',
      areaId: g.area,
      target: g.npc,
      region: R,
      role: 'townsfolk',
      script: [
        ifCmd(done, sayAll(g.speaker, q.after), [
          ifCmd(`${started} && ${ready}`, reward, [ifCmd(started, reminder, ask)]),
        ]),
      ],
    },
    flags: { started, done },
  };
}

// ---- Tethergreen: Lio's kite (catch) ----------------------------------------------------------

const KITE = {
  id: 'lios-kite',
  started: `${R}-quest-lios-kite-started`,
  /** Set when the kite thief is caught on Meadow Steps. */
  found: `${R}-quest-lios-kite-caught`,
  /** The meadow Kindrel that ran off with the kite string (a tall-meadow form). */
  form: 'plushid',
} as const;

export const KITE_QUEST = stagedQuest({
  id: KITE.id,
  title: 'Lio’s kite',
  giver: { area: 'tethergreen', npc: 'kite-kid', speaker: 'Kite kid Lio' },
  ask: [
    ['My kite! A wild Kindrel grabbed the string and ran off.', 'East, to the tall meadow on Meadow Steps.'],
    ['My friend Pim is chasing it. Can you catch it?', 'Then the string comes loose. Please!'],
  ],
  reminder: [['Pim is on Meadow Steps, by the first patch of tall meadow.']],
  steps: [{ label: 'Catch the Kindrel with Lio’s kite string on Meadow Steps.', flag: KITE.found }],
  returnLabel: 'Tell Lio in Tethergreen that the kite is free.',
  thanks: [['You caught it? And Pim has my kite! Thank you!'], ['Gran says a good catch earns good orbs.']],
  reward: { item: 'keen-orb', qty: 3 },
  after: [['Gran says the string isn’t shorter. The ground is lower.', 'I’m keeping watch on it.']],
});

/** Pim on Meadow Steps: points at the thief and starts the catch while the quest runs. */
const KITE_CHASER: TownTrigger = (() => {
  const pim = 'Kite girl Pim';
  const otherwise = T.folk(
    'meadow-steps',
    'kite-chaser',
    pim,
    react(
      { lines: [['Lio’s kite flies higher than mine. Don’t tell him.']] },
      { flag: KITE.found, lines: [['The kite’s home. Lio won’t let go of the string now.']] },
    ),
  ).script as EventCmd[];
  const retry = [say(pim, ['It’s still out there with the string.', 'Talk to me when you’re ready.'])];
  const chase: EventCmd[] = [
    say(pim, ['There! In the meadow, still dragging Lio’s string.']),
    say(pim, ['Catch it and the string comes loose. Go!']),
    {
      cmd: 'wildBattle',
      form: KITE.form,
      relLevel: SKY_SHELF_LEVELS.meadow,
      caught: [
        { cmd: 'setFlag', flag: KITE.found },
        say(pim, ['Got it! The string came loose.', 'I’ll run the kite back. Go tell Lio!']),
      ],
      win: [say(pim, ['It shook free and hid in the grass.', 'It will come back. Catch it next time!'])],
      fled: retry,
      lose: [say(pim, ['Rest your team in town. I’ll keep an eye on it.'])],
    },
  ];
  return {
    id: 'meadow-steps-kite-chaser',
    on: 'interact',
    areaId: 'meadow-steps',
    target: 'kite-chaser',
    region: R,
    role: 'townsfolk',
    script: [ifCmd(`${KITE.started} && !${KITE.found}`, chase, otherwise)],
  };
})();

// ---- Driftmere: the pickers' word (battle) ---------------------------------------------------

const PICKER_FENN = 'sky-shelf-orchard-fenn';
const PICKER_TWINS = 'sky-shelf-orchard-pip-and-pell';

export const PICKERS_QUEST = stagedQuest({
  id: 'pickers-word',
  title: 'The pickers’ word',
  giver: { area: 'driftmere', npc: 'grove-gardener', speaker: 'Gardener Sol' },
  ask: [
    ['The academy’s man says island Kindrels are slow.', 'Changed ones are better, he says.'],
    ['Our pickers on Orchard Rise say otherwise.', 'Beat Fenn on the terraces and the twins out east.'],
  ],
  reminder: [['Fenn works the terraces. The twins pick at the far trees, east.']],
  steps: [
    {
      label: 'Beat picker Fenn and the picker twins on Orchard Rise.',
      flag: `${beaten(PICKER_FENN)} && ${beaten(PICKER_TWINS)}`,
    },
  ],
  returnLabel: 'Tell Gardener Sol in Driftmere.',
  thanks: [
    ['Both of them? With Kindrels you raised yourself?'],
    ['I’ll tell the academy’s man myself. Take this.'],
  ],
  reward: { item: 'whole-tonic', qty: 1 },
  after: [['The recruiter packed his leaflets after I told him.', 'The orchard is ours again.']],
});

// ---- Lattice: too big, too quiet (story step, then a fetch) ---------------------------------

export const PIP_QUEST = stagedQuest({
  id: 'too-quiet',
  title: 'Too big, too quiet',
  giver: { area: SKY_SHELF_HOMES.lattice.area, npc: 'hauler-ida', speaker: 'Hauler Ida' },
  ask: [
    ['My Pip came back from the Works too big and too quiet.', 'He won’t eat. He won’t look at me.'],
    ['Find out what they did to him in there. Please.'],
  ],
  reminder: [['The Works are behind the big east door.', 'Find out what they do to Kindrels in there.']],
  steps: [{ label: 'Find out what the Lattice Works do to Kindrels.', flag: CORE_SEEN }],
  returnLabel: 'Bring Ida a remedy tonic for Pip, in the Lattice bunkhouse.',
  take: {
    item: 'remedy-tonic',
    count: 1,
    missing: [
      ['Forced? With stone? I hauled that stone.'],
      ['A remedy tonic calms him. Could you bring one?'],
    ],
  },
  thanks: [['Forced, with stone. And I hauled it.'], ['He drank the tonic. He looked at me. Thank you.']],
  reward: { item: 'rekindle-spark', qty: 2 },
  after: [['Pip sleeps by the brazier now.', 'Big, but he knows me. That’s enough.']],
});

// ---- Undershore: down the root door (find a person) -----------------------------------------

export const APPRENTICE_QUEST = sideQuest(R, {
  id: 'root-door',
  title: 'Down the root door',
  giver: { area: 'undershore', npc: 'diver', speaker: 'Diver Rhys' },
  ask: [
    ['My sister Nell followed the ore carts down the root door.', 'She wanted to see where they go.'],
    ['That was this morning. It’s dark down there.', 'Could you find her? Take a lantern.'],
  ],
  reminder: [['Nell went down the root door, by the engine house.', 'Bring a lantern.']],
  find: {
    kind: 'talk',
    area: 'hollow-core-root',
    npc: 'lost-apprentice',
    speaker: 'Apprentice Nell',
    lines: [
      ['Rhys sent you? I lost the carts in the dark.'],
      ['They go up through the core to the Works.', 'Tell him I’m coming. I know the way now.'],
    ],
    otherwise: react(
      { lines: [['The carts come through here. Up, never down.']] },
      {
        flag: RIGS_STOPPED,
        lines: [['No more carts. The core is quiet.', 'I can hear the sea through it.']],
      },
    ),
    label: 'Find Nell, the diver’s sister, in the hollow core’s root.',
  },
  returnLabel: 'Tell Diver Rhys in Undershore that Nell is safe.',
  thanks: [
    ['She’s safe? And she knows where the carts go?'],
    ['Then the Wardens will want to hear it. Here.'],
  ],
  reward: { item: 'whole-tonic', qty: 1 },
  after: [['Nell’s home, and grounded. For a week.']],
});

// ---- Halo Spire: the slow way (battle) -------------------------------------------------------

const ACADEMY_HOPEFUL = 'sky-shelf-shatter-bastian';

export const SLOW_WAY_QUEST = stagedQuest({
  id: 'slow-way',
  title: 'The slow way',
  giver: { area: 'halo-spire', npc: 'spire-scholar', speaker: 'Scholar Iven' },
  ask: [
    ['The academy says only changed Kindrels win.', 'I want to know if that’s true.'],
    ['Bastian on the Shattered Isle trains the academy way.', 'Beat him with your own team.'],
  ],
  reminder: [['Bastian waits on the east fragment of the Shattered Isle.']],
  steps: [
    { label: 'Beat Bastian, the academy hopeful, on the Shattered Isle.', flag: beaten(ACADEMY_HOPEFUL) },
  ],
  returnLabel: 'Tell Scholar Iven at Halo Spire.',
  thanks: [['A team that was never changed, and it won.'], ['Then I’ll study the slow way. Take these.']],
  reward: { item: 'summit-orb', qty: 2 },
  after: [['I wrote to the academy. Change in seasons, not hours.']],
});

/** The quests this module adds (the sink posts stay in scripts.ts). */
export const TOWNLIFE_QUESTS: readonly QuestDef[] = [
  KITE_QUEST.quest,
  PICKERS_QUEST.quest,
  PIP_QUEST.quest,
  APPRENTICE_QUEST.quest,
  SLOW_WAY_QUEST.quest,
];

// ---- Route beats ------------------------------------------------------------------------------

/**
 * One person on every route who shows the region's plot where the player walks: the grey coats on
 * the lifts, the academy's recruiting, its survey cuts, the stone hauled to the Works, the Wardens
 * watching the marker, the broken island. Each changes with the story flags.
 */
const ROUTE_BEATS: readonly TownTrigger[] = [
  T.folk(
    'meadow-steps',
    'grey-coat',
    'Grey coat Fenwick',
    react(
      {
        lines: [
          ['Ministry of Supply. I check the lift engines.', 'Move along, please.'],
          ['Whose engines? Ours, this season.'],
        ],
      },
      { flag: RIGS_STOPPED, lines: [['The ore rigs stopped? Then my orders will change.']] },
      {
        flag: STORY_DONE,
        lines: [['I hand the engines back to the Wardens today.', 'Between us, they kept them better.']],
      },
    ),
  ),
  T.folk(
    'orchard-rise',
    'leaflet-recruiter',
    'Recruiter Aurel',
    react(
      {
        lines: [
          ['Scholarships! A stronger Kindrel in a week!', 'The pickers keep tearing up my leaflets.'],
          ['Sign up at the Lattice labs. No fee. Not in coin.'],
        ],
      },
      {
        flag: ACADEMY_MET,
        lines: [['Your friend Theo signed up. Bright lad.', 'You could join him in the Lattice labs.']],
      },
      {
        flag: CORE_SEEN,
        emote: '…',
        lines: [['I only hand out leaflets. I never went inside.', 'I don’t want to know.']],
      },
      { flag: STORY_DONE, lines: [['No more leaflets. I pick apples now. Slower pay.']] },
    ),
  ),
  T.folk(
    'kiln-atoll',
    'core-cutter',
    'Cutter Brask',
    react(
      {
        lines: [
          ['Survey crew. Academy contract. The stone here is rich.'],
          ['Stay off the stakes. Core samples, all of them.'],
        ],
      },
      {
        flag: MARKER_READ,
        emote: '…',
        lines: [['The Wardens say our cuts sink the islands.', 'The academy told us it was weather.']],
      },
      { flag: RIGS_STOPPED, lines: [['Contract’s cancelled. I’m filling the cuts back in.']] },
    ),
  ),
  T.folk(
    'lee-scrub',
    'scrub-hermit',
    'Hermit Oda',
    react(
      {
        lines: [
          ['Rain never comes this side. I came for the quiet.'],
          ['The islands tilt a little more each year.', 'The sand runs downhill toward Kiln now.'],
        ],
      },
      { flag: MARKER_READ, lines: [['Mines, is it? The sand knew before we did.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['The sand has stopped running. Listen. Quiet.']] },
    ),
  ),
  T.folk(
    'frostcap-reach',
    'stone-hauler',
    'Hauler Gunn',
    react(
      {
        lines: [
          ['Stone for the Works. Two sledges a day on the ice road.'],
          ['Good pay. Don’t ask what it’s for. I don’t.'],
        ],
      },
      {
        flag: LATTICE_MET,
        emote: '…',
        lines: [['You saw the Kindrels in Lattice?', 'I haul the stone that does that.']],
      },
      { flag: STORY_DONE, lines: [['The Works are shut. My sledge carries timber now.']] },
    ),
  ),
  T.folk(
    'gravity-falls',
    'warden-scout',
    'Scout Ansel',
    react(
      {
        lines: [['The chief sent me to guard the marker stone.', 'Nobody reads it but him.']],
      },
      {
        flag: MARKER_READ,
        lines: [['Now you’ve read it too.', 'Undershore is south. That’s where the carts come out.']],
      },
      { flag: STORY_DONE, lines: [['The marker hasn’t moved a hair this month.']] },
    ),
  ),
  T.folk(
    'shattered-isle',
    'shard-keeper',
    'Keeper Oswin',
    react(
      {
        lines: [
          ['This island broke when its stone ran thin.', 'My gran’s house is on the north fragment.'],
          ['If the mining goes on, the Shelf goes this way too.'],
        ],
      },
      { flag: RIGS_STOPPED, lines: [['The rigs stopped? Then this was the last island to break.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['No new cracks all season. I’ll plant something here.']] },
    ),
  ),
];

/**
 * Route meetings (TOWNLIFE-CORE's `routeBeat`): on the four routes whose person above is
 * otherwise only talk, the first walk past them plays a short scene once. Each shows the
 * faction at work where it happens: recruiting, cutting the core, hauling stone, the tilt.
 */
export const TOWNLIFE_BEATS = [
  routeBeat(R, {
    id: 'orchard-leaflets',
    area: 'orchard-rise',
    rect: [12, 14, 4, 3],
    lines: [
      ['', ['A leaflet blows across the path: “Stronger Kindrels in a week!”']],
      [
        'Recruiter Aurel',
        ['Scholarships! Sign up at the Lattice labs!', 'Ah, you dropped my leaflet. Keep it.'],
      ],
      ['', ['Torn leaflets lie all along the orchard path.']],
    ],
  }),
  routeBeat(R, {
    id: 'kiln-survey-cut',
    area: 'kiln-atoll',
    rect: [40, 15, 3, 2],
    lines: [
      ['', ['Fresh cuts in the basalt. Stakes mark where the stone was taken.']],
      ['Cutter Brask', ['Survey crew! Stay back from the cuts.', 'Academy contract. Core samples only.']],
    ],
  }),
  routeBeat(R, {
    id: 'lee-sand-run',
    area: 'lee-scrub',
    rect: [44, 8, 3, 4],
    lines: [
      ['', ['The sand hisses as it slides downhill, toward the island’s low edge.']],
      ['Hermit Oda', ['Hear that? The sand runs toward Kiln now.', 'It never used to run at all.']],
    ],
  }),
  routeBeat(R, {
    id: 'frost-stone-sledge',
    area: 'frostcap-reach',
    rect: [42, 12, 3, 6],
    lines: [
      ['', ['A sledge of grey stone creaks past on the ice road, bound for Lattice.']],
      ['Hauler Gunn', ['Mind the runners! Stone for the Works. Second load today.']],
    ],
  }),
];

// ---- The people in each town's extra building ------------------------------------------------

const H = SKY_SHELF_HOMES;

const RESIDENTS: readonly TownTrigger[] = [
  T.folk(
    H.tethergreen.area,
    'kite-maker',
    'Kite maker Wren',
    react(
      {
        lines: [
          ['Every kite in the village is my design. Lio flies the best one.'],
          ['The strings get shorter each year. The ground gets lower.'],
        ],
      },
      { flag: STORY_DONE, emote: '♪', lines: [['Lio’s kite flew the full string today. The island held.']] },
    ),
  ),
  T.folk(
    H.anchorrest.area,
    'watch-sergeant',
    'Sergeant Brooke',
    react(
      {
        lines: [
          ['The watch-house. The chief’s maps and the sink ledger.'],
          ['A hand’s width a month. We write it down. It changes nothing.'],
        ],
      },
      { flag: MARKER_READ, lines: [['Mines under the islands. The ledger was right all along.']] },
      { flag: STORY_DONE, emote: '!', lines: [['This month’s line in the ledger says nil. Nil!']] },
    ),
  ),
  T.folk(H.anchorrest.area, 'ledger-clerk', 'Clerk Odile', [
    ['I copy the sink readings for the chief.', 'Halde’s brother Tam reads the posts on the Steps.'],
  ]),
  T.folk(
    H.driftmere.area,
    'cider-presser',
    'Presser Gil',
    react(
      {
        lines: [
          ['The academy ordered forty jugs and paid in leaflets.'],
          ['Sol says our pickers can beat their recruits. I agree.'],
        ],
      },
      { flag: STORY_DONE, lines: [['Press day is Friday again. Bring your own jug.']] },
    ),
  ),
  T.folk(
    H.lattice.area,
    'bunk-hauler',
    'Hauler Arvo',
    react(
      {
        lines: [
          ['Dawn shift, dusk shift. The stone gets heavier each week.'],
          ['Ida hasn’t slept since Pip came back.'],
        ],
      },
      { flag: STORY_DONE, lines: [['No more stone shifts. We sleep through the night now.']] },
    ),
  ),
  T.folk(
    H.undershore.area,
    'net-maker',
    'Net maker Ivo',
    react(
      {
        lines: [
          ['Fewer fish since the ore carts started.', 'Dust in the water, the divers say.'],
          ['Rhys dives off the middle pier. Ask him.'],
        ],
      },
      { flag: RIGS_STOPPED, lines: [['The carts stopped. The water is clearing already.']] },
    ),
  ),
  T.folk(
    H['halo-spire'].area,
    'lecturer',
    'Lecturer Quill',
    react(
      {
        lines: [
          ['Change in hours, not seasons. That is the academy’s promise.'],
          ['I teach it. I am less sure of it each term.'],
        ],
      },
      { flag: CORE_SEEN, lines: [['You were inside the Works? Then you know more than I do.']] },
      { flag: STORY_DONE, lines: [['New course: the spark and the road. A slow course.']] },
    ),
  ),
  T.folk(
    H['halo-spire'].area,
    'academy-student',
    'Student Linnea',
    react(
      {
        lines: [['My scholarship came with a Kindrel already changed.', 'It’s strong. It never plays.']],
      },
      { flag: STORY_DONE, emote: '♪', lines: [['We’re learning to train together now. It played today!']] },
    ),
  ),
];

/**
 * Roadside healers (owner decision v0.73): Kiln Atoll and Lee Scrub are each a long walk from
 * the nearest mending house, so a medic waits where travellers land, at the wind-lift pad and
 * the gondola platform. `healFolk` heals without setting the respawn: they are not wake-up points.
 */
const ROADSIDE_HEALERS: readonly TownTrigger[] = [
  T.healFolk(
    'kiln-atoll',
    'lift-medic',
    'Lift medic Hesper',
    ['The vents scald paws. Let me cool your team down.'],
    ['All patched. The nearest mending house is back up the lift.'],
  ),
  T.healFolk(
    'lee-scrub',
    'gondola-nurse',
    'Gondola nurse Tamsa',
    ['Dry wind, hot sand. Here, rest your Kindrels by my barrel.'],
    ['Fresh again. Driftmere’s mending house is back over the gondola.'],
  ),
];

/** Every trigger this module adds: quest givers, the catch, the finds, route beats, residents. */
export const TOWNLIFE_TRIGGERS: readonly TownTrigger[] = [
  KITE_QUEST.trigger,
  KITE_CHASER,
  PICKERS_QUEST.trigger,
  PIP_QUEST.trigger,
  ...APPRENTICE_QUEST.triggers,
  SLOW_WAY_QUEST.trigger,
  ...ROUTE_BEATS,
  ...RESIDENTS,
  ...ROADSIDE_HEALERS,
];
