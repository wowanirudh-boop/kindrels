/**
 * Starwell's town quests (track TOWNLIFE-starwell; owner direction 2026-12-09, goal D). Every
 * town has a local trouble that leads to a quest, started by someone who lives there:
 *
 * | town        | quest                   | kind                  | reward             |
 * | ----------- | ----------------------- | --------------------- | ------------------ |
 * | Wayspring   | Salt in the spring      | fetch                 | 3 Mending Salves   |
 * | Oasis Rest  | The well reading        | talk (NPC-REGION's)   | 5 Dune Orbs        |
 * | Canyonmouth | The stone-shover        | battle (a wild boss)  | 2 Stamina Draughts |
 * | Grassreach  | The stray in the meadow | catch a Kindrel       | 3 Keen Orbs        |
 * | Fogwharf    | Lost in the fog         | find a person         | 2 Deep Salves      |
 * | Starwell    | The blast count         | story steps (3)       | 1 Calm Pendant     |
 *
 * Each grows out of the region's story ("Stone Rush": the crater blasts crack the wells and the
 * red wall, scare the herds and fill the sky with airships for "S.") and reads only `starwell-`
 * flags. Rewards are consumables or one held item: no manuals, no finds to sell.
 *
 * Fetch quests use the shared builder (`content/_lib/sideQuest.ts`). The others need more than
 * one talk or a battle at the find, so they use `errand` below: the same flag names, the same
 * quest shape (`*_QUESTS`), the same goal-tracker lines.
 */

import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import { type SideQuestDef, sideQuest } from '../../../_lib/sideQuest';
import { type Box, emote, type Lines, type TownTrigger, townsfolkFor, walk } from '../../../_lib/townsfolk';

const R = 'starwell';
const T = townsfolkFor(R);

const say = (speaker: string | undefined, box: Box): EventCmd =>
  speaker === undefined ? { cmd: 'say', lines: [...box] } : { cmd: 'say', speaker, lines: [...box] };
const sayAll = (speaker: string, boxes: readonly Box[]): EventCmd[] => boxes.map((b) => say(speaker, b));
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});
const setFlag = (flag: string): EventCmd => ({ cmd: 'setFlag', flag });

/** A quest's flags: `starwell-quest-<id>-started`, `-<n>` per stop, `-done`. */
export const questFlags = (id: string) => ({
  started: `${R}-quest-${id}-started`,
  stop: (n: number) => `${R}-quest-${id}-${n}`,
  done: `${R}-quest-${id}-done`,
});

/** One stop on an errand: a person on a route who plays their part once the step is open. */
interface Stop {
  area: string;
  npc: string;
  speaker: string;
  /** The goal tracker's line while this stop is next. */
  label: string;
  /**
   * What happens at the stop. `done` is the command that completes it (set it where the stop
   * succeeds, e.g. in a battle's `caught` branch); a script that never runs it leaves the step
   * open, so the player can try again.
   */
  play: (done: EventCmd) => EventCmd[];
  /** What the person says when no step of the errand is open here. */
  otherwise: Lines;
}

interface ErrandSpec {
  id: string;
  title: string;
  giver: { area: string; npc: string; speaker: string };
  ask: readonly Box[];
  reminder: readonly Box[];
  stops: readonly Stop[];
  returnLabel: string;
  thanks: readonly Box[];
  reward: { item: string; qty?: number };
  after: readonly Box[];
}

/**
 * A staged errand: the giver asks; each stop opens once the one before it is done; the last
 * step is going back to the giver for the reward. One trigger per person (the giver and each
 * stop), so give these people no other lines.
 */
