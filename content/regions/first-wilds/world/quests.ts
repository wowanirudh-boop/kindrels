/**
 * First Wilds town quests (track TOWNLIFE-first-wilds): every town has a local problem that a
 * town NPC turns into a quest, and the kinds are mixed across the region:
 *
 *   Wayhearth    find a person   the spring keeper's brother, counting fleet carts on Cinderfall Road
 *   Emberroot    battle          the surveyor who capped the forges' vent
 *   Stonecircle  find a person   the tale-keeper's apprentice at the Fossil Cliffs (track NPC-REGION;
 *                                its giver now sits in the lore house)
 *   Mirror Lake  fetch           Glow Amber from Glacier Steps for the Star Watch's lamp
 *   Reedmouth    calm or catch   the Kindrel cutting the last nets at the landing (a scripted wild battle)
 *   Rootgather   story step      what the roots heard: once the Origin Tree is safe, ask its keeper
 *
 * Every quest shows in the goal tracker as a side quest (the engine's staged quests, flag
 * objectives). Town scripts read only `first-wilds-` flags (the towns check); the stages may also
 * read the pickup flag of an item find. Rewards are healing items, orbs or one held item: never a
 * crest manual, never a find that sells.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { pickup, pickupTaken } from '../../../_lib/pickups';
import { type SideQuestDef, sideQuest } from '../../../_lib/sideQuest';
import { type Box, type Lines, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const R: RegionId = 'first-wilds';
const T = townsfolkFor(R);

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});
const setFlag = (flag: string): EventCmd => ({ cmd: 'setFlag', flag });

/** A quest's flags: `first-wilds-quest-<id>-<step>`. */
export const questFlag = (id: string, step: string): string => `${R}-quest-${id}-${step}`;

interface Giver {
  area: string;
  npc: string;
  speaker: string;
}

interface GiverSpec {
  id: string;
  title: string;
  giver: Giver;
  ask: readonly Box[];
  reminder: readonly Box[];
  thanks: readonly Box[];
  reward: { item: string; qty?: number };
  after: readonly Box[];
  /** Ready to hand in: a flag, or an item the giver takes back. */
  ready: { flag: FlagExpr } | { take: string };
}

/** The giver's trigger: asks, reminds, takes the find back and rewards, then thanks. */
function giverTrigger(q: GiverSpec): TownTrigger {
  const g = q.giver;
  const started = questFlag(q.id, 'started');
  const done = questFlag(q.id, 'done');
  const reminder = sayAll(g.speaker, q.reminder);
  const reward: EventCmd[] = [
    ...('take' in q.ready ? [{ cmd: 'take', item: q.ready.take, count: 1, else: reminder }] : []),
    ...sayAll(g.speaker, q.thanks),
    { cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 },
    setFlag(done),
    ...sayAll(g.speaker, q.after),
  ];
  const ask: EventCmd[] = [
    { cmd: 'emote', actor: g.npc, emote: '!' },
    ...sayAll(g.speaker, q.ask),
    setFlag(started),
    { cmd: 'quest', quest: `${R}-${q.id}`, start: true },
  ];
  const open: EventCmd[] = 'flag' in q.ready ? [ifCmd(q.ready.flag, reward, reminder)] : reward;
  return {
    id: `${g.area}-${g.npc}`,
    on: 'interact',
    areaId: g.area,
    target: g.npc,
    region: R,
    role: 'townsfolk',
    script: [ifCmd(done, sayAll(g.speaker, q.after), [ifCmd(started, open, ask)])],
  };
}

/** A person whose script runs the quest's middle step while it is open. */
function stepTrigger(
  area: string,
  npc: string,
  speaker: string,
  o: { open: FlagExpr; step: EventCmd[]; otherwise: Lines },
): TownTrigger {
  const otherwise = T.folk(area, npc, speaker, o.otherwise).script as EventCmd[];
  return {
    id: `${area}-${npc}`,
    on: 'interact',
    areaId: area,
    target: npc,
    region: R,
    role: 'townsfolk',
    script: [ifCmd(o.open, o.step, otherwise)],
  };
}

const quest = (
  id: string,
  title: string,
  giver: SideQuestDef['giver'],
  stages: SideQuestDef['stages'],
): SideQuestDef => ({
  id: `${R}-${id}`,
  region: R,
  side: true,
  title,
  giver,
  stages,
});

// ---- Wayhearth: the spring keeper's brother (find a person) --------------------------------

/**
 * The spring's channel is choked with ash since the fleet's carts churned the road, and the only
 * man who knows how to clear it went up Cinderfall Road to count the carts.
 */
