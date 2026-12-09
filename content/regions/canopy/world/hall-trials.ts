/**
 * The Canopy Ruins' hall trials (track LEADERS-canopy; owner decision 2026-12-09 "1+2": the game
 * is skill-based, and each hall's trial teaches the counter to its master's plan). One steward
 * stands inside each hall, beside the sign: a short lesson, one question with one right answer,
 * and a prize that helps the counter without adding raw power. The hall's three trainers are the
 * trial's mini-battles: each shows one piece of the master's plan (see `trainers/halls.ts`).
 *
 * Registered from `world/scripts.ts` with one `export *` line: the region loader picks up every
 * exported array of `interact` triggers (`src/game/campaign/regions.ts`).
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';

type Box = readonly string[];

/** The flag a solved trial sets: `canopy-trial-<hall>`. */
export const trialFlag = (hall: string): string => `canopy-trial-${hall}`;

/** The steward's object id in its hall area. */
export const trialSteward = (hall: string): string => `${hall}-trial-steward`;

/** Where each steward stands in its hall (beside the sign, clear of the trainers' paths). */
export const TRIAL_STEWARD_TILE = { x: 11, y: 11, facing: 'left' } as const;

export interface HallTrial {
  /** The hall's short name: `rootfall`, `pyramid`, ... (its area is `<hall>-hall`). */
  hall: string;
  speaker: string;
  /** The plan, explained in a few boxes. */
  lesson: readonly Box[];
  question: string;
  options: readonly string[];
  /** Index of the right option. */
  answer: number;
  right: Box;
  /** Said for every wrong option: a hint, then the player may ask again. */
  hint: Box;
  prize: { item: string; count: number };
  /** Said once the trial is solved. */
  after: Box;
}

