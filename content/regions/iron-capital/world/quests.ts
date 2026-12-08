/**
 * Iron Capital side quests (track TOWNLIFE-iron-capital). Every town has a local trouble that a
 * town NPC turns into a quest, and most quests send the player down a road, so the routes carry
 * the other half of the story. All of it grows out of the region's story: the draw (the
 * conscription lottery), the depots, the Ministry's inspectors, the Assembly and the Iron Fleet.
 *
 * | Town         | Quest                      | Kind                     | Where it leads           |
 * | ------------ | -------------------------- | ------------------------ | ------------------------ |
 * | Cinder Gate  | Is the road open?          | scout the road (talk)    | Smelter Road             |
 * | Foundry Ward | Word from Bolt (scripts.ts)| ask after a Kindrel      | Depot Row                |
 * | Canal Ward   | Lock Nine                  | battle                   | the quay at Lock Nine    |
 * | Old Quarter  | The Assembly petition      | story steps (three names)| Canal Ward, Grainhold, Timberfall |
 * | Grainhold    | The runaway plough-puller  | catch or calm a Kindrel  | Harvest Lane             |
 * | Quarrytown   | Kolja’s long shift         | find a person (light)    | the Deep Mines           |
 * | Portwatch    | The boy on the sandbar     | find a person (water)    | Tideway Cut              |
 * | Timberfall   | Nets in the ferns          | battle                   | Sawmill Trail            |
 *
 * Simple errands use `sideQuest` (`content/_lib/sideQuest.ts`). Battles, the catch and the
 * petition are built here on the same quest shape (flag stages), so the goal tracker shows
 * them the same way. Rewards are consumables and plain held items, never a crest manual.
 * Flags are the region's own (`iron-capital-quest-…`), as the town tests require.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import { type SideQuestDef, sideQuest } from '../../../_lib/sideQuest';
import { type Box, type Lines, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import { IRON_CAPITAL_QUEST_TRAINERS } from '../trainers/story';

const REGION: RegionId = 'iron-capital';
const T = townsfolkFor(REGION);
const STORY_DONE = 'iron-capital-story-done';

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const setFlag = (flag: string): EventCmd => ({ cmd: 'setFlag', flag });
const ifCmd = (when: string, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});
/** A person's ordinary lines, as `T.folk` would say them. */
const linesOf = (area: string, npc: string, speaker: string, lines: Lines): EventCmd[] =>
  T.folk(area, npc, speaker, lines).script as EventCmd[];

/** The flags of a quest built here. */
const flagsOf = (id: string) => ({
  started: `${REGION}-quest-${id}-started`,
  found: `${REGION}-quest-${id}-found`,
  done: `${REGION}-quest-${id}-done`,
});

interface GiverSpec {
  id: string;
  title: string;
  giver: { area: string; npc: string; speaker: string };
  ask: readonly Box[];
  reminder: readonly Box[];
  /** The goal tracker's line for the errand, and the flag expression that finishes it. */
  errand: { label: string; when: string };
  returnLabel: string;
  thanks: readonly EventCmd[];
  reward: { item: string; qty?: number };
  after: readonly Box[];
}

/** A quest whose errand is finished by flags set elsewhere (a battle, a catch, names on a list). */
function giverQuest(q: GiverSpec): { quest: SideQuestDef; trigger: TownTrigger } {
  const f = flagsOf(q.id);
  const questId = `${REGION}-${q.id}`;
  const g = q.giver;
  const script: EventCmd[] = [
    ifCmd(f.done, sayAll(g.speaker, q.after), [
      ifCmd(
        q.errand.when,
        [
          ...q.thanks,
          { cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 },
          setFlag(f.done),
          ...sayAll(g.speaker, q.after),
        ],
        [
          ifCmd(f.started, sayAll(g.speaker, q.reminder), [
            { cmd: 'emote', actor: g.npc, emote: '!' },
            ...sayAll(g.speaker, q.ask),
            setFlag(f.started),
            { cmd: 'quest', quest: questId, start: true },
          ]),
        ],
      ),
    ]),
  ];
  return {
    quest: {
      id: questId,
      region: REGION,
      side: true,
      title: q.title,
      giver: { area: g.area, npc: g.npc, speaker: g.speaker },
      stages: [
        { label: q.errand.label, objective: { flag: q.errand.when } },
        { label: q.returnLabel, objective: { flag: f.done } },
      ],
    },
    trigger: {
      id: `${g.area}-${g.npc}`,
      on: 'interact',
      areaId: g.area,
      target: g.npc,
      region: REGION,
      role: 'townsfolk',
      script,
    },
  };
}