function errand(q: ErrandSpec): { quest: SideQuestDef; triggers: TownTrigger[] } {
  const f = questFlags(q.id);
  const last = f.stop(q.stops.length - 1);
  const g = q.giver;
  const giver: TownTrigger = {
    id: `${g.area}-${g.npc}`,
    on: 'interact',
    areaId: g.area,
    target: g.npc,
    region: R,
    role: 'townsfolk',
    script: [
      ifCmd(f.done, sayAll(g.speaker, q.after), [
        ifCmd(
          last,
          [
            ...sayAll(g.speaker, q.thanks),
            { cmd: 'give', item: q.reward.item, count: q.reward.qty ?? 1 },
            setFlag(f.done),
            ...sayAll(g.speaker, q.after),
          ],
          [
            ifCmd(f.started, sayAll(g.speaker, q.reminder), [
              emote(g.npc),
              ...sayAll(g.speaker, q.ask),
              setFlag(f.started),
              { cmd: 'quest', quest: `${R}-${q.id}`, start: true },
            ]),
          ],
        ),
      ]),
    ],
  };
  const stops: TownTrigger[] = q.stops.map((s, i) => {
    const open = i === 0 ? `${f.started} && !${f.stop(0)}` : `${f.stop(i - 1)} && !${f.stop(i)}`;
    const otherwise = T.folk(s.area, s.npc, s.speaker, s.otherwise).script as EventCmd[];
    return {
      id: `${s.area}-${s.npc}`,
      on: 'interact',
      areaId: s.area,
      target: s.npc,
      region: R,
      role: 'townsfolk',
      script: [ifCmd(open, s.play(setFlag(f.stop(i))), otherwise)],
    };
  });
  return {
    quest: {
      id: `${R}-${q.id}`,
      region: R,
      side: true,
      title: q.title,
      giver: { area: q.giver.area, npc: q.giver.npc, speaker: q.giver.speaker },
      stages: [
        ...q.stops.map((s, i) => ({ label: s.label, objective: { flag: f.stop(i) } })),
        { label: q.returnLabel, objective: { flag: f.done } },
      ],
    },
    triggers: [giver, ...stops],
  };
}

// ---- Wayspring: Salt in the spring (fetch) -------------------------------------------------

/**
 * The spring keeper tastes salt in the way spring. She wants a crystal from the salt lake's
 * crust to compare: if they match, the lake water is creeping into the spring through the
 * cracks the blasting opens. The crystal appears on the crust once she asks.
 */
export const SALT_SPRING_QUEST = sideQuest(R, {
  id: 'salt-spring',
  title: 'Salt in the spring',
  giver: { area: 'wayspring', npc: 'spring-keeper', speaker: 'Spring keeper Mirela' },
  ask: [
    ['Taste that. No, go on. Salt. My spring never tasted of salt.'],
    ['Bring me a salt crystal from the crust by the salt lake?', 'If it tastes the same, I’ll know.'],
  ],
  reminder: [['A crystal from the salt crust, south of Oasis Rest.', 'The west end of the shore.']],
  find: {
    kind: 'item',
    area: 'salt-lake-shore',
    x: 4,
    y: 7,
    item: 'salt-crystal',
    label: 'Find a salt crystal on the salt lake’s crust.',
  },
  returnLabel: 'Take the crystal to the spring keeper in Wayspring.',
  thanks: [
    ['Same salt. The lake is getting into my spring.', 'Through the cracks the blasting opens, I’d wager.'],
    ['I’ll write to Director Quell. Take these, for the road.'],
  ],
  reward: { item: 'mending-salve', qty: 3 },
  after: [['Quell wrote back. She says I’m right.', 'She sounded cross. Not with me.']],
});

// ---- Canyonmouth: The stone-shover (battle) ------------------------------------------------

const ROOK = 'Rope hand Rook';

/**
 * The yard boss's crew can't clear the slot canyon floor: a big rock Kindrel, shaken out of the
 * red wall by the blasts, keeps shoving the fallen stones into the rim's side pocket. Rope hand
 * Rook is waiting by the pocket; the player has to face it. Beating or catching it opens the
 * pocket (`./events.ts`, the stone pocket) and the crew can work again.
 */
