/**
 * The Fjord Isles' hall trials (track LEADERS-fjord; owner decision 2026-12-09): each hall has a
 * teacher by the door who explains the master's plan and asks how to answer it. The three hall
 * trainers then show the plan one piece at a time (their after-battle lines name the counter),
 * and the master plays all of it (`../trainers/halls.ts`, `planning/leaders-fjord/PLAN.md`).
 *
 * A trial is a lesson and a three-way question. The right answer sets the hall's trial flag and
 * the teacher says why it works; a wrong answer says why not, and the player can ask again. The
 * trial never gates the master: it is the lesson, not a lock. The teacher stands at
 * `HALL_TRIAL_SPOT` in each hall (the hall area files place the object).
 */
import type { FlagId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { InteractTrigger } from '../../../hub/world/scripts';

/** Where each hall's teacher stands: beside the door, off the walk to the dais. */
export const HALL_TRIAL_SPOT = { x: 10, y: 11, facing: 'left' } as const;

/** The teacher object's id in a hall area. */
export const hallTrialNpcId = (hall: string): string => `${hall}-teacher`;

/** Set when the player answers a hall's trial right. */
export const hallTrialFlag = (hall: string): FlagId => `fjord-trial-${hall}` as FlagId;

/** One dialogue box: at most three lines (the tone rules). */
type Box = readonly string[];

export interface HallTrial {
  hall: string;
  /** The teacher's name as the speaker. */
  speaker: string;
  /** The master's plan, in a few boxes. */
  lesson: readonly Box[];
  question: string;
  /** Three answers; `right` is the index of the counter. */
  options: readonly [string, string, string];
  right: 0 | 1 | 2;
  /** Said for the right answer. */
  yes: Box;
  /** Said for each wrong answer, in option order (the right one's entry is unused). */
  no: readonly [Box, Box, Box];
}

export const FJORD_HALL_TRIALS_DATA: readonly HallTrial[] = [
  {
    hall: 'harrow-hall',
    speaker: 'Tide Warden',
    lesson: [
      ['Sigrun calls the squall first. In rain, Water moves hit half again as hard.', 'Fire moves sputter.'],
      ['Every one of her Kindrels can call it again.', 'But a squall only lasts five turns.'],
    ],
    question: 'The rain is falling and her Water Kindrel is hitting hard. What do you do?',
    options: ['Keep hitting and hope', 'Send a Grass or Water Kindrel and ride it out', 'Use Fire moves'],
    right: 1,
    yes: [
      'Right. Grass and Water shrug off Water moves, and Grass hits back.',
      'Count to five and the sky is yours. Or call your own weather: it replaces hers.',
    ],
    no: [
      [
        'Five turns of half-again Water hits is a long time to hope.',
        'Spend them on a Kindrel that resists.',
      ],
      [],
      ['Rain halves Fire moves. Wait for the sky to clear,', 'or change the weather yourself.'],
    ],
  },
  {
    hall: 'pinecrest-hall',
    speaker: 'Sexton',
    lesson: [
      [
        'Halvard never hurries. His ghosts put you to sleep or muddle you,',
        'then drain you a little at a time.',
      ],
      ['Normal and Fighting moves pass straight through a ghost.', 'Dark and Ghost moves find it.'],
    ],
    question: 'Your Kindrel is confused and his ghost keeps healing. What now?',
    options: ['Switch out, then hit harder than it heals', 'Keep using a Normal move', 'Wait for it to tire'],
    right: 0,
    yes: [
      'Yes. Switching out clears confusion. Recover cures sleep, and a Bell Earring stops it.',
      'Then strike hard with Dark or Ghost moves. A slow fight is his fight.',
    ],
    no: [
      [],
      ['Normal moves do nothing to a ghost.', 'Bring Dark or Ghost moves.'],
      ['He heals faster than he tires.', 'A long wait is exactly what he wants.'],
    ],
  },
  {
    hall: 'windroost-hall',
    speaker: 'Gull Keeper',
    lesson: [
      [
        'Brynja calls a favouring wind. Her side moves twice as fast.',
        'And she chills yours to slow it down.',
      ],
      ['The wind drops after four turns.', 'Priority moves go first even into it.'],
    ],
    question: 'Her wind is up and her fliers outrun everything. What do you do?',
    options: ['Race her anyway', 'Guard, brace or switch until the wind drops', 'Slow your own side down'],
    right: 1,
    yes: [
      'Right. Hold Fast or Brace buys turns.',
      'A sturdy Rock, Electric or Ice Kindrel can take the hits.',
      'Four turns, then she is just fast, not unstoppable. Priority still goes first.',
    ],
    no: [
      ['You cannot outrun double speed.', 'Let the wind blow itself out.'],
      [],
      ['Slowing yourself helps nobody.', 'Slow her instead, or wait for the wind to drop.'],
    ],
  },
  {
    hall: 'beaconholm-hall',
    speaker: 'Foundry Hand',
    lesson: [
      [
        'Torvald scatters shards first. Every Kindrel you send in cuts its feet on them.',
        'Rock-weak ones bleed most.',
      ],
      [
        'Then his plated walls dig in. Plate Up only stops physical hits.',
        'Fire and Fighting moves break metal.',
      ],
    ],
    question: 'The floor is full of shards and his wall is plated. What do you do?',
    options: [
      'Switch every turn to find a good match',
      'Pick your answer once and stay in',
      'Hit the plate with physical moves',
    ],
    right: 1,
    yes: [
      'That is it. Every switch pays the shards, so choose well and commit.',
      'Special moves go round the plate, and Fire melts the lot.',
    ],
    no: [
      ['Each switch costs you the shards again.', 'Choose once, and choose well.'],
      [],
      ['Plate Up doubles up against physical hits.', 'Use special moves, or Fire.'],
    ],
  },
  {
    hall: 'steamholt-hall',
    speaker: 'Bath Hand',
    lesson: [
      [
        'Ottilie burns your hard hitters first, then her Kindrels Kindle.',
        'Each Kindle makes the next blast hotter.',
      ],
      ['Give her three quiet turns and one Kindrel sweeps your team.'],
    ],
    question: 'Her Kindrel has just used Kindle. Do you wait or strike?',
    options: ['Set up too and trade blasts', 'Strike it hard now, or stop it with a status', 'Heal and wait'],
    right: 1,
    yes: [
      'Yes. Never give a Kindler a free turn. Water, Rock and Terra moves hit it hard.',
      'Paralysis or sleep stops it cold. Damp Moss keeps your hitter safe from burns.',
    ],
    no: [
      ['Every turn you spend, she spends Kindling. She wins that race.'],
      [],
      ['Waiting is the free turn she wants.', 'Hit it before it is hot.'],
    ],
  },
  {
    hall: 'northsound-hall',
    speaker: 'Deck Officer',
    lesson: [
      [
        'The Arviks fight as a pair. One shakes the deck with Fault Line;',
        'the other flies, so the quake never touches it.',
      ],
      ['Their other pair paralyses for each other,', 'and one guards while the other strikes.'],
    ],
    question: 'Their quake hits your whole side every turn. Which foe do you target first?',
    options: ['The flier, it is fastest', 'The one shaking the deck', 'Whichever is guarding'],
    right: 1,
    yes: [
      'Right. Break the pair at its root: the quake-maker is slow and hits everyone.',
      'Then the flier is just a flier. Electric, Ice and Rock bring it down.',
    ],
    no: [
      ['Knock out the flier and the quake keeps coming.', 'Stop the quake first.'],
      [],
      ['A guarding Kindrel takes no damage this turn.', 'Hit its partner.'],
    ],
  },
];

function trialScript(t: HallTrial): EventCmd[] {
  const say = (lines: Box): EventCmd => ({ cmd: 'say', speaker: t.speaker, lines: [...lines] });
  return [
    ...t.lesson.map(say),
    {
      cmd: 'choose',
      speaker: t.speaker,
      lines: [t.question],
      options: [...t.options],
      branches: t.options.map((_, i) =>
        i === t.right ? [say(t.yes), { cmd: 'setFlag', flag: hallTrialFlag(t.hall) }] : [say(t.no[i] as Box)],
      ),
    },
  ];
}

/** The trials as interact triggers on each hall's teacher (registered in `scripts.ts`). */
export const FJORD_HALL_TRIALS: readonly InteractTrigger[] = FJORD_HALL_TRIALS_DATA.map((t) => ({
  id: `fjord-trial-${t.hall}`,
  on: 'interact',
  areaId: t.hall,
  target: hallTrialNpcId(t.hall),
  region: 'fjord',
  script: trialScript(t),
}));
