/**
 * Town life in the Fjord Isles (track TOWNLIFE-fjord): a local story and a side quest in every
 * town, the people in the new rooms (homes, the gull post, the lamp room, the smithy, the
 * bathhouse, the bracket office), and the people met on the routes between towns.
 *
 * The quests, one or more per town, mix their kinds across the region:
 *
 * - Gullwick, "Skerry comes home" (catch): the gull post's best flier went wild on Harrow Strand
 *   the night the lamp went out. A scripted wild battle at its perch; catching it ends the find.
 * - Harrowhaven, "A word for Eirik" (find a person; track NPC-REGION, in `scripts.ts`).
 * - Pinecrest, "Amber for the hut" (fetch): no lamp oil since the lighthouse went dark, so the
 *   climbers' hut wants glow amber from the Pine Isles' far island.
 * - Beaconholm, "Four empty perches" (story steps): the lamp keeper's apprentice wants to know
 *   where the beacon Kindrels went; the stages follow the region's story (Morrow, then the caves).
 * - Steamholt, "The miners' pool" (battle): a hot-tempered wild Kindrel holds the pool on the
 *   Vent Fields where the tired mine Kindrels soak; drive it off.
 * - Northsound, "A name in big letters" (story steps over the crests): the bracket office chalks
 *   a challenger up once three crests are won, and in ink at six.
 *
 * Rewards are shop goods only (orbs, tonics, a held charm): nothing sellable, no crest manual.
 * Every quest follows the side-quest shape the goal tracker reads (`content/_lib/sideQuest.ts`:
 * flag stages), and every giver gets its whole script here, so none has another trigger.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { type SideQuestDef, sideQuest } from '../../../_lib/sideQuest';
import { type Box, hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const R = 'fjord' as const;
const T = townsfolkFor(R);

/** Story flags (`FJ` in `../story/spine.ts`; world content does not import the story). */
const BEACON_SEEN = 'fjord-lighthouse-visited';
const MINE_FOUND = 'fjord-mine-found';
const CLUE = 'fjord-clue';
const LIEUTENANT_BEATEN = 'fjord-lieutenant-beaten';
const HALE_BEATEN = 'fjord-hale-beaten';
const STORY_DONE = 'fjord-story-done';
const CRESTS = [
  'harrow-hall',
  'pinecrest-hall',
  'windroost-hall',
  'beaconholm-hall',
  'steamholt-hall',
  'northsound-hall',
].map(hallWon);

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});
const questFlags = (id: string) => ({
  started: `${R}-quest-${id}-started`,
  found: `${R}-quest-${id}-found`,
  done: `${R}-quest-${id}-done`,
});

interface Giver {
  area: string;
  npc: string;
  speaker: string;
}

/** The giver's script, as `sideQuest` builds it: ask, remind, reward, then the after lines. */
function giverTrigger(
  id: string,
  g: Giver,
  f: { started: string; ready: FlagExpr; done: string },
  q: {
    ask: readonly Box[];
    reminder: readonly EventCmd[];
    thanks: readonly Box[];
    reward: { item: string; qty?: number };
    after: readonly Box[];
  },
): TownTrigger {
  return {
    id: `${g.area}-${g.npc}`,
    on: 'interact',
    areaId: g.area,
    target: g.npc,
    region: R,
    role: 'townsfolk',
    script: [
      ifCmd(f.done, sayAll(g.speaker, q.after), [
        ifCmd(
          f.ready,
          [
            ...sayAll(g.speaker, q.thanks),
            { cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 },
            { cmd: 'setFlag', flag: f.done },
            ...sayAll(g.speaker, q.after),
          ],
          [
            ifCmd(
              f.started,
              [...q.reminder],
              [
                { cmd: 'emote', actor: g.npc, emote: '!' },
                ...sayAll(g.speaker, q.ask),
                { cmd: 'setFlag', flag: f.started },
                { cmd: 'quest', quest: `${R}-${id}`, start: true },
              ],
            ),
          ],
        ),
      ]),
    ],
  };
}

// ---- Scripted wild battles: a catch quest and a battle quest -------------------------------