export const STONE_SHOVER = errand({
  id: 'stone-shover',
  title: 'The stone-shover',
  giver: { area: 'canyonmouth', npc: 'yard-boss', speaker: 'Yard boss Ines' },
  ask: [
    ['Something big is shoving our fallen rocks back into the canyon.', 'My crew won’t go near it.'],
    ['Rook is up on the rim, by the stone pocket.', 'You have a grapple line? Then go and see.'],
  ],
  reminder: [['Rook’s by the stone pocket on the slot canyon rim.', 'South end, past the climb.']],
  stops: [
    {
      area: 'slot-canyon',
      npc: 'rope-hand-rook',
      speaker: ROOK,
      label: 'Face the stone-shover by the stone pocket in the slot canyon.',
      play: (done) => [
        emote('rope-hand-rook'),
        say(ROOK, ['There! It’s rolling another one in!', 'It isn’t angry. It’s scared of the booms.']),
        {
          cmd: 'wildBattle',
          form: 'outcrag',
          relLevel: [270, 300],
          win: [
            say(ROOK, ['It’s lumbering off down the canyon.', 'The pocket’s clear. I’ll tell Ines.']),
            done,
          ],
          caught: [
            say(ROOK, ['You caught it! It’ll be calmer with you.', 'The pocket’s clear. I’ll tell Ines.']),
            done,
          ],
          fled: [say(ROOK, ['It’s still at it. Come back when you’re ready.'])],
          lose: [say(ROOK, ['Go and rest. It isn’t going anywhere.'])],
        },
      ],
      otherwise: [['I keep the rim ropes tight.', 'Mind the edge. The wall still sheds.']],
    },
  ],
  returnLabel: 'Tell the yard boss in Canyonmouth the pocket is clear.',
  thanks: [
    ['Rook told me. You faced it on your own?', 'The crew can clear the floor now.'],
    ['Take these. Hall masters run long.'],
  ],
  reward: { item: 'stamina-draught', qty: 2 },
  after: [['The pocket’s clear and the crew’s happy.', 'Now if the wall would stop shedding.']],
});

// ---- Grassreach: The stray in the meadow (catch) -------------------------------------------

const TAM = 'Herd boy Tam';

/**
 * The herd mother's young Gazkin bolted when a blast shook the ground and won't come home. It
 * hides in the steppe meadow; the herd boy watches it. A wild Kindrel can't be led, only
 * caught, so the player catches it and keeps it, and the herd mother is glad it is safe.
 */
export const MEADOW_STRAY = errand({
  id: 'meadow-stray',
  title: 'The stray in the meadow',
  giver: { area: 'grassreach', npc: 'herd-mother', speaker: 'Herd mother Briony' },
  ask: [
    ['A blast shook the ground and a young Gazkin bolted.', 'It hides in the meadow on the steppe road.'],
    ['It won’t come to me. A wild one won’t be led.', 'Catch it, would you? Keep it. Just keep it safe.'],
  ],
  reminder: [['My boy Tam is watching it, by the steppe meadow.', 'Wear it down gently, then throw an orb.']],
  stops: [
    {
      area: 'steppe-road',
      npc: 'herd-boy',
      speaker: TAM,
      label: 'Catch the stray Gazkin in the steppe meadow.',
      play: (done) => [
        emote('herd-boy'),
        say(TAM, ['There it is, in the flowers. Gently!']),
        {
          cmd: 'wildBattle',
          form: 'gazkin',
          relLevel: [80, 120],
          caught: [
            say(TAM, ['You caught it! Mum will be so glad.', 'Go and tell her. I’ll round up the rest.']),
            done,
          ],
          win: [say(TAM, ['Oh no, it ran off again.', 'It’ll be back in the flowers soon. Try an orb!'])],
          fled: [say(TAM, ['It’s still in the flowers. Try again?'])],
          lose: [say(TAM, ['Rest up. I’ll keep an eye on it.'])],
        },
      ],
      otherwise: [['I count the herd twice a day.', 'Since the booms started, I count three times.']],
    },
  ],
  returnLabel: 'Tell the herd mother in Grassreach the stray is safe.',
  thanks: [['Safe with you? Then it’s in better hands than mine.'], ['Here. You’ll want more of these.']],
  reward: { item: 'keen-orb', qty: 3 },
  after: [['Raise it well. It was always the brave one.']],
});

// ---- Fogwharf: Lost in the fog (find a person) ---------------------------------------------

const LIO = 'Driftwood girl Lio';

/**
 * The fisher's daughter went down the coast for driftwood and the fog came in. The bell rings
 * but she can't tell where it is. The player finds her on the far beach and points her home;
 * she walks off along the shore.
 */