/**
 * Wraps a person's own trigger with an errand: while `when` holds, they say `lines` and set
 * `flag`; otherwise they say what they always say. Used for the petition's three names.
 */
export function withErrand(
  t: TownTrigger,
  errand: { when: string; speaker: string; lines: readonly Box[]; flag: string },
): TownTrigger {
  return {
    ...t,
    script: [
      ifCmd(errand.when, [...sayAll(errand.speaker, errand.lines), setFlag(errand.flag)], [...t.script]),
    ],
  };
}

// ---- Cinder Gate: Is the road open? (scout the road ahead with the vent tender) ------------------------------

export const LETTER_QUEST = sideQuest(REGION, {
  id: 'road-open',
  title: 'Is the road open?',
  giver: { area: 'cinder-gate', npc: 'cinder-carter', speaker: 'Carter Hedvika' },
  ask: [
    ['I cart salves up Smelter Road to the vent crews.', 'Word is a vent blew yesterday.'],
    ['If the road’s shut I lose a day. If it’s open and I don’t go,', 'the crews go without.'],
    ['Ask the vent tender up there, Matyas. North of Foundry Ward.', 'He knows every vent by its cough.'],
  ],
  reminder: [['Is Smelter Road open?', 'Matyas tends the vents, north of Foundry Ward.']],
  find: {
    kind: 'talk',
    area: 'smelter-road',
    npc: 'smelter-ventman',
    speaker: 'Vent tender Matyas',
    lines: [
      ['Hedvika sent you? The west vents blew, yes. I sealed them by dawn.'],
      ['Road’s open. Tell her to bring double. The Ministry convoy took our stock.'],
    ],
    otherwise: react(
      {
        lines: [
          ['I keep the vents clear so the road stays open. Hot work.'],
          ['Draw notices went up on every post this week.', 'The courier carts don’t even slow down.'],
        ],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['No more draw notices on the posts!', 'Just steam, the way a road should be.']],
      },
    ),
    label: 'Ask Matyas, the vent tender on Smelter Road, if the road is open.',
  },
  returnLabel: 'Tell Carter Hedvika in Cinder Gate the road is open.',
  thanks: [
    ['Open, and double salves. I’ll load the cart tonight.'],
    ['Take a couple of orbs off the top. You saved me a wasted day.'],
  ],
  reward: { item: 'keen-orb', qty: 2 },
  after: [['The vent crews ate well this week.', 'They sent back a song. Badly sung.']],
});

// ---- Canal Ward: Lock Nine (battle the Ministry inspector) ------------------------------------

