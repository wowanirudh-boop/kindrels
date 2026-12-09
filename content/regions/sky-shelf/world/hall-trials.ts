/**
 * The Sky Shelf hall trials (track LEADERS-sky-shelf; owner decision 2026-12-09, "1+2": every
 * hall master has a distinct game plan, and each hall's trial teaches the counter to it). One
 * trial guide stands inside each hall's door. Talking to the guide:
 *
 * 1. the lesson: what the master's plan does, in two or three boxes;
 * 2. one question about the counter (`choose`): a wrong answer is explained, never punished;
 * 3. the right answer opens a short battle against the trial partner
 *    (`trainers/trials.ts`), the plan in miniature; winning it sets `trial-<hall>-passed` and
 *    hands over an item that helps with the counter.
 *
 * The trial is optional: the juniors and the master stay where they were, so nobody is locked
 * out of a hall. Data only: the region loader picks the triggers up through `world/scripts.ts`.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';
import type { TownTrigger } from '../../../_lib/townsfolk';

type Box = readonly string[];

/** One hall's trial, as data the tests read. */
export interface HallTrialSpec {
  hallId: string;
  areaId: string;
  /** The guide's NPC object id in the hall area. */
  guideId: string;
  speaker: string;
  /** The master's plan, as the PLAN names it. */
  archetype: string;
  lesson: readonly Box[];
  question: Box;
  options: readonly string[];
  /** Index of the right answer in `options`. */
  answer: number;
  /** Said for each wrong answer, by option index. */
  wrong: Readonly<Record<number, Box>>;
  /** The trial partner battled after the right answer. */
  trainerId: string;
  format: 'singles' | 'doubles';
  reward: { item: string; qty: number };
  /** What the guide says once the trial is passed. */
  after: readonly Box[];
}

/** The flag a passed trial sets. */
export const trialPassed = (hallId: string): FlagExpr => `trial-${hallId}-passed`;

/** Where every guide stands: just inside the door, east of the entrance path. */
export const TRIAL_GUIDE_SPOT = { x: 11, y: 11, facing: 'left' as const };