export const LOST_IN_FOG = errand({
  id: 'lost-in-fog',
  title: 'Lost in the fog',
  giver: { area: 'fogwharf', npc: 'fisher-bram', speaker: 'Fisher Bram' },
  ask: [
    ['My Lio went down the coast for driftwood.', 'Then the fog came in. She isn’t back.'],
    ['The bell is ringing, but in this fog it sounds like it’s everywhere.', 'Find her? Please.'],
  ],
  reminder: [['West along the coast, by the water’s edge.', 'She always goes to the far beach.']],
  stops: [
    {
      area: 'fog-coast',
      npc: 'driftwood-girl',
      speaker: LIO,
      label: 'Find the fisher’s daughter on the Fog Coast.',
      play: (done) => [
        emote('driftwood-girl', '?'),
        say(LIO, ['Who’s there? I can hear the bell, but I can’t find it!']),
        say(LIO, ['East? Keep the water on my right? Oh. Of course.', 'Thank you. Tell Dad I’m coming!']),
        walk('driftwood-girl', ['up', 'up']),
        done,
      ],
      otherwise: [['Best driftwood on the coast washes up here.', 'Dad says I’m not to come in the fog.']],
    },
  ],
  returnLabel: 'Tell the fisher in Fogwharf that Lio is on her way.',
  thanks: [
    ['She’s home! Wet through and very pleased with herself.'],
    ['Take these. I’ve no orbs, but these mend.'],
  ],
  reward: { item: 'deep-salve', qty: 2 },
  after: [['Lio’s banned from the far beach.', 'She went this morning anyway. With a bell.']],
});

// ---- Starwell: The blast count (story steps) -----------------------------------------------

const ROSALIND = 'Seismograph clerk Rosalind';

/**
 * Quell's petition needs numbers from both sides: the claim's own blasting log and the caravan's
 * count of cracked wells. The clerk sends the player to each, in turn, and files the petition
 * with all three counts. It runs beside the main story and fits any point of it.
 */
export const BLAST_COUNT = errand({
  id: 'blast-count',
  title: 'The blast count',
  giver: { area: 'starwell-chart-room', npc: 'seismograph-clerk', speaker: ROSALIND },
  ask: [
    ['The Director’s petition needs counts from both sides.', 'The seismograph is only ours.'],
    ['Get the claim’s blasting log from their clerk in the Ember Fields.', 'Then the caravan’s well count.'],
  ],
  reminder: [['The claim’s log first, then the caravan’s well count.', 'The petition waits on both.']],
  stops: [
    {
      area: 'ember-fields',
      npc: 'claim-clerk',
      speaker: 'Claim clerk Bettany',
      label: 'Get the blasting log from the claim clerk in the Ember Fields.',
      play: (done) => [
        say('Claim clerk Bettany', ['The observatory wants our log? Moreno says it’s all above board.']),
        say('Claim clerk Bettany', ['Here. Forty-one charges this month. Every one signed for.']),
        done,
      ],
      otherwise: [['Every charge signed for, every crate counted.', 'Same label on all of them: “S.”']],
    },
    {
      area: 'salt-lake-shore',
      npc: 'caravan-scribe',
      speaker: 'Caravan scribe Oren',
      label: 'Get the cracked-well count from Duneward’s scribe by the salt lake.',
      play: (done) => [
        say('Caravan scribe Oren', [
          'Forty-one charges? And seventeen wells cracked.',
          'I’ve kept the list.',
        ]),
        say('Caravan scribe Oren', [
          'Take the count to the clerk. Ink is slower than blasting.',
          'It lasts longer.',
        ]),
        done,
      ],
      otherwise: [['I write down every well we leave behind.', 'Somebody should.']],
    },
  ],
  returnLabel: 'Take both counts to the seismograph clerk in Starwell.',
  thanks: [
    ['Forty-one on their log, forty-one on our roll.', 'And seventeen wells. It all matches.'],
    ['The Director will read it. Moreno won’t, but she will.', 'This is from the stores. Wear it.'],
  ],
  reward: { item: 'calm-pendant' },
  after: [['The petition is filed. The roll keeps ticking.', 'Fewer ticks each week, though.']],
});

/** Every Starwell quest the town quests add (Oasis Rest's well reading is in `./scripts.ts`). */
export const TOWN_QUESTS = [
  SALT_SPRING_QUEST.quest,
  STONE_SHOVER.quest,
  MEADOW_STRAY.quest,
  LOST_IN_FOG.quest,
  BLAST_COUNT.quest,
];

/** The givers and the people at the stops. */
export const TOWN_QUEST_FOLK: readonly TownTrigger[] = [
  ...SALT_SPRING_QUEST.triggers,
  ...STONE_SHOVER.triggers,
  ...MEADOW_STRAY.triggers,
  ...LOST_IN_FOG.triggers,
  ...BLAST_COUNT.triggers,
];

/** The crystal on the salt crust (absent until the spring keeper asks). */
export const SALT_SPRING_PICKUP = SALT_SPRING_QUEST.pickup as NonNullable<typeof SALT_SPRING_QUEST.pickup>;