interface WildQuestSpec {
  id: string;
  title: string;
  giver: Giver;
  ask: readonly Box[];
  reminder: readonly Box[];
  /** The perch or pool on a route: an object whose interaction starts the battle. */
  find: {
    area: string;
    target: string;
    label: string;
    form: string;
    relLevel: readonly [number, number];
    /** `catch`: only a catch ends the find. `battle`: winning or catching does. */
    goal: 'catch' | 'battle';
    speaker: string;
    before: readonly Box[];
    won: readonly Box[];
    caught: readonly Box[];
    fled: readonly Box[];
  };
  returnLabel: string;
  thanks: readonly Box[];
  reward: { item: string; qty?: number };
  after: readonly Box[];
}

/** A quest whose find is a scripted wild battle at an object on a route. */
function wildQuest(q: WildQuestSpec): { quest: SideQuestDef; triggers: TownTrigger[] } {
  const f = questFlags(q.id);
  const fd = q.find;
  const found: EventCmd = { cmd: 'setFlag', flag: f.found };
  const lose = [say(fd.speaker, ['Too much for your team today.', 'Rest them and come back.'])];
  const find: TownTrigger & { when: FlagExpr } = {
    id: `${fd.area}-${fd.target}`,
    on: 'interact',
    areaId: fd.area,
    target: fd.target,
    region: R,
    role: 'townsfolk',
    when: `${f.started} && !${f.found}`,
    script: [
      ...sayAll(fd.speaker, fd.before),
      {
        cmd: 'wildBattle',
        form: fd.form,
        relLevel: [...fd.relLevel],
        win: [...sayAll(fd.speaker, fd.won), ...(fd.goal === 'battle' ? [found] : [])],
        caught: [...sayAll(fd.speaker, fd.caught), found],
        fled: sayAll(fd.speaker, fd.fled),
        lose,
      },
    ],
  };
  return {
    quest: {
      id: `${R}-${q.id}`,
      region: R,
      side: true,
      title: q.title,
      giver: { area: q.giver.area, npc: q.giver.npc, speaker: q.giver.speaker },
      stages: [
        { label: fd.label, objective: { flag: f.found } },
        { label: q.returnLabel, objective: { flag: f.done } },
      ],
    },
    triggers: [
      giverTrigger(
        q.id,
        q.giver,
        { started: f.started, ready: f.found, done: f.done },
        {
          ask: q.ask,
          reminder: sayAll(q.giver.speaker, q.reminder),
          thanks: q.thanks,
          reward: q.reward,
          after: q.after,
        },
      ),
      find,
    ],
  };
}

// ---- Story-step quests ---------------------------------------------------------------------

interface StepQuestSpec {
  id: string;
  title: string;
  giver: Giver;
  ask: readonly Box[];
  /** The steps, in order: each is done when its flag expression holds. */
  steps: readonly { label: string; flag: FlagExpr; reminder: readonly Box[] }[];
  returnLabel: string;
  thanks: readonly Box[];
  reward: { item: string; qty?: number };
  after: readonly Box[];
}

/** A quest that follows the region's own progress: its stages are story or crest flags. */
function stepQuest(q: StepQuestSpec): { quest: SideQuestDef; triggers: TownTrigger[] } {
  const f = questFlags(q.id);
  const all = q.steps.map((s) => `(${s.flag})`).join(' && ');
  // The reminder names the first step not yet done.
  const reminder = q.steps.reduceRight<EventCmd[]>(
    (rest, s) => [ifCmd(s.flag, rest, sayAll(q.giver.speaker, s.reminder))],
    [],
  );
  return {
    quest: {
      id: `${R}-${q.id}`,
      region: R,
      side: true,
      title: q.title,
      giver: { area: q.giver.area, npc: q.giver.npc, speaker: q.giver.speaker },
      stages: [
        ...q.steps.map((s) => ({ label: s.label, objective: { flag: s.flag } })),
        { label: q.returnLabel, objective: { flag: f.done } },
      ],
    },
    triggers: [
      giverTrigger(
        q.id,
        q.giver,
        { started: f.started, ready: `${f.started} && ${all}`, done: f.done },
        { ask: q.ask, reminder, thanks: q.thanks, reward: q.reward, after: q.after },
      ),
    ],
  };
}

// ---- The quests ----------------------------------------------------------------------------

