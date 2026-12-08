/**
 * Canopy side quests (track TOWNLIFE-canopy): one local problem per town, each started by
 * someone who lives there, each tied to "The Loom" (the migration has stalled; the Kindrels near
 * the Loom change too fast). The kinds are mixed across the region:
 *
 * | Town      | Giver              | Kind          | Where it goes              | Reward              |
 * | --------- | ------------------ | ------------- | -------------------------- | ------------------- |
 * | Mossgate  | Young Pim          | story steps   | Highbough, Sinkward, below | 1 Bright Rekindle   |
 * | Rootfall  | Birder Quill       | find a person | Fernroot Trail             | 3 Rekindle Spark    |
 * | Highbough | Carver Ysolde      | find a person | Lianaway, the pyramid      | 4 Canopy Orb        |
 * | Reefmouth | Sailor Brann       | battle        | Reef Shallows              | 3 Remedy Tonic      |
 * | Sinkward  | Student Aren       | fetch         | Scrubreach                 | 2 Whole Tonic       |
 * | Sunspire  | Vent-keeper Oro    | catch         | Caldera Rim                | 2 Summit Orb        |
 *
 * Rewards are shop goods (they cannot be sold back, so no sale cap is touched) and never a
 * manual. The quests use the script engine's staged quests (`quest` command, `*_QUESTS`), so the
 * goal tracker shows each step as a side goal. Fetch and find-a-person quests use the shared
 * builder (`content/_lib/sideQuest.ts`); the story-steps, battle and catch quests use the
 * builders below, which keep the same flag names (`canopy-quest-<id>-started|found|done`).
 */