/** The six trials, in hall order. */
export const CANOPY_HALL_TRIALS: readonly HallTrial[] = [
  {
    hall: 'rootfall',
    speaker: 'Hive tender',
    lesson: [
      ['The keeper’s swarm never stands still.', 'Hit one, and a cousin that shrugs it off swaps in.'],
      ['The trick is not your best move.', 'It is the move the whole swarm fears.'],
    ],
    question: 'Which attack type hurts nearly the whole swarm?',
    options: ['Fire', 'Water', 'Electric'],
    answer: 0,
    right: ['Fire! Fire scorches the whole hive.', 'Air and Rock work well too. Take this knot.'],
    hint: ['Water feeds the leaves; Electric fizzles on them.', 'Think of what burns.'],
    prize: { item: 'thrift-knot', count: 1 },
    after: ['When the swarm swaps, keep the move that hits them all.'],
  },
  {
    hall: 'pyramid',
    speaker: 'Glyph reader',
    lesson: [
      [
        'The dragons on these steps bow before they strike.',
        'Each bow makes the next blow faster and harder.',
      ],
      ['A dragon that has bowed twice will sweep the room.'],
    ],
    question: 'A dragon bows to you. What do you do?',
    options: ['Strike it now', 'Wait and heal', 'Bow back'],
    answer: 0,
    right: ['Strike now, before the second bow.', 'Light shrugs off dragon fire, too. Here.'],
    hint: ['Waiting gives it a second bow.', 'When it bows, it is not hitting you.'],
    prize: { item: 'calm-pendant', count: 1 },
    after: ['Bows are free turns. Spend them hitting.'],
  },
  {
    hall: 'highbough',
    speaker: 'Lineman',
    lesson: [
      ['Up here, the wind is at her back.', 'For four turns her team moves twice as fast.'],
      ['Then she numbs you, so you stay slow after it drops.'],
    ],
    question: 'Which type do her Electric moves not touch at all?',
    options: ['Terra', 'Water', 'Air'],
    answer: 0,
    right: ['Terra. The ground drinks the spark.', 'These drops clear a numbing, too.'],
    hint: ['Water and Air take Electric hits badly.', 'Think of what grounds a storm.'],
    prize: { item: 'clearwater-drops', count: 2 },
    after: ['Outlast the wind. Cure the numbing. Stand on Terra.'],
  },
  {
    hall: 'reefmouth',
    speaker: 'Shade apprentice',
    lesson: [
      ['Our master never hits hard.', 'She poisons, she lulls to sleep, and then she waits.'],
      ['While you suffer, her team guards and heals.'],
    ],
    question: 'Which Call clears a bad status in battle?',
    options: ['Recover', 'Rally', 'Brace'],
    answer: 0,
    right: ['Recover. Cure it, then hit between her guards.', 'This earring keeps its holder awake.'],
    hint: ['Rally restores stamina; Brace softens a blow.', 'You want the one that cures.'],
    prize: { item: 'bell-earring', count: 1 },
    after: ['Cure fast, and never hit into a guard twice.'],
  },
  {
    hall: 'sinkward',
    speaker: 'Shoring hand',
    lesson: [
      ['The master scatters shards on your side of the floor.', 'Every Kindrel that comes in gets cut.'],
      ['Then his walls just wait while you bleed.'],
    ],
    question: 'Which Kindrel do the ground’s traps and Terra moves miss?',
    options: ['One that flies', 'One that digs', 'One that swims'],
    answer: 0,
    right: ['One that flies. Air types float above it.', 'This feather lifts any Kindrel off the floor.'],
    hint: ['Diggers and swimmers still touch the ground.', 'Look up.'],
    prize: { item: 'kite-feather', count: 1 },
    after: ['Switch less, fly more, and wash his walls with Water and Grass.'],
  },
  {
    hall: 'caldera',
    speaker: 'Rain caller',
    lesson: [
      [
        'The master paints the floor: a mind field, then a silver mist.',
        'Two of hers strike from the field at once.',
      ],
      ['Her mind field boosts psychic blows. A field lasts five turns.'],
    ],
    question: 'Which type are her psychic blows useless against?',
    options: ['Dark', 'Psychic', 'Fighting'],
    answer: 0,
    right: ['Dark! A dark mind cannot be read.', 'Hit the one painting the floor first. Take this.'],
    hint: ['Fighting takes psychic hits badly.', 'Think of what a mind cannot see into.'],
    prize: { item: 'sight-lens', count: 1 },
    after: ['Two at a time: knock out the painter, then the striker.'],
  },
];

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });

/** An `if` command (shorthand `then`: a `then:` key reads as a thenable to the linter). */
const ifCmd = (when: string, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

/** One trial as the steward's `interact` trigger. */
export function trialTrigger(t: HallTrial): {
  id: string;
  on: 'interact';
  areaId: string;
  target: string;
  region: RegionId;
  script: readonly EventCmd[];
} {
  const flag = trialFlag(t.hall);
  const solved: EventCmd[] = [
    say(t.speaker, t.right),
    { cmd: 'give', item: t.prize.item, count: t.prize.count },
    { cmd: 'setFlag', flag },
  ];
  return {
    id: `${t.hall}-hall-${trialSteward(t.hall)}`,
    on: 'interact',
    areaId: `${t.hall}-hall`,
    target: trialSteward(t.hall),
    region: 'canopy',
    script: [
      ifCmd(
        flag,
        [say(t.speaker, t.after)],
        [
          ...t.lesson.map((b) => say(t.speaker, b)),
          {
            cmd: 'choose',
            speaker: t.speaker,
            lines: [t.question],
            options: [...t.options],
            branches: t.options.map((_, i) => (i === t.answer ? solved : [say(t.speaker, t.hint)])),
          },
        ],
      ),
    ],
  };
}

/** The stewards' triggers, picked up by the region loader through `world/scripts.ts`. */
export const CANOPY_TRIAL_TRIGGERS = CANOPY_HALL_TRIALS.map(trialTrigger);