const LOCK = flagsOf('lock-nine');
const LOCK_GIVER = giverQuest({
  id: 'lock-nine',
  title: 'Lock Nine',
  giver: { area: 'canal-ward', npc: 'canal-lockkeeper', speaker: 'Lockkeeper Vesna' },
  ask: [
    ['Lock Nine. Water up, water down. Only nobody’s using it.'],
    ['A Ministry inspector stands on my quay.', 'He checks the draw tag of every Kindrel that passes.'],
    [
      'Folk turn their boats round rather than be checked.',
      'He says he only steps aside for a trainer who beats him.',
    ],
  ],
  reminder: [['The inspector’s still on the quay by the lock.', 'Show him what a trainer is for.']],
  errand: { label: 'Battle the Ministry inspector on the quay at Lock Nine.', when: LOCK.found },
  returnLabel: 'Tell Lockkeeper Vesna the quay is clear.',
  thanks: [
    say('Lockkeeper Vesna', ['He’s gone to check tags at the depots instead. Good riddance.']),
    say('Lockkeeper Vesna', ['Three boats through already! Take this. A boatman left it for you.']),
  ],
  reward: { item: 'sight-lens' },
  after: [
    ['Lock Nine. Water up, water down. Boats again, thank you.'],
    ['Talk is a train leaves the depots every draw night.', 'Nobody says where it goes.'],
  ],
});
const INSPECTOR = IRON_CAPITAL_QUEST_TRAINERS.inspector;
const INSPECTOR_TRIGGER: TownTrigger = {
  id: 'canal-ward-canal-inspector',
  on: 'interact',
  areaId: 'canal-ward',
  target: 'canal-inspector',
  region: REGION,
  role: 'townsfolk',
  script: [
    ifCmd(
      `${LOCK.started} && !${LOCK.found}`,
      [
        say('Inspector Rauch', ['Tag check. Every Kindrel through Lock Nine is checked.']),
        say('Inspector Rauch', ['You object? Then object properly. Ministry rules.']),
        {
          cmd: 'battle',
          trainer: INSPECTOR.id,
          win: [
            say('Inspector Rauch', ['Rules are rules. A beaten inspector steps aside.']),
            say('Inspector Rauch', ['The depots need checking anyway. Good day.']),
            setFlag(LOCK.found),
          ],
        },
      ],
      [
        ifCmd(
          LOCK.found,
          [say('Inspector Rauch', ['I’m off to the depots. Mind your tags.'])],
          linesOf('canal-ward', 'canal-inspector', 'Inspector Rauch', [
            ['Draw tags, please. Every Kindrel in the Ward is checked.'],
          ]),
        ),
      ],
    ),
  ],
};

// ---- Old Quarter: The Assembly petition (three names) ----------------------------------------

const PETITION = flagsOf('petition');
const SIGNED = {
  dockmaster: `${REGION}-quest-petition-dockmaster`,
  miller: `${REGION}-quest-petition-miller`,
  sawyer: `${REGION}-quest-petition-sawyer`,
};
const PETITION_GIVER = giverQuest({
  id: 'petition',
  title: 'The Assembly petition',
  giver: { area: 'old-quarter', npc: 'quarter-petitioner', speaker: 'Petitioner Lida' },
  ask: [
    ['The Assembly must hear any petition with names from three districts.', 'That’s the old rule.'],
    ['Nobody has used it in years. Everybody’s afraid to sign first.'],
    [
      'Ask the dockmaster in Canal Ward, the miller in Grainhold',
      'and the sawyer in Timberfall. They’ll sign for you.',
    ],
  ],
  reminder: [
    ['Three names: the dockmaster, the miller and the sawyer.', 'Canal Ward, Grainhold, Timberfall.'],
  ],
  errand: {
    label: 'Get the petition signed in Canal Ward, Grainhold and Timberfall.',
    when: `${SIGNED.dockmaster} && ${SIGNED.miller} && ${SIGNED.sawyer}`,
  },
  returnLabel: 'Bring the petition back to Lida in the Old Quarter.',
  thanks: [
    say('Petitioner Lida', ['Three districts. Three names. They have to read it now.']),
    say('Petitioner Lida', ['My grandmother wore this to the last Assembly. Wear it to the next.']),
  ],
  reward: { item: 'calm-pendant' },
  after: [['The petition’s with the Speaker’s clerk.', 'Under the clock tower, where the Assembly sits.']],
});
const SIGN_OPEN = (flag: string) => `${PETITION.started} && !${flag}`;
/** The petition's three names: each person's own trigger, with the errand while it is open. */
export const PETITION_SIGNERS = {
  dockmaster: {
    when: SIGN_OPEN(SIGNED.dockmaster),
    speaker: 'Dockmaster',
    flag: SIGNED.dockmaster,
    lines: [
      ['A petition? I count every crate those night barges carry.'],
      ['Give it here. I’ll sign big, so it’s counted too.'],
    ],
  },
  miller: {
    when: SIGN_OPEN(SIGNED.miller),
    speaker: 'Miller',
    flag: SIGNED.miller,
    lines: [
      ['They took the plough-puller from the farm next door.', 'Of course I’ll sign.'],
      ['There. Flour on it, but that’s honest.'],
    ],
  },
  sawyer: {
    when: SIGN_OPEN(SIGNED.sawyer),
    speaker: 'Sawyer',
    flag: SIGNED.sawyer,
    lines: [
      ['My partner sleeps in the mill loft every draw week.', 'I’m tired of it.'],
      ['Pen. Here. Done. Loudest name on the page.'],
    ],
  },
} as const;