export const SPRING_QUEST = sideQuest(R, {
  id: 'spring-brother',
  title: 'The spring keeper’s brother',
  giver: { area: 'wayhearth', npc: 'wayhearth-spring-keeper', speaker: 'Spring keeper Ottilie' },
  ask: [
    [
      'The spring runs cooler every day. Ash from the fleet’s carts',
      'is clogging the channel, and I can’t clear it alone.',
    ],
    [
      'My brother Lorcan knows the channel. He went up Cinderfall Road',
      'to count the fleet’s carts and never came back down.',
    ],
    ['Find him for me? He’ll be somewhere he can see the road.'],
  ],
  reminder: [
    ['Any sign of Lorcan? Try Cinderfall Road, past Emberroot.', 'He likes a high place with a view.'],
  ],
  find: {
    kind: 'talk',
    area: 'cinderfall-road',
    npc: 'cinderfall-cart-counter',
    speaker: 'Lorcan',
    lines: [
      [
        'Ottilie sent you? The channel! I forgot all about it.',
        'I’ve been up here counting carts for three days.',
      ],
      [
        'Forty-one carts, all north to the nest climb. All loaded.',
        'Tell her I’m coming. And tell the Order what I saw.',
      ],
    ],
    otherwise: [
      [
        'Carts go up to the nest full and come back fuller.',
        'Somebody should be writing this down. So I am.',
      ],
    ],
    label: 'Find the spring keeper’s brother on Cinderfall Road.',
  },
  returnLabel: 'Tell Ottilie in Wayhearth that Lorcan is coming home.',
  thanks: [
    [
      'Forty-one carts, and he forgot the channel. That’s Lorcan.',
      'Thank you. Take these, for your Kindrels’ sake.',
    ],
  ],
  reward: { item: 'deep-salve', qty: 3 },
  after: [
    ['The water’s warming again. Lorcan cleared the channel', 'and talked the whole time about carts.'],
  ],
});

// ---- Emberroot: the capped vent (battle) ----------------------------------------------------

const VENT = 'capped-vent';
const VENT_STARTED = questFlag(VENT, 'started');
const VENT_FOUND = questFlag(VENT, 'found');
const PELL = 'emberroot-surveyor-pell';
const PELL_NAME = 'Surveyor Pell';

export const VENT_QUEST = {
  quest: quest(
    VENT,
    'The capped vent',
    { area: 'emberroot', npc: 'emberroot-forge-keeper', speaker: 'Forge-keeper Bettina' },
    [
      {
        label: 'Get Surveyor Pell to lift the cap on Emberroot’s east vent.',
        objective: { flag: VENT_FOUND },
      },
      { label: 'Tell the forge-keeper the vent is open.', objective: { flag: questFlag(VENT, 'done') } },
    ],
  ),
  triggers: [
    giverTrigger({
      id: VENT,
      title: 'The capped vent',
      giver: { area: 'emberroot', npc: 'emberroot-forge-keeper', speaker: 'Forge-keeper Bettina' },
      ask: [
        [
          'My kilns draw heat from the east vent field.',
          'Three days ago a fleet surveyor capped the biggest vent.',
        ],
        [
          '“For measurement,” he says. My forges are going cold.',
          'His name is Pell. He’s in the fenced field, south-east.',
        ],
        ['He won’t listen to a smith. He might listen to a trainer.'],
      ],
      reminder: [
        [
          'Pell’s still squatting on my vent, south-east of the crater.',
          'Show him a trainer who won’t be measured.',
        ],
      ],
      thanks: [
        [
          'I felt the draught come back before you said a word.',
          'Here: I ground this whetstone on the first hot kiln.',
        ],
      ],
      reward: { item: 'whetstone-chip' },
      after: [
        ['The forges are roaring again. Pell even said sorry.', 'Well. He said “noted”. Close enough.'],
      ],
      ready: { flag: VENT_FOUND },
    }),
    stepTrigger('emberroot', PELL, PELL_NAME, {
      open: `${VENT_STARTED} && !${VENT_FOUND}`,
      step: [
        say(PELL_NAME, [
          'The forge-keeper sent you? The cap stays',
          'until my readings are done. Fleet orders.',
        ]),
        {
          cmd: 'battle',
          trainer: 'first-wilds-surveyor-pell',
          kind: 'trainer',
          win: [
            say(PELL_NAME, [
              'All right, all right. I’ll lift it.',
              'The readings can be rough. Like my team.',
            ]),
            setFlag(VENT_FOUND),
          ],
          lose: [say(PELL_NAME, ['Readings continue. Come back when your team’s rested.'])],
        },
      ],
      otherwise: react(
        {
          lines: [
            ['Survey work. I measure the vent, the fleet decides.', 'Don’t stand on the stakes, please.'],
          ],
        },
        {
          flag: VENT_FOUND,
          lines: [
            ['Cap’s off. The readings will have to be rough.', 'The smith is very loud when she’s happy.'],
          ],
        },
      ),
    }),
  ] as TownTrigger[],
};