/** Gullwick: the gull post's best flier went wild on the strand. A catch. */
export const SKERRY_QUEST = wildQuest({
  id: 'skerry-comes-home',
  title: 'Skerry comes home',
  giver: { area: 'gullwick-loft', npc: 'gull-keeper-torhild', speaker: 'Gull keeper Torhild' },
  ask: [
    ['No ferry, so the post goes by wing. My fliers carry it.', 'Carried it. Until the lamp went out.'],
    ['Skerry, my best, got lost in the dark that night.', 'Now it nests on a post on Harrow Strand. Wild.'],
    ['It won’t come to my whistle any more.', 'Wear it down gently and catch it. Please.'],
  ],
  reminder: [['Skerry’s perch is on Harrow Strand, north of the road.', 'Catch it gently. It’s scared.']],
  find: {
    area: 'harrow-strand',
    target: 'gull-perch',
    label: 'Catch Skerry, the runaway flier, at its perch on Harrow Strand.',
    form: 'tinsbill',
    relLevel: [80, 120],
    goal: 'catch',
    speaker: 'Skerry',
    before: [
      ['Skreee! Skerry ruffles up on its post.', 'It knows the gull post’s whistle. It doesn’t trust it.'],
    ],
    won: [['Skerry flaps off, tired, and settles further down the post.', 'It will be back. Bring orbs.']],
    caught: [['Skerry settles in the orb. A long, tired sigh.', 'Torhild will want to know.']],
    fled: [['You back away. Skerry watches you go.']],
  },
  returnLabel: 'Tell Gull keeper Torhild in the gull loft at Gullwick that Skerry is safe.',
  thanks: [
    ['Skerry! Oh, look at you. All feathers and nerves.', 'It chose to go with you. I can see that.'],
    ['Then it’s yours, and the post will manage.', 'Take these orbs. Fliers like a soft catch.'],
  ],
  reward: { item: 'squall-orb', qty: 3 },
  after: [['Skerry looks well. Bring it by when the lamp’s lit.', 'It might fly a letter for old times.']],
});

/** Pinecrest: no lamp oil, so the hut wants glow amber from the Pine Isles. A fetch. */
export const AMBER_QUEST = sideQuest(R, {
  id: 'amber-for-the-hut',
  title: 'Amber for the hut',
  giver: { area: 'pinecrest-hut', npc: 'hut-warden', speaker: 'Hut warden Rolv' },
  ask: [
    ['No lamp oil anywhere since the lighthouse went dark.', 'Beaconholm bought it all for hand lamps.'],
    [
      'Glow amber does the job. Old pine sap, set hard.',
      'There’s a lump on the far Pine Isle, by the hermit.',
    ],
    ['Fetch it? Climbers come in after dark.', 'They need to see the hooks.'],
  ],
  reminder: [['The amber’s on the far east Pine Isle.', 'Take a skiff from the pier past the ring road.']],
  find: {
    kind: 'item',
    area: 'pine-isles',
    x: 47,
    y: 20,
    item: 'glow-amber',
    label: 'Find glow amber on the far east Pine Isle.',
  },
  returnLabel: 'Bring the glow amber to Hut warden Rolv in the climbers’ hut at Pinecrest.',
  thanks: [['That’s a good lump. Look at it shine.', 'Every climber will thank you. Starting with me.']],
  reward: { item: 'dusk-orb', qty: 3 },
  after: [['The amber lamp glows all night now.', 'Climbers say it’s nicer than oil. Quieter, too.']],
});

