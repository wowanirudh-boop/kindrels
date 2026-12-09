/**
 * The Starwell hall trials (track LEADERS-starwell; owner decision 2026-12-09, "1+2"): each hall
 * master plays one game plan, and the hall's trial keeper, by the door, teaches the counter to it.
 * A trial is a short lesson, then a question with three answers. The right answer sets the
 * hall's trial flag and gives, once, an item that helps with the counter. A wrong answer explains
 * why and the player may ask again. Trials are optional: they never gate the master
 * (planning/leaders-starwell/PLAN.md §3). The juniors are the mini-battles: each shows one piece
 * of the master's plan.
 *
 * The region loader picks these up through one re-export in `world/scripts.ts`.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import type { TownTrigger } from '../../../_lib/townsfolk';

/** The trial keeper's object id in every hall interior. */
export const TRIAL_KEEPER = 'trial-keeper';

type Box = readonly [string] | readonly [string, string];

export interface HallTrial {
  /** The hall slug (`starwell-<hall>`), also the interior's `<hall>-hall` area. */
  hall: 'canyonmouth' | 'grassreach' | 'nightwatch' | 'fogwharf' | 'ember' | 'starwell';
  keeper: string;
  /** The master's plan, in a box or two. */
  lesson: readonly Box[];
  question: string;
  /** Three answers; `right` is the index of the counter. */
  answers: readonly [string, string, string];
  right: 0 | 1 | 2;
  /** Why the right answer works. */
  why: Box;
  /** Said for a wrong answer, before the player may ask again. */
  wrong: Box;
  /** The item that helps with the counter, given once. */
  reward: { item: string; qty: number };
  /** Said to a player who has passed. */
  after: Box;
}

/** The flag a passed trial sets. */
export const trialFlag = (hall: HallTrial['hall']) => `starwell-${hall}-trial`;