// ---- Mirror Lake: a lamp for the Star Watch (fetch) -----------------------------------------

const AMBER = 'star-amber';
const AMBER_PICKUP = pickup(44, 17, 'glow-amber', {
  id: `quest-${AMBER}`,
  when: questFlag(AMBER, 'started'),
});

export const AMBER_QUEST = {
  quest: quest(
    AMBER,
    'A lamp for the Star Watch',
    { area: 'mirror-lake-star-watch', npc: 'mirror-lake-star-keeper', speaker: 'Star-keeper Hedda' },
    [
      {
        label: 'Find Glow Amber by the tarn on Glacier Steps.',
        objective: {
          flag: `${pickupTaken('glacier-steps', AMBER_PICKUP.id)} || ${questFlag(AMBER, 'done')}`,
        },
      },
      {
        label: 'Bring the amber to the star-keeper in the Star Watch.',
        objective: { flag: questFlag(AMBER, 'done') },
      },
    ],
  ),
  triggers: [
    giverTrigger({
      id: AMBER,
      title: 'A lamp for the Star Watch',
      giver: { area: 'mirror-lake-star-watch', npc: 'mirror-lake-star-keeper', speaker: 'Star-keeper Hedda' },
      ask: [
        [
          'The Watch lamp cracked in the cold snap. Without it',
          'no one on the lake can find the hut after dark.',
        ],
        [
          'The old lamps burned Glow Amber. It washes out of the ice',
          'by the tarn on Glacier Steps, north of town.',
        ],
        ['Bring me one piece and the Watch will shine again.'],
      ],
      reminder: [['Glow Amber, by the tarn on Glacier Steps.', 'Follow the path north out of town.']],
      thanks: [
        ['Oh, it’s warm, even in this cold. Perfect.', 'Here, for your trouble. Keep your team mended.'],
      ],
      reward: { item: 'whole-tonic', qty: 2 },
      after: [
        ['The lamp’s lit. The lake shows it twice, like the stars.', 'Come up on a clear night and look.'],
      ],
      ready: { take: 'glow-amber' },
    }),
  ] as TownTrigger[],
  pickup: AMBER_PICKUP,
};

// ---- Reedmouth: the net-cutter (calm or catch) ----------------------------------------------

const NETS = 'net-cutter';
const NETS_STARTED = questFlag(NETS, 'started');
const NETS_FOUND = questFlag(NETS, 'found');
const ILSE = 'Netter Ilse';

export const NET_QUEST = {
  quest: quest(
    NETS,
    'The net-cutter',
    { area: 'reedmouth', npc: 'reedmouth-net-mender', speaker: 'Net mender Gudrun' },
    [
      {
        label: 'Calm or catch the Kindrel cutting the nets at the Reedmouth landing.',
        objective: { flag: NETS_FOUND },
      },
      { label: 'Tell the net mender the nets are safe.', objective: { flag: questFlag(NETS, 'done') } },
    ],
  ),
  triggers: [
    giverTrigger({
      id: NETS,
      title: 'The net-cutter',
      giver: { area: 'reedmouth', npc: 'reedmouth-net-mender', speaker: 'Net mender Gudrun' },
      ask: [
        [
          'The fleet took our boats, so we fish with nets off the landing.',
          'And every night something cuts them to ribbons.',
        ],
        [
          'A wild Kindrel, with claws like shears. Ilse is watching',
          'the nets at the end of the pier. Help her?',
        ],
        ['Calm it or catch it. Either way, the nets live.'],
      ],
      reminder: [
        [
          'Ilse’s at the end of the landing pier, south of the bridge.',
          'The cutter comes when the nets go in.',
        ],
      ],
      thanks: [
        ['Not one torn net this morning! Not one.', 'Here. A spark for the next time a Kindrel falls.'],
      ],
      reward: { item: 'bright-rekindle' },
      after: [['Nets whole, fish in, boats still missing.', 'Two out of three. Reedmouth has known worse.']],
      ready: { flag: NETS_FOUND },
    }),
    stepTrigger('reedmouth', 'reedmouth-net-watcher', ILSE, {
      open: `${NETS_STARTED} && !${NETS_FOUND}`,
      step: [
        say(ILSE, ['Shh. The nets just went in. Watch the water.']),
        { cmd: 'emote', actor: 'reedmouth-net-watcher', emote: '!' },
        say(ILSE, ['There! In the net! Go, before it cuts through!']),
        {
          cmd: 'wildBattle',
          form: 'ebbpinch',
          relLevel: [320, 340],
          win: [
            say(ILSE, ['It let go and swam for the sea.', 'It won’t come back to these nets in a hurry.']),
            setFlag(NETS_FOUND),
          ],
          caught: [
            say(ILSE, [
              'You caught it! Our net-cutter has a trainer now.',
              'Be kind to it. It was only hungry.',
            ]),
            setFlag(NETS_FOUND),
          ],
          fled: [say(ILSE, ['It slipped off into the channel.', 'It’ll be back tomorrow. So will we.'])],
          lose: [say(ILSE, ['It got away with half the net.', 'Rest your team and try again.'])],
        },
      ],
      otherwise: react(
        { lines: [['I watch the nets. The nets watch the fish.', 'Nobody watches me. It’s very peaceful.']] },
        {
          flag: NETS_FOUND,
          lines: [['Not a single cut since you came.', 'I almost miss the excitement. Almost.']],
        },
      ),
    }),
  ] as TownTrigger[],
};