/** Beaconholm: where did the beacon Kindrels go? Story steps. */
export const PERCHES_QUEST = stepQuest({
  id: 'four-empty-perches',
  title: 'Four empty perches',
  giver: { area: 'beaconholm-lighthouse', npc: 'lamp-apprentice', speaker: 'Lamp apprentice Eskil' },
  ask: [
    [
      'Four perches, four beacon Kindrels. I fed them every night.',
      'Then the door was open and they were gone.',
    ],
    [
      'Keeper Morrow won’t say much. She’s angry. Or sad.',
      'Find out where they went? I need to know they’re all right.',
    ],
  ],
  steps: [
    {
      label: 'Ask Keeper Morrow, by the lighthouse door, what happened.',
      flag: BEACON_SEEN,
      reminder: [
        [
          'Keeper Morrow is outside, by the tower door.',
          'She’ll tell you straight. She tells everyone straight.',
        ],
      ],
    },
    {
      label: 'Find where the beacon Kindrels went (the sea caves, Morrow says).',
      flag: CLUE,
      reminder: [
        [
          'The sea caves, under town? The stair’s by the boat sheds.',
          'Take a lantern. They don’t like it bright.',
        ],
      ],
    },
  ],
  returnLabel: 'Tell Lamp apprentice Eskil in the lighthouse what you found.',
  thanks: [
    ['In the caves, safe, with cousins? Pale ones?', 'Then they weren’t stolen. They went home.'],
    ['Here. Keeper says this is yours now.', 'She wore it on cold nights up here.'],
  ],
  reward: { item: 'calm-pendant' },
  after: [['I still sweep the perches. Habit.', 'If they ever want to come back, it’s clean.']],
});

/** Steamholt: a hot-tempered wild Kindrel holds the miners' pool. A battle. */
export const POOL_QUEST = wildQuest({
  id: 'miners-pool',
  title: 'The miners’ pool',
  giver: { area: 'steamholt-spa', npc: 'bath-keeper-gunhild', speaker: 'Bath keeper Gunhild' },
  ask: [
    [
      'The mine’s Kindrels come up to soak in a pool on the Vent Fields.',
      'Warm, quiet, nobody yelling shifts at them.',
    ],
    [
      'Now a wild one with a temper has taken it over.',
      'Drive it off? Battle it, don’t hurt it. It’ll find a new spot.',
    ],
  ],
  reminder: [
    ['The miners’ pool is in the south-west of the Vent Fields.', 'Look for the steam and the angry noises.'],
  ],
  find: {
    area: 'vent-fields',
    target: 'miners-pool',
    label: 'Drive the hot-tempered wild Kindrel out of the miners’ pool on the Vent Fields.',
    form: 'kettoad',
    relLevel: [560, 620],
    goal: 'battle',
    speaker: 'Miners’ pool',
    before: [['The water churns. Something big and grumpy surfaces.', 'It does not want company.']],
    won: [['The wild Kindrel hops off into the steam, sulking.', 'The pool is free.']],
    caught: [['It settles in the orb, still grumbling.', 'The pool is free.']],
    fled: [['You step back. The water keeps churning.']],
  },
  returnLabel: 'Tell Bath keeper Gunhild in the Steamholt bathhouse that the pool is free.',
  thanks: [
    ['Free? Ha! The mine Kindrels will be up by supper.', 'Take these. Spa strength, for your own team.'],
  ],
  reward: { item: 'stamina-draught', qty: 2 },
  after: [
    ['The miners’ Kindrels soak every evening now.', 'They come down the hill looking ten years younger.'],
  ],
});

/** Northsound: a challenger's name goes on the board at three crests, in ink at six. Story steps. */
export const BOARD_QUEST = stepQuest({
  id: 'name-in-big-letters',
  title: 'A name in big letters',
  giver: { area: 'northsound-bracket', npc: 'records-clerk', speaker: 'Records clerk Ingvild' },
  ask: [
    ['Every challenger gets a line in the results book.', 'Chalk at three crests, ink at six. Rules.'],
    ['Come back with the crests and I’ll write you in.', 'Spelled right. Unlike some people’s copies.'],
  ],
  steps: [
    {
      label: 'Win three of the Fjord Isles’ six crests.',
      flag: `${CRESTS[0]} && ${CRESTS[1]} && ${CRESTS[2]}`,
      reminder: [['Three crests for chalk. The first three halls will do.']],
    },
    {
      label: 'Win all six of the Fjord Isles’ crests.',
      flag: CRESTS.join(' && '),
      reminder: [['Chalked up! Now three more for ink.', 'Torvald, Ottilie, and the pairs hall here.']],
    },
  ],
  returnLabel: 'Show Records clerk Ingvild in the Northsound bracket office your six crests.',
  thanks: [['Six crests. In ink, then. Big letters.', 'And a tonic from the office. Tradition.']],
  reward: { item: 'whole-tonic', qty: 2 },
  after: [['Your name’s in the book. Ink doesn’t rub off.', 'Neither does a bad copy. Remember that.']],
});