// ---- Grainhold: The runaway plough-puller (catch or calm it on Harvest Lane) -----------------

const RUNAWAY = flagsOf('runaway');
const RUNAWAY_CAUGHT = `${REGION}-quest-runaway-caught`;
const RUNAWAY_GIVER = giverQuest({
  id: 'runaway',
  title: 'The runaway plough-puller',
  giver: { area: 'grainhold', npc: 'grainhold-ploughwife', speaker: 'Farmer Jana' },
  ask: [
    ['The draw took our old plough-puller in spring.', 'I bought a young Fieldbore to replace him.'],
    [
      'It heard the courier’s horn this morning and bolted.',
      'Straight into the crop fields on Harvest Lane.',
    ],
    ['My farmhand Vit is out there. Help him bring it in?', 'Tire it out, or catch it. Just don’t lose it.'],
  ],
  reminder: [['Vit’s on Harvest Lane, by the crop fields.', 'The Fieldbore won’t be far from him.']],
  errand: { label: 'Help Farmhand Vit with the runaway Fieldbore on Harvest Lane.', when: RUNAWAY.found },
  returnLabel: 'Tell Farmer Jana about her Fieldbore.',
  thanks: [
    ifCmd(
      RUNAWAY_CAUGHT,
      [say('Farmer Jana', ['You caught it? Then it chose you. It never pulled straight for me anyway.'])],
      [
        say('Farmer Jana', [
          'Vit walked it home, muddy and proud of itself.',
          'It ploughed half the lane on the way.',
        ]),
      ],
    ),
    say('Farmer Jana', ['Take this tonic. Long fields, long days.']),
  ],
  reward: { item: 'whole-tonic' },
  after: [['No courier horns on the farm road now.', 'Vit hums instead. It’s worse, honestly.']],
});
const FARMHAND = 'Farmhand Vit';
const FARMHAND_TRIGGER: TownTrigger = {
  id: 'harvest-lane-harvest-farmhand',
  on: 'interact',
  areaId: 'harvest-lane',
  target: 'harvest-farmhand',
  region: REGION,
  role: 'townsfolk',
  script: [
    ifCmd(
      `${RUNAWAY.started} && !${RUNAWAY.found}`,
      [
        say(FARMHAND, ['Jana sent you? There it is, digging up the turnips!']),
        say(FARMHAND, ['Go easy. It’s scared, not mean.']),
        {
          cmd: 'wildBattle',
          form: 'fieldbore',
          relLevel: [100, 150],
          win: [
            say(FARMHAND, ['It’s tired out. I can walk it home now. Thank you!']),
            setFlag(RUNAWAY.found),
          ],
          caught: [
            say(FARMHAND, ['You caught it! Well, it looks happy with you.', 'Go and tell Jana.']),
            setFlag(RUNAWAY_CAUGHT),
            setFlag(RUNAWAY.found),
          ],
          fled: [say(FARMHAND, ['It bolted again! It always comes back to the turnips.', 'Try once more.'])],
        },
      ],
      linesOf(
        'harvest-lane',
        'harvest-farmhand',
        FARMHAND,
        react(
          {
            lines: [
              ['Grainhold’s fields start just east. Mind the crop rows.'],
              ['Courier carts race down this lane on draw week.', 'Scares every Kindrel in the fields.'],
            ],
          },
          { flag: RUNAWAY.found, lines: [['That Fieldbore ploughed a straight line home for once.']] },
        ),
      ),
    ),
  ],
};