import type { RelLevel } from '../../../../src/contracts/bands';
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { pickup, pickupTaken } from '../../../_lib/pickups';
import { questPickupId, type SideQuest, type SideQuestDef, sideQuest } from '../../../_lib/sideQuest';
import { type Box, type Lines, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const REGION: RegionId = 'canopy';
const T = townsfolkFor(REGION);

/** Story flags (`CN` in `../story/spine.ts`). */
const COUNCIL_MET = 'canopy-council-met';
const DIG_MET = 'canopy-dig-met';
const LOOM_STOPPED = 'canopy-loom-stopped';

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

export const questFlags = (id: string) => ({
  started: `${REGION}-quest-${id}-started`,
  found: `${REGION}-quest-${id}-found`,
  done: `${REGION}-quest-${id}-done`,
});

interface Giver {
  area: string;
  npc: string;
  speaker: string;
}

interface Payout {
  thanks: readonly Box[];
  reward: { item: string; qty: number };
  after: readonly Box[];
}

/** What the giver says and does when paying out. */
function payCmds(id: string, g: Giver, p: Payout): EventCmd[] {
  return [
    ...sayAll(g.speaker, p.thanks),
    { cmd: 'give', item: p.reward.item, count: p.reward.qty },
    { cmd: 'setFlag', flag: questFlags(id).done },
    ...sayAll(g.speaker, p.after),
  ];
}

/** What the giver says and does when asking: the quest starts. */
function askCmds(id: string, g: Giver, ask: readonly Box[]): EventCmd[] {
  return [
    { cmd: 'emote', actor: g.npc, emote: '!' },
    ...sayAll(g.speaker, ask),
    { cmd: 'setFlag', flag: questFlags(id).started },
    { cmd: 'quest', quest: `${REGION}-${id}`, start: true },
  ];
}

/** The giver's trigger: thanks once done; `whileOpen` once started; otherwise the ask. */
function giverTrigger(
  id: string,
  g: Giver,
  ask: readonly Box[],
  whileOpen: EventCmd[],
  p: Payout,
): TownTrigger {
  const f = questFlags(id);
  return {
    id: `${g.area}-${g.npc}`,
    on: 'interact',
    areaId: g.area,
    target: g.npc,
    region: REGION,
    role: 'townsfolk',
    script: [ifCmd(f.done, sayAll(g.speaker, p.after), [ifCmd(f.started, whileOpen, askCmds(id, g, ask))])],
  };
}

/** While open: pay once `ready` holds, otherwise remind. */
const payWhen = (id: string, g: Giver, ready: FlagExpr, reminder: EventCmd[], p: Payout): EventCmd[] => [
  ifCmd(ready, payCmds(id, g, p), reminder),
];

function questDef(id: string, title: string, stages: SideQuestDef['stages'], giver: Giver): SideQuestDef {
  return { id: `${REGION}-${id}`, region: REGION, side: true, title, stages, giver };
}

// ---- Story steps: follow the main story and come back -------------------------------------

/** Young Pim wants to know why the birds went quiet: the quest follows the region's story. */
export const BIRDS_QUIET_QUEST = (() => {
  const id = 'birds-quiet';
  const f = questFlags(id);
  const g: Giver = { area: 'mossgate', npc: 'mossgate-kid', speaker: 'Young Pim' };
  const reminder = [
    ifCmd(
      DIG_MET,
      sayAll(g.speaker, [['You went to Sinkward? Is it the big hole?', 'Gran says never look down it.']]),
      [
        ifCmd(
          COUNCIL_MET,
          sayAll(g.speaker, [['What did the council say? Gran says they talk a lot.']]),
          sayAll(g.speaker, [['Did you ask the council yet? They live up at Highbough.']]),
        ),
      ],
    ),
  ];
  const payout: Payout = {
    thanks: [['You did it? I saw them go over this morning!'], ['Here. Gran says this is for brave people.']],
    reward: { item: 'bright-rekindle', qty: 1 },
    after: [['I counted a thousand birds. Then I lost count.']],
  };
  const trigger = giverTrigger(
    id,
    g,
    [
      ['The birds went quiet. Gran says the big migration is late.'],
      ['Can you find out why? The council at Highbough would know.', 'Please?'],
    ],
    payWhen(id, g, LOOM_STOPPED, reminder, payout),
    payout,
  );
  const quest = questDef(
    id,
    'Where did the birds go?',
    [
      {
        label: 'Ask the Canopy Council at Highbough why the birds went quiet.',
        objective: { flag: COUNCIL_MET },
      },
      { label: 'Follow the trouble to the dig at Sinkward.', objective: { flag: DIG_MET } },
      { label: 'Stop whatever keeps the migration away.', objective: { flag: LOOM_STOPPED } },
      { label: 'Tell Young Pim in Mossgate that the birds are back.', objective: { flag: f.done } },
    ],
    g,
  );
  return { quest, triggers: [trigger], flags: f };
})();

// ---- A scripted wild battle on a route: calm it (battle) or catch it (catch) ---------------

interface WildSpec {
  id: string;
  title: string;
  giver: Giver;
  ask: readonly Box[];
  reminder: readonly Box[];
  /** The person on the route who points the Kindrel out. */
  scout: { area: string; npc: string; speaker: string; otherwise: Lines };
  /** What the scout says before the battle. */
  spotted: readonly Box[];
  form: string;
  relLevel: RelLevel;
  /** `calm`: winning (or catching) settles it. `catch`: only a catch counts. */
  goal: 'calm' | 'catch';
  onSuccess: readonly Box[];
  /** Said when the battle ends without success (fainted in a catch quest, or fled). */
  retry: readonly Box[];
  lost: readonly Box[];
  label: string;
  returnLabel: string;
  payout: Payout;
}

function wildQuest(w: WildSpec): SideQuest {
  const f = questFlags(w.id);
  const s = w.scout;
  const success = [...sayAll(s.speaker, w.onSuccess), { cmd: 'setFlag', flag: f.found }];
  const retry = sayAll(s.speaker, w.retry);
  const battle: EventCmd = {
    cmd: 'wildBattle',
    form: w.form,
    relLevel: [...w.relLevel],
    win: w.goal === 'calm' ? success : retry,
    caught: success,
    fled: retry,
    lose: sayAll(s.speaker, w.lost),
  };
  const otherwise = T.folk(s.area, s.npc, s.speaker, s.otherwise).script as EventCmd[];
  const scout: TownTrigger = {
    id: `${s.area}-${s.npc}`,
    on: 'interact',
    areaId: s.area,
    target: s.npc,
    region: REGION,
    role: 'townsfolk',
    script: [ifCmd(`${f.started} && !${f.found}`, [...sayAll(s.speaker, w.spotted), battle], otherwise)],
  };
  const reminder = sayAll(w.giver.speaker, w.reminder);
  const giver = giverTrigger(
    w.id,
    w.giver,
    w.ask,
    payWhen(w.id, w.giver, f.found, reminder, w.payout),
    w.payout,
  );
  return {
    quest: questDef(
      w.id,
      w.title,
      [
        { label: w.label, objective: { flag: f.found } },
        { label: w.returnLabel, objective: { flag: f.done } },
      ],
      w.giver,
    ),
    triggers: [giver, scout],
    flags: f,
  };
}

/** Reefmouth: a changed Kindrel overturned a pilot's skiff on the reef (battle). */
export const CAPSIZER_QUEST = wildQuest({
  id: 'capsizer',
  title: 'The capsizer',
  giver: { area: 'reefmouth', npc: 'reefmouth-sailor', speaker: 'Sailor Brann' },
  ask: [
    ['Pilot Mae went out on the reef at dawn.', 'Her skiff came back without her, upside down.'],
    ['She swam to the beach past town. Something out there changed.', 'Would you see to it?'],
  ],
  reminder: [['Mae is on the beach on Reef Shallows, east of town.', 'By her skiff, I’d bet.']],
  scout: {
    area: 'reef-shallows',
    npc: 'reef-pilot',
    speaker: 'Pilot Mae',
    otherwise: react(
      { lines: [['I pilot skiffs through the reef. I don’t usually swim back.']] },
      { flag: questFlags('capsizer').done, lines: [['The reef’s calm. I’ll take her out again tomorrow.']] },
      { flag: LOOM_STOPPED, emote: '♪', lines: [['The water sounds right again. Hear it?']] },
    ),
  },
  spotted: [
    ['Brann sent you? A Langlet hit my hull. A big one, far too big.', 'It looked frightened, not angry.'],
    ['There! It’s back in the shallows. Calm it down, please.'],
  ],
  form: 'langlet',
  relLevel: [330, 360],
  goal: 'calm',
  onSuccess: [
    ['It’s gone quiet. Whatever scared it, it’s over now.'],
    ['Tell Brann I’m fine. Wet, but fine.'],
  ],
  retry: [['It’s still out there, circling. Try again when you’re ready.']],
  lost: [['Rest up in town first. It isn’t going anywhere.']],
  label: 'Calm the changed Kindrel near Pilot Mae on Reef Shallows.',
  returnLabel: 'Tell Sailor Brann in Reefmouth that the reef is calm.',
  payout: {
    thanks: [
      ['Mae’s safe and the reef’s quiet? Then I owe you.'],
      ['Tonics, for whatever that hum does next.'],
    ],
    reward: { item: 'remedy-tonic', qty: 3 },
    after: [['Mae’s back on the water. Upright, this time.']],
  },
});

/** Sunspire: the vent-keeper wants an Oasthatch to tend the vents again (catch). */
export const VENT_KEEPER_QUEST = wildQuest({
  id: 'vent-keeper',
  title: 'Fire for the vents',
  giver: { area: 'sunspire', npc: 'sunspire-ventkeeper', speaker: 'Vent-keeper Oro' },
  ask: [
    ['The vents cool off at night. The old keepers had Kindrels to tend them.'],
    ['An Oasthatch would do. They nest in the ash on Caldera Rim.', 'Catch one with my apprentice?'],
  ],
  reminder: [['Suna is out on Caldera Rim, near the hall.', 'She knows where the nests are.']],
  scout: {
    area: 'caldera-rim',
    npc: 'caldera-apprentice',
    speaker: 'Apprentice Suna',
    otherwise: react(
      { lines: [['I study the vents. Oro says I ask too many questions.']] },
      {
        flag: questFlags('vent-keeper').done,
        lines: [['Oro sent word. The plaza stays warm all night now.']],
      },
    ),
  },
  spotted: [
    ['Oro sent you? I found a nest. One’s awake, right there!'],
    ['Wear it down gently, then throw your orb.'],
  ],
  form: 'oasthatch',
  relLevel: [560, 600],
  goal: 'catch',
  onSuccess: [['Caught! Oro will be so pleased.', 'Show it the vents. It will feel right at home.']],
  retry: [['It got away from us. There are more in the nest.', 'Talk to me when you’re ready.']],
  lost: [['The ash is hard on a team. Rest at Sunspire and come back.']],
  label: 'Catch an Oasthatch with Apprentice Suna on Caldera Rim.',
  returnLabel: 'Tell Vent-keeper Oro in Sunspire about your Oasthatch.',
  payout: {
    thanks: [
      ['An Oasthatch! The old keepers would be proud of you.'],
      ['Here. The best orbs I have. You’ve earned them.'],
    ],
    reward: { item: 'summit-orb', qty: 2 },
    after: [['Feel the stones? Warm, all night. Like the old days.']],
  },
});

// ---- Find a person and fetch: the shared builder -------------------------------------------

/** Highbough: the carver's son went to copy the pyramid's carvings and lost track of time. */
export const SKETCHER_QUEST = sideQuest(REGION, {
  id: 'sketcher',
  title: 'The sketcher at the steps',
  giver: { area: 'highbough-carvers-house', npc: 'carver-ysolde', speaker: 'Carver Ysolde' },
  ask: [
    ['My son Pell went to copy the carvings at the pyramid on Lianaway.'],
    ['That was three days ago. He forgets to eat when he draws.', 'Would you find him?'],
  ],
  reminder: [['Pell is at the pyramid on Lianaway, west of here. Please look.']],
  find: {
    kind: 'talk',
    area: 'lianaway',
    npc: 'lianaway-sketcher',
    speaker: 'Sketcher Pell',
    lines: [
      ['Mum sent you? Three days? It felt like one.'],
      [
        'Look at this carving, though. A great frame, strung with threads.',
        'Figures kneel under it, all changing shape.',
      ],
      ['Tell her I’m fine. I’ll bring the rubbing home.'],
    ],
    otherwise: react(
      { lines: [['Every step of the pyramid has a carving. I’m copying all of them.']] },
      {
        flag: 'canopy-quest-sketcher-done',
        lines: [['Mum has the rubbing. She says the frame looks like a loom.']],
      },
    ),
    label: 'Find the carver’s son Pell at the pyramid on Lianaway.',
  },
  returnLabel: 'Tell Carver Ysolde in Highbough that Pell is safe.',
  thanks: [
    ['He’s fine? And still drawing. Of course he is.'],
    ['Thank you. Take these; the canopy is no place to run short.'],
  ],
  reward: { item: 'canopy-orb', qty: 4 },
  after: [['Pell says the carvings show a loom. I hope it’s only a story.']],
});

/**
 * A fetch quest whose giver checks the bag rather than a flag: the find is an item on a route,
 * there once the quest has started; handing it over (`take`) pays the reward, and without it the
 * giver reminds. Only the quest's own stage reads the pickup's flag, so every script branch
 * reads Canopy flags only.
 */
function fetchQuest(q: {
  id: string;
  title: string;
  giver: Giver;
  ask: readonly Box[];
  reminder: readonly Box[];
  find: { area: string; x: number; y: number; item: string; label: string };
  returnLabel: string;
  payout: Payout;
}) {
  const f = questFlags(q.id);
  const pick = pickup(q.find.x, q.find.y, q.find.item, { id: questPickupId(q.id), when: f.started });
  const hand: EventCmd = {
    cmd: 'take',
    item: q.find.item,
    count: 1,
    else: sayAll(q.giver.speaker, q.reminder),
  };
  return {
    quest: questDef(
      q.id,
      q.title,
      [
        { label: q.find.label, objective: { flag: pickupTaken(q.find.area, pick.id) } },
        { label: q.returnLabel, objective: { flag: f.done } },
      ],
      q.giver,
    ),
    triggers: [giverTrigger(q.id, q.giver, q.ask, [hand, ...payCmds(q.id, q.giver, q.payout)], q.payout)],
    pickup: pick,
    flags: f,
  };
}

/** Sinkward: a student dropped a fossil slab off the dig cart in the scrub (fetch). */
export const FOSSIL_QUEST = fetchQuest({
  id: 'finds-log',
  title: 'A gap in the finds log',
  giver: { area: 'sinkward', npc: 'sinkward-student', speaker: 'Student Aren' },
  ask: [
    [
      'I lost a fossil slab off the supply cart, out in Scrubreach.',
      'It has wing prints on it. It’s in the finds log.',
    ],
    ['It fell by the south-west rocks, I think. Could you look?'],
  ],
  reminder: [['The slab fell by the south-west rocks in Scrubreach.', 'Grey stone, wing prints. Please?']],
  find: {
    area: 'scrubreach',
    x: 3,
    y: 25,
    item: 'glider-imprint',
    label: 'Find the fossil slab Student Aren dropped in Scrubreach.',
  },
  returnLabel: 'Bring the Glider Imprint to Student Aren in Sinkward.',
  payout: {
    thanks: [
      ['That’s it! Not a crack on it.'],
      ['Here, take these. Dr Achterberg won’t even know it was gone.'],
    ],
    reward: { item: 'whole-tonic', qty: 2 },
    after: [['The finds log is complete again. Mostly.']],
  },
});

/** The fossil slab in Scrubreach (there once the student asks). */
export const FOSSIL_QUEST_PICKUP = FOSSIL_QUEST.pickup;