export const STARWELL_TRIALS: readonly HallTrial[] = [
  {
    hall: 'canyonmouth',
    keeper: 'Trial keeper Petrit',
    lesson: [
      ['The master’s Kindrels raise their Defence,', 'guard, then heal what you did to them.'],
      ['Hit them the wrong way and they never fall.'],
    ],
    question: 'A wall just raised its Defence. What breaks it?',
    answers: ['A harder body blow', 'A special attack', 'Wait for it to tire'],
    right: 1,
    why: ['Defence only stops physical hits.', 'Special attacks, Grass and Water, go straight through.'],
    wrong: ['That is what the wall is built for.', 'Think about what Defence does not stop.'],
    reward: { item: 'focus-prism', qty: 1 },
    after: ['Strike its weak side, and strike before it heals.'],
  },
  {
    hall: 'grassreach',
    keeper: 'Trial keeper Ansel',
    lesson: [
      ['The master moves first, every turn.', 'It paralyses or slows your lead, then picks it off.'],
      ['Lisette showed you the trick by the sun-clock.'],
    ],
    question: 'Your lead is paralysed and slowed. What now?',
    answers: ['Keep attacking with it', 'Cure it or switch it out', 'Raise its Attack'],
    right: 1,
    why: ['A cure ends the paralysis. A switch clears the slow.', 'Priority moves also beat a faster foe.'],
    wrong: ['A slowed Kindrel acts last, if it acts at all.', 'Take back the tempo first.'],
    reward: { item: 'clearwater-drops', qty: 2 },
    after: ['Clearwater Drops cure paralysis. So does the Recover Call.'],
  },
  {
    hall: 'nightwatch',
    keeper: 'Trial keeper Ysolde',
    lesson: [
      ['In the dark the master’s Kindrels sing you to sleep,', 'or set your Kindrels on each other.'],
      ['Then they strike while yours cannot.'],
    ],
    question: 'Your Kindrel fell asleep. What do you do?',
    answers: ['Wait for it to wake', 'Switch it out or cure it', 'Use a stronger move'],
    right: 1,
    why: [
      'A sleeping Kindrel loses every turn you wait.',
      'Switch, cure it, or keep it from sleeping at all.',
    ],
    wrong: ['Every turn asleep is a free hit for the master.', 'Do something about the sleep itself.'],
    reward: { item: 'bell-earring', qty: 1 },
    after: ['A Bell Earring keeps its holder awake. Give it to your lead.'],
  },
  {
    hall: 'fogwharf',
    keeper: 'Trial keeper Morwen',
    lesson: [
      ['The master calls the rain on the first turn.', 'In rain her Water moves hit half again as hard.'],
      ['Her Water and Electric pairs hit you every turn after.'],
    ],
    question: 'Two foes: one calls rain, one waits to strike. Hit which?',
    answers: ['The one that calls rain', 'The bigger one', 'Split your hits'],
    right: 0,
    why: ['No caller, no rain. Focus both Kindrels on it.', 'Grass Kindrels shrug off Water and Electric.'],
    wrong: ['The rain keeps coming while the caller stands.', 'Find the Kindrel the plan depends on.'],
    reward: { item: 'grass-charm', qty: 1 },
    after: ['Hit the rain caller first, together. Grass holds the line.'],
  },
  {
    hall: 'ember',
    keeper: 'Trial keeper Cinder',
    lesson: [
      ['The master burns and poisons, then heals', 'while the burn and the venom do the work.'],
      ['Then she outlasts you. Heat is patient.'],
    ],
    question: 'A burn weakens which of your attacks?',
    answers: ['Special attacks', 'Physical attacks', 'Status moves'],
    right: 1,
    why: ['A burned Kindrel hits softer with its body.', 'Use special attacks, or keep the burn off.'],
    wrong: ['Not those. Think about hot hands and feet.'],
    reward: { item: 'damp-moss', qty: 1 },
    after: ['Damp Moss keeps its holder from being burned.'],
  },
  {
    hall: 'starwell',
    keeper: 'Trial keeper Ondine',
    lesson: [
      ['Under the open roof the stars align:', 'one free turn and a Kindrel’s power doubles.'],
      ['The first one slows you down to buy that turn.'],
    ],
    question: 'A foe raised its Special Attack and Special Defence. You:',
    answers: ['Raise your own stats', 'Hit it hard, physically', 'Wait for it to drop'],
    right: 1,
    why: ['Its raises guard against special hits only.', 'A strong physical hit, at once, ends the sweep.'],
    wrong: ['Every turn you give it makes it stronger.', 'And think about what its raise protects.'],
    reward: { item: 'weighted-band', qty: 1 },
    after: ['Don’t give a set-up Kindrel a second turn.'],
  },
];

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });

/** An `if` command (shorthand `then`, as `content/_lib/townsfolk.ts` writes it for the linter). */
const ifCmd = (when: string, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

/** One trial as the keeper's `interact` trigger. */
export function trialTrigger(t: HallTrial): TownTrigger {
  const flag = trialFlag(t.hall);
  const ask: EventCmd = {
    cmd: 'choose',
    speaker: t.keeper,
    lines: [t.question],
    options: [...t.answers],
    branches: t.answers.map((_, i) =>
      i === t.right
        ? [
            say(t.keeper, t.why),
            { cmd: 'give', item: t.reward.item, count: t.reward.qty },
            { cmd: 'setFlag', flag },
            say(t.keeper, t.after),
          ]
        : [say(t.keeper, t.wrong)],
    ),
  };
  return {
    id: `${t.hall}-hall-${TRIAL_KEEPER}`,
    on: 'interact',
    areaId: `${t.hall}-hall`,
    target: TRIAL_KEEPER,
    region: 'starwell' as TownTrigger['region'],
    role: 'townsfolk',
    script: [ifCmd(flag, [say(t.keeper, t.after)], [...t.lesson.map((b) => say(t.keeper, b)), ask])],
  };
}

/** The six trials as `interact` triggers (re-exported by `world/scripts.ts`). */
export const STARWELL_HALL_TRIALS: readonly TownTrigger[] = STARWELL_TRIALS.map(trialTrigger);