// ---- Quarrytown: Kolja’s long shift (find a miner in the dark galleries) ---------------------

export const KOLJA_QUEST = sideQuest(REGION, {
  id: 'kolja',
  title: 'Kolja’s long shift',
  giver: { area: 'quarrytown', npc: 'quarry-foreman', speaker: 'Foreman Radek' },
  ask: [
    ['Take the survey pick on the rack. Down in the deep mines, it finds the soft spots.'],
    ['One more thing. Kolja went down two days ago and hasn’t come up.'],
    [
      'His Kindrel’s name came up in the draw. I think he’s hiding it.',
      'Past the dark galleries. Bring a light.',
    ],
  ],
  reminder: [
    ['Kolja’s in the deep mines, past the dark galleries.', 'You’ll want the Glow Lantern from Portwatch.'],
  ],
  find: {
    kind: 'talk',
    area: 'deep-mines',
    npc: 'mines-lost-miner',
    speaker: 'Miner Kolja',
    lines: [
      ['Radek sent you? Tell him I’m fine. Tell him nothing else.'],
      ['Grit won’t ride a depot train while I can still swing a pick.', 'We’ll come up after draw night.'],
    ],
    otherwise: react(
      { lines: [['Dark down here, isn’t it? Grit likes the dark.', 'Nobody reads draw lists in the dark.']] },
      { flag: STORY_DONE, emote: '♪', lines: [['No more draw lists! We’re going up for a proper meal.']] },
    ),
    label: 'Find Kolja in the Deep Mines, past the dark galleries.',
  },
  returnLabel: 'Tell Foreman Radek in Quarrytown that Kolja is safe.',
  thanks: [
    ['Safe, and stubborn. That’s Kolja.', 'I’ll keep his name off the shift board till it’s over.'],
    ['Orbs from the crew. We pass the hat for things like this.'],
  ],
  reward: { item: 'keen-orb', qty: 3 },
  after: [['The Ministry still buys our stone.', 'It doesn’t get our people. Not this year.']],
});

// ---- Portwatch: The boy on the sandbar (find a person on Tideway Cut) -----------------------

export const SANDBAR_QUEST = sideQuest(REGION, {
  id: 'sandbar',
  title: 'The boy on the sandbar',
  giver: { area: 'portwatch', npc: 'portwatch-netmender', speaker: 'Netmender Ola' },
  ask: [
    ['My boy Piet rowed out to the sandbars on Tideway Cut.', 'He watches the Iron Fleet load at night.'],
    ['The tide turns soon. He never minds the tide.', 'Could you fetch him home?'],
  ],
  reminder: [['Piet’s on a sandbar on Tideway Cut.', 'You’ll need a boat. The tide won’t wait.']],
  find: {
    kind: 'talk',
    area: 'tideway-cut',
    npc: 'tideway-watcher',
    speaker: 'Piet',
    lines: [
      ['Shh! Mum sent you? Fine. But look first.'],
      ['Last night they carried crates up the gangway.', 'The crates were breathing. I counted forty.'],
      ['Tell Mum I’ll row back on the tide. And tell somebody about the crates.'],
    ],
    otherwise: react(
      { lines: [['The fleet’s grey hulls sit low in the water.', 'Low means full. Full of what?']] },
      { flag: STORY_DONE, emote: '♪', lines: [['The fleet’s gone! I can watch real boats now.']] },
    ),
    label: 'Find Piet on a sandbar on Tideway Cut.',
  },
  returnLabel: 'Tell Netmender Ola in Portwatch that Piet is safe.',
  thanks: [
    ['Forty crates. Breathing. The harbour pilot said as much.'],
    ['Thank you for fetching him. Take these. Salves keep longer than fish.'],
  ],
  reward: { item: 'deep-salve', qty: 2 },
  after: [['Piet’s home and full of stories.', 'Half of them true, which is a lot for him.']],
});