export const SKY_SHELF_TRIAL_SPECS: readonly HallTrialSpec[] = [
  {
    hallId: 'starstone-hall',
    areaId: 'starstone-hall',
    guideId: 'trial-guide',
    speaker: 'Star reader Ione',
    archetype: 'weather: Starfall',
    lesson: [
      ['Orla opens by calling down Starfall.', 'For five turns, astra moves hit a third harder.'],
      ['The sky is her clock, so make it yours.', 'Guard or Brace, and count the turns.'],
      ['Metal, air, astra and dark shrug off astra hits.', 'Hold one of them back for the fall.'],
    ],
    question: ['Starfall comes down on turn 2.', 'On which turn is the sky clear again?'],
    options: ['Turn 4', 'Turn 7', 'It never clears'],
    answer: 1,
    wrong: {
      0: ['Too soon. It falls for five turns: 2, 3, 4, 5 and 6.'],
      2: ['It always clears. Five turns, then the sky is the sky again.'],
    },
    trainerId: 'sky-shelf-trial-starstone',
    format: 'singles',
    reward: { item: 'calm-pendant', qty: 1 },
    after: [['Five turns. Count them out loud if you must.', 'Orla counts too.']],
  },
  {
    hallId: 'updraft-hall',
    areaId: 'updraft-hall',
    guideId: 'trial-guide',
    speaker: 'Gust keeper Wren',
    archetype: 'speed control: Favouring Wind',
    lesson: [
      ['Ilka starts with Favouring Wind.', 'Her side moves at double speed for four turns.'],
      ['While it blows, you will not outrun her.', 'So do not race. Strike first another way.'],
      ['Quick Step, Jolt Dash and Cheap Shot go first anyway.', 'Or guard, and let the wind die down.'],
    ],
    question: ['The wind is up and her Kindrel is faster.', 'Which move hits it before it acts?'],
    options: ['Vortex Lance', 'Bolide Crash', 'Quick Step'],
    answer: 2,
    wrong: {
      0: ['Strong, but it waits its turn. Her wind wins that race.'],
      1: ['Strong, but it waits its turn. Her wind wins that race.'],
    },
    trainerId: 'sky-shelf-trial-updraft',
    format: 'singles',
    reward: { item: 'breath-bead', qty: 1 },
    after: [['Four turns of wind. Strike first, or wait it out.']],
  },
  {
    hallId: 'mindforge-hall',
    areaId: 'mindforge-hall',
    guideId: 'trial-guide',
    speaker: 'Forge apprentice Tibor',
    archetype: 'set-up sweeper',
    lesson: [
      ['Aldo raises a Bulwark screen first.', 'Behind it, his psychics focus and focus again.'],
      ['Two boosts and they sweep your whole team.', 'So never let the second boost happen.'],
      ['Hit the booster at once, or Disrupt it.', 'Disrupt makes every move cost it more stamina.'],
    ],
    question: ['His Kindrel boosted once behind a screen.', 'What now?'],
    options: ['Boost too and race it', 'Hit it now, or Disrupt it', 'Switch in and out'],
    answer: 1,
    wrong: {
      0: ['He is a boost ahead. You lose that race.'],
      2: ['Switching clears your drops, not his boosts.', 'He boosts again while you switch.'],
    },
    trainerId: 'sky-shelf-trial-mindforge',
    format: 'singles',
    reward: { item: 'stamina-draught', qty: 2 },
    after: [['One boost is a warning. Two is a sweep. Stop it at one.']],
  },
  {
    hallId: 'twinstep-hall',
    areaId: 'twinstep-hall',
    guideId: 'trial-guide',
    speaker: 'Step partner Lis',
    archetype: 'combo-driven doubles',
    lesson: [
      ['Marit fights in pairs, and each pair fires one combo.', 'Two moves from two Kindrels, in one hit.'],
      ['A combo needs both halves standing.', 'Put both your attacks on the same half.'],
      ['Brace the one they aim at,', 'or Disrupt the partner that sets it up.'],
    ],
    question: ['Two foes are lining up a combo.', 'Where do your two attacks go?'],
    options: ['One on each foe', 'Both on one of the pair', 'Both of yours guard'],
    answer: 1,
    wrong: {
      0: ['Then both stand, and the combo lands anyway.'],
      2: ['Guarding twice only delays it. Break the pair.'],
    },
    trainerId: 'sky-shelf-trial-twinstep',
    format: 'doubles',
    reward: { item: 'whole-tonic', qty: 1 },
    after: [['One pair, one target. Knock out a half and the combo is gone.']],
  },
  {
    hallId: 'wyrmrest-hall',
    areaId: 'wyrmrest-hall',
    guideId: 'trial-guide',
    speaker: 'Mirror warden Corra',
    archetype: 'pivoting',
    lesson: [
      ['Wyn switches on your best hit.', 'His metal dragon takes it, then the next one strikes.'],
      ['Chase the one in front and you always hit the wrong one.', 'Look at the pair instead.'],
      ['Analyse shows his moves.', 'Carry a hit that hurts both halves of his pair.'],
    ],
    question: ['You hit his dragon hard. He switches to his metal one.', 'Your next turn?'],
    options: ['The same move again', 'A move that hurts both', 'Switch to your strongest'],
    answer: 1,
    wrong: {
      0: ['That is the move he switched to take.'],
      2: ['Then he switches back. Hit the pair, not the one.'],
    },
    trainerId: 'sky-shelf-trial-wyrmrest',
    format: 'singles',
    reward: { item: 'sight-lens', qty: 1 },
    after: [['Two doors, one guard. Hit both doors.']],
  },
];

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });

/** The guide's whole script: lesson, question, then the battle on the right answer. */
export function trialScript(t: HallTrialSpec): EventCmd[] {
  const branches: EventCmd[][] = t.options.map((_, i) =>
    i === t.answer
      ? [
          say(t.speaker, ['Right. Now show me.']),
          {
            cmd: 'battle',
            trainer: t.trainerId,
            format: t.format,
            win: [
              { cmd: 'setFlag', flag: trialPassed(t.hallId) },
              { cmd: 'give', item: t.reward.item, count: t.reward.qty },
              say(t.speaker, ['Trial passed. Take this, it helps with the counter.']),
            ],
            lose: [say(t.speaker, ['Close. Heal up and try the trial again.'])],
          },
        ]
      : [say(t.speaker, t.wrong[i] ?? ['Not quite. Think about it and ask me again.'])],
  );
  const firstTime: EventCmd[] = [
    ...t.lesson.map((b) => say(t.speaker, b)),
    { cmd: 'choose', speaker: t.speaker, lines: [...t.question], options: [...t.options], branches },
  ];
  const passed = t.after.map((b) => say(t.speaker, b));
  // Shorthand `then`, as the townsfolk helpers write an `if`.
  const then = passed;
  return [{ cmd: 'if', when: trialPassed(t.hallId), then, else: firstTime }];
}

/** The trial guides' `interact` triggers, the shape the region loader collects. */
export const SKY_SHELF_HALL_TRIALS: readonly TownTrigger[] = SKY_SHELF_TRIAL_SPECS.map((t) => ({
  id: `${t.areaId}-${t.guideId}`,
  on: 'interact',
  areaId: t.areaId,
  target: t.guideId,
  region: 'sky-shelf',
  role: 'townsfolk',
  script: trialScript(t),
}));