export const FJORD_TOWNLIFE_QUESTS = [
  SKERRY_QUEST.quest,
  AMBER_QUEST.quest,
  PERCHES_QUEST.quest,
  POOL_QUEST.quest,
  BOARD_QUEST.quest,
];

/** The quest givers in the towns and their rooms (each NPC's only trigger). */
export const FJORD_TOWNLIFE_QUEST_FOLK: readonly TownTrigger[] = [
  ...SKERRY_QUEST.triggers.filter((t) => t.areaId !== 'harrow-strand'),
  ...AMBER_QUEST.triggers,
  ...PERCHES_QUEST.triggers,
  ...POOL_QUEST.triggers.filter((t) => t.areaId !== 'vent-fields'),
  ...BOARD_QUEST.triggers,
];

/** The quest finds on the routes: the perch and the pool (interact triggers with a guard). */
export const FJORD_TOWNLIFE_FINDS: readonly TownTrigger[] = [
  ...SKERRY_QUEST.triggers.filter((t) => t.areaId === 'harrow-strand'),
  ...POOL_QUEST.triggers.filter((t) => t.areaId === 'vent-fields'),
];

// ---- People in the new rooms ---------------------------------------------------------------

export const FJORD_ROOM_FOLK: readonly TownTrigger[] = [
  T.folk('gullwick-bakehouse', 'baker-apprentice', 'Apprentice baker Kai', [
    ['Gran Hilde bakes, I carry. Forty buns to the hall each week.', 'Sigrun eats six of them herself.'],
  ]),
  T.folk(
    'harrowhaven-boatshed',
    'apprentice-sten',
    'Apprentice Sten',
    react(
      {
        lines: [['That skiff on the slip is for the ferry crew.', 'If the ferry ever comes off the rocks.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The ferry’s off the rocks! We patched her in a day.', 'Well. Three days.']],
      },
    ),
  ),
  T.folk(
    'harrowhaven-maren',
    'maren-lodger',
    'Lodger Sissel',
    react(
      { lines: [['I rent Maren’s back room. She talks about Eirik all day.', 'Sheep this, Eirik that.']] },
      {
        flag: 'fjord-quest-word-for-eirik-done',
        lines: [['Eirik came home for supper! Three bowls.', 'Maren hasn’t stopped smiling.']],
      },
    ),
  ),
  T.folk('pinecrest-sigga', 'sigga-grandson', 'Sigga’s grandson Ove', [
    ['Gran says ghosts like moss tea. I’ve never seen one drink.', 'I’ve never seen a ghost either.'],
  ]),
  T.folk(
    'beaconholm-smithy',
    'smith-apprentice',
    'Smith’s apprentice Tiril',
    react(
      {
        lines: [
          ['Ketil won’t buy Tallow’s copper now. Says it’s tired copper.', 'I didn’t know copper got tired.'],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [
          ['You saw the mine. Now I know what Ketil meant.', 'The Kindrels were tired. Not the copper.'],
        ],
      },
    ),
  ),
  T.folk(
    'steamholt-spa',
    'soaking-miner',
    'Soaking miner Jarle',
    react(
      { lines: [['Ahh. First soak in a month. My Kindrel’s already asleep.']] },
      {
        flag: 'fjord-quest-miners-pool-done',
        lines: [['The pool on the fields is ours again. Thanks.', 'We go there after shift now.']],
      },
    ),
  ),
  T.folk('steamholt-torun', 'torun-niece', 'Torun’s niece Asa', [
    ['Auntie makes salves in the kitchen. The whole house smells of it.', 'Mint and fish. Mostly fish.'],
  ]),
];

// ---- People on the routes ------------------------------------------------------------------

export const FJORD_ROUTE_FOLK: readonly TownTrigger[] = [
  // Roadside healer (owner decision v0.73): heals, never a wake-up point.
  T.healFolk(
    'pine-isles',
    'herb-keeper-gyda',
    'Herb keeper Gyda',
    ['Long paddle out here. Sit on the landing a moment.', 'Pine resin and warm moss. Your team first.'],
    ['There. Rested. The mending hut in Pinecrest is back across the lake.'],
  ),
  T.folk(
    'harrow-strand',
    'passenger-ruth',
    'Ferry passenger Ruth',
    react(
      {
        lines: [
          ['I was on the evening ferry when it hit the rocks.', 'No lamp, no warning. Just a crunch.'],
          [
            'I camp here with my cases till it sails again.',
            'Someone left a leaflet under my door. ‘Ask your Kindrels.’',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The lamp’s lit and the ferry’s afloat!', 'I’m packing. Finally.']],
      },
    ),
  ),
  T.folk(
    'heather-moor',
    'cart-hand-geir',
    'Cart hand Geir',
    react(
      {
        lines: [
          ['Ore carts run day and night since fish prices fell.', 'Mr Tallow’s orders. Not mine to ask.'],
          ['The cart Kindrels are slow lately. Tired, I suppose.', 'Everyone’s tired.'],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [['I should’ve asked. I walked past them every night.', 'They’ll rest now. I’ll see to it.']],
      },
      {
        flag: STORY_DONE,
        lines: [['No carts tonight. The mine’s shut.', 'I’m learning to herd sheep. Eirik’s teaching me.']],
      },
    ),
  ),
  T.folk(
    'pine-isles',
    'hermit-bergljot',
    'Hermit Bergljot',
    react(
      {
        lines: [
          [
            'The night the lamp went dark, four lights flew over my isle.',
            'Low, towards the sea caves under Beaconholm.',
          ],
          ['Nobody asks a hermit. So I tell the pines.', 'There’s amber by the water, if you want it.'],
        ],
      },
      { flag: CLUE, lines: [['You found them in the caves? Good.', 'I knew those lights looked happy.']] },
    ),
  ),
  T.folk(
    'kelp-sound',
    'front-deckhand-una',
    'Front deckhand Una',
    react(
      {
        lines: [
          [
            'That’s our boat at the church. Lieutenant Sorley’s orders.',
            'Nobody goes up the porch till Hale says.',
          ],
        ],
      },
      {
        flag: CLUE,
        lines: [['Sorley says you’re expected. By the bell.', 'Don’t let him talk you into joining. Or do.']],
      },
      {
        flag: LIEUTENANT_BEATEN,
        lines: [['Sorley lost? Fair, he says. Fair.', 'We’re rowing back tonight.']],
      },
    ),
  ),
  T.folk(
    'cliff-walk',
    'front-lookout-freya',
    'Front lookout Freya',
    react(
      {
        lines: [['Leaflet? It only says: ‘Ask your Kindrels.’', 'The wind takes most of them. Fitting.']],
      },
      { flag: BEACON_SEEN, lines: [['You met Morrow. She’s not wrong to be angry.', 'Neither are we.']] },
      {
        flag: HALE_BEATEN,
        lines: [['You beat Hale and still listened. Rare.', 'Keep a leaflet. Read it again some winter.']],
      },
    ),
  ),
  T.folk(
    'glacier-field',
    'surveyor-klara',
    'Surveyor Klara',
    react(
      {
        lines: [
          [
            'Ministry of Supply. I measure the ice for a copper road.',
            'Faster carts, more crates. The Ministry likes crates.',
          ],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [
          [
            'The mine’s copper? The Ministry never asks how it’s dug.',
            'I just measure. I’ll measure slower.',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          [
            'No copper road now. The mine is shut.',
            'The Ministry will want a report. I’ll write a long one.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'vent-fields',
    'mine-hand-torgeir',
    'Mine hand Torgeir',
    react(
      {
        lines: [
          [
            'My cart Kindrel sleeps the moment it’s warm.',
            'Double shifts. It can’t stop, so it sleeps here.',
          ],
        ],
      },
      {
        flag: MINE_FOUND,
        lines: [['Lusk says rest days from now on. Real ones.', 'Look at it. Snoring like a kettle.']],
      },
    ),
  ),
  T.folk(
    'basalt-flats',
    'carter-frode',
    'Carter Frode',
    react(
      {
        lines: [
          [
            'Timber for the arena stands, stuck in black sand.',
            'Without the stands, nobody sits. Without seats, no cheering.',
          ],
          ['Nobody cheers with the lamp dark anyway, they say.', 'So I wait. Wheels deep.'],
        ],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The lamp’s lit! Half of Steamholt came out to dig me loose.', 'Stands go up tomorrow.']],
      },
    ),
  ),
];