// ---- Timberfall: Nets in the ferns (battle the requisition crew on Sawmill Trail) -----------

const NETS = flagsOf('nets');
const NETS_GIVER = giverQuest({
  id: 'nets',
  title: 'Nets in the ferns',
  giver: { area: 'timberfall', npc: 'timberfall-forester', speaker: 'Forester Hanka' },
  ask: [
    ['The logging roads run west to Sawmill Trail. Fern thickets either side.'],
    [
      'A Ministry crew is netting wild Kindrels in those ferns.',
      'Draw quotas, they say. The draw’s short this year.',
    ],
    ['Their officer camps by the trail. Make him pack up his nets.'],
  ],
  reminder: [['The requisition officer camps on Sawmill Trail.', 'Beat him and he has to pull his nets.']],
  errand: { label: 'Stop the requisition officer’s nets on Sawmill Trail.', when: NETS.found },
  returnLabel: 'Tell Forester Hanka the ferns are clear.',
  thanks: [
    say('Forester Hanka', ['Nets cut, crew gone. The ferns are quiet again.']),
    say('Forester Hanka', ['Here. Bark cloth from the mill. It turns a blow.']),
  ],
  reward: { item: 'bark-vest' },
  after: [['Wild Kindrels nest in the ferns.', 'Walk loud and they’ll mostly let you be.']],
});
const OFFICER = IRON_CAPITAL_QUEST_TRAINERS.requisitioner;
const REQUISITIONER_TRIGGER: TownTrigger = {
  id: 'sawmill-trail-sawmill-requisitioner',
  on: 'interact',
  areaId: 'sawmill-trail',
  target: 'sawmill-requisitioner',
  region: REGION,
  role: 'townsfolk',
  script: [
    ifCmd(
      `${NETS.started} && !${NETS.found}`,
      [
        say('Officer Pech', ['These nets fill the draw quota. Ministry business.']),
        {
          cmd: 'battle',
          trainer: OFFICER.id,
          win: [say('Officer Pech', ['Fine. Fine! Nets down, crew. We’re going back.']), setFlag(NETS.found)],
        },
      ],
      linesOf(
        'sawmill-trail',
        'sawmill-requisitioner',
        'Officer Pech',
        react(
          {
            lines: [
              ['Requisition crew. Stay out of the nets.'],
              ['The draw is short this year. The ferns are not.'],
            ],
          },
          { flag: NETS.found, lines: [['Packing up. Orders came. Your orders, apparently.']] },
        ),
      ),
    ),
  ],
};

/** Every quest this module adds (the region loader reads `*_QUESTS` through `scripts.ts`). */
export const IRON_CAPITAL_TOWN_QUESTS: readonly SideQuestDef[] = [
  LETTER_QUEST.quest,
  LOCK_GIVER.quest,
  PETITION_GIVER.quest,
  RUNAWAY_GIVER.quest,
  KOLJA_QUEST.quest,
  SANDBAR_QUEST.quest,
  NETS_GIVER.quest,
];

/** The givers and the people on the roads (the petition's signers are wrapped in `scripts.ts`). */
export const IRON_CAPITAL_QUEST_FOLK: readonly TownTrigger[] = [
  ...LETTER_QUEST.triggers,
  LOCK_GIVER.trigger,
  INSPECTOR_TRIGGER,
  PETITION_GIVER.trigger,
  RUNAWAY_GIVER.trigger,
  FARMHAND_TRIGGER,
  ...KOLJA_QUEST.triggers,
  ...SANDBAR_QUEST.triggers,
  NETS_GIVER.trigger,
  REQUISITIONER_TRIGGER,
];