// ---- Rootgather: what the roots heard (story step) ------------------------------------------

const ROOTS = 'roots-heard';
const ROOTS_STARTED = questFlag(ROOTS, 'started');
const ROOTS_FOUND = questFlag(ROOTS, 'found');
const STORY_DONE = 'first-wilds-story-done';
const ORIGIN_KEEPER = 'Origin keeper';

export const ROOTS_QUEST = {
  quest: quest(
    ROOTS,
    'What the roots heard',
    { area: 'rootgather-root-house', npc: 'rootgather-root-singer', speaker: 'Root-singer Wenna' },
    [
      { label: 'Make the Origin Tree safe from the fleet’s dig.', objective: { flag: STORY_DONE } },
      { label: 'Ask the keeper at the Origin Tree what the roots heard.', objective: { flag: ROOTS_FOUND } },
      { label: 'Bring the root-singer the keeper’s answer.', objective: { flag: questFlag(ROOTS, 'done') } },
    ],
  ),
  triggers: [
    giverTrigger({
      id: ROOTS,
      title: 'What the roots heard',
      giver: { area: 'rootgather-root-house', npc: 'rootgather-root-singer', speaker: 'Root-singer Wenna' },
      ask: [
        [
          'The Listening Root went quiet when the fleet came to the great tree.',
          'For the first time in my life, I hear nothing.',
        ],
        ['When the Origin Tree is safe, ask its keeper', 'what the roots heard. Then come and tell me.'],
      ],
      reminder: [
        ['The roots are still quiet. When the great tree is safe,', 'ask its keeper what they heard.'],
      ],
      thanks: [
        ['“It answered”? Then the roots will sing again.', 'Take this. Wear it when you need to keep still.'],
      ],
      reward: { item: 'calm-pendant' },
      after: [
        [
          'Put your hand on the Listening Root sometime.',
          'It’s humming. It hasn’t hummed like that in years.',
        ],
      ],
      ready: { flag: ROOTS_FOUND },
    }),
    stepTrigger('origin-tree', 'origin-keeper', ORIGIN_KEEPER, {
      open: `${ROOTS_STARTED} && ${STORY_DONE} && !${ROOTS_FOUND}`,
      step: [
        say(ORIGIN_KEEPER, [
          'Wenna asks what the roots heard? Tell her this:',
          'they heard the oldest one answer, and say no.',
        ]),
        say(ORIGIN_KEEPER, ['Tell her the roots are listening again.', 'She’ll know what that means.']),
        setFlag(ROOTS_FOUND),
      ],
      otherwise: react(
        { lines: [['I keep the ring of roots. The fleet keeps the rest, for now.', 'Walk softly here.']] },
        {
          flag: STORY_DONE,
          lines: [
            [
              'The tree is quiet, and the quiet is a good one now.',
              'The Order keeps it open to all who walk softly.',
            ],
          ],
        },
      ),
    }),
  ] as TownTrigger[],
};

/** The quests this file adds (the region loader reads `*_QUESTS` from `world/scripts.ts`). */
export const TOWNLIFE_QUESTS: readonly SideQuestDef[] = [
  SPRING_QUEST.quest,
  VENT_QUEST.quest,
  AMBER_QUEST.quest,
  NET_QUEST.quest,
  ROOTS_QUEST.quest,
];

/** Their givers and step people. */
export const TOWNLIFE_QUEST_FOLK: readonly TownTrigger[] = [
  ...SPRING_QUEST.triggers,
  ...VENT_QUEST.triggers,
  ...AMBER_QUEST.triggers,
  ...NET_QUEST.triggers,
  ...ROOTS_QUEST.triggers,
];
