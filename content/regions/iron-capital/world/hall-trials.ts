/**
 * The Iron Capital hall trials (track LEADERS-iron-capital; owner decision 2026-12-09: each
 * hall's trial teaches the counter to its master's plan). In every hall a trial steward stands
 * by the door: a short lesson on the master's plan, a three-way question on the counter (a
 * wrong answer explains why and can be tried again), and for the right answer a held item that
 * is itself a counter tool. The hall's juniors then show the plan one piece at a time
 * (`trainers/halls.ts`), so the player meets each piece before the master plays all of them.
 *
 * Registered from `world/scripts.ts` with one `export *` line: the region loader takes every
 * exported array of `interact` triggers there (`src/game/campaign/regions.ts`). The steward is
 * an NPC object in each hall area (`TRIAL_STEWARD_ID`).
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { TownTrigger } from '../../../_lib/townsfolk';

const region: RegionId = 'iron-capital';

/** The steward's object id in every hall area, and where it stands (the door row, two steps east of the door). */
export const TRIAL_STEWARD_ID = 'trial-steward';
export const TRIAL_STEWARD_AT = { x: 12, y: 12, facing: 'left' } as const;

/** Set once the player answers a hall's question; read by nothing else yet. */
export const trialFlag = (hallKey: string): string => `iron-capital-${hallKey}-trial-passed`;

export interface HallTrial {
  /** The hall key in `trainers/halls.ts` (`iron-capital-<key>`). */
  hallKey: string;
  areaId: string;
  speaker: string;
  /** What the master does, in one or two boxes. */
  lesson: readonly (readonly string[])[];
  question: readonly string[];
  /** Three options; `right` is the index of the counter. */
  options: readonly [string, string, string];
  right: number;
  /** Why each option is right or wrong. */
  why: readonly [readonly string[], readonly string[], readonly string[]];
  /** A held item that is itself a counter tool. */
  prize: string;
  /** Said when talked to after passing. */
  reminder: readonly string[];
}

/** An `if` command (shorthand `then`: a `then:` key reads as a thenable to the linter). */
const ifCmd = (when: string, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

const say = (speaker: string, lines: readonly string[]): EventCmd => ({
  cmd: 'say',
  speaker,
  lines: [...lines],
});

export const IRON_CAPITAL_HALL_TRIALS: readonly HallTrial[] = [
  {
    hallKey: 'metal',
    areaId: 'foundry-hall',
    speaker: 'Forge steward',
    lesson: [
      ['The mistress scatters Jagged Ground first.', 'Every Kindrel that steps in after it gets cut.'],
      ['Then her walls raise Defence and heal.', 'Switch in and out, and the floor does her work.'],
    ],
    question: ['So which Kindrel walks her floor unhurt?'],
    options: ['One that floats', 'The heaviest one', 'One with the most HP'],
    right: 0,
    why: [
      ['Right. Caltrops only cut what touches the ground.', 'Wardens shrug them off too.'],
      ['Heavy feet land hardest on caltrops.', 'Think about what never touches the floor.'],
      ['More HP only means more to cut.', 'Think about what never touches the floor.'],
    ],
    prize: 'kite-feather',
    reminder: [
      'Lead with your best answer and switch with purpose.',
      'Her walls are soft against special moves.',
    ],
  },
  {
    hallKey: 'electric',
    areaId: 'canal-hall',
    speaker: 'Lamp steward',
    lesson: [
      ['Voss never lets you move first.', 'He paralyses you and sinks your Speed with Quicksand.'],
      ['Then Jolt Dash hits before you can act.', 'Every one of his Kindrels is electric.'],
    ],
    question: ['So what do you bring to his hall?'],
    options: ['My fastest Kindrel', 'A terra Kindrel', 'My strongest hitter'],
    right: 1,
    why: [
      ['He slows the fastest just the same.', 'Think about what electricity cannot touch.'],
      ['Right. Electric does nothing to terra.', 'Cure paralysis, and answer priority with priority.'],
      ['It never gets to swing.', 'Think about what electricity cannot touch.'],
    ],
    prize: 'remedy-tonic',
    reminder: ['Cure paralysis fast. Priority moves go first.', 'Electric does nothing to terra.'],
  },
  {
    hallKey: 'poison',
    areaId: 'quarry-hall',
    speaker: 'Chemist’s assistant',
    lesson: [
      ['Fenk wins slowly. Venom grows every turn.', 'Her Kindrels guard and heal while it works.'],
      ['Strike into a guard twice and you only tire.'],
    ],
    question: ['Which of these does poison not touch?'],
    options: ['A grass Kindrel', 'A metal Kindrel', 'A fast Kindrel'],
    right: 1,
    why: [
      ['Grass takes poison like anyone.', 'Think of what does not rust.'],
      ['Right. Metal shrugs off venom, and poison types too.', 'Cure the rest, and set up while she stalls.'],
      ['Speed does not outrun venom.', 'Think of what does not rust.'],
    ],
    prize: 'breath-bead',
    reminder: ['Save stamina. Do not hit a Hold Fast twice.', 'Set up while she heals.'],
  },
  {
    hallKey: 'fighting',
    areaId: 'grainhold-hall',
    speaker: 'Co-op hand',
    lesson: [
      ['Pflug’s first Kindrels slow you down.', 'His last ones brace with Iron Stance, again and again.'],
      ['Let one brace three times and it clears the field.'],
    ],
    question: ['His Kindrel braces. What now?'],
    options: ['Hit it hard right now', 'Brace as well', 'Switch to my wall'],
    right: 0,
    why: [
      ['Right. Hit it while it sets up, or lower its Attack.', 'A burn or a Goad stops it too.'],
      ['Then you both grow, and he grew first.', 'Do not give the set-up turn away.'],
      ['A wall only slows a braced Kindrel.', 'Do not give the set-up turn away.'],
    ],
    prize: 'bark-vest',
    reminder: ['Punish the set-up turn.', 'Stare Down and Gentle Glow lower Attack.'],
  },
  {
    hallKey: 'dark',
    areaId: 'old-quarter-hall',
    speaker: 'Cipher clerk',
    lesson: [
      ['Graue reads you. He switches to whoever resists', 'the move you are about to use.'],
      ['Use your strongest move every time, and he will', 'have the answer waiting.'],
    ],
    question: ['Which move can his switch not dodge?'],
    options: ['My strongest move', 'A move most of his team takes well', 'A status move'],
    right: 1,
    why: [
      ['That is the one he plans for.', 'Look for a move his whole team fears.'],
      ['Right. Coverage beats a switch. Analyse shows his team.', 'Fighting and light hit dark hard.'],
      ['He switches out of status too.', 'Look for a move his whole team fears.'],
    ],
    prize: 'sight-lens',
    reminder: ['Do not be predictable.', 'Analyse his team, then pick moves that hit all of it.'],
  },
  {
    hallKey: 'doubles',
    areaId: 'portwatch-hall',
    speaker: 'Harbour pilot',
    lesson: [
      ['The Marrows fight as one.', 'One guards or calls the rain; the other strikes.'],
      ['Hit the striker and the guard just holds.'],
    ],
    question: ['Which of their pair do you hit first?'],
    options: ['The one striking hardest', 'The one setting up', 'Each one a little'],
    right: 1,
    why: [
      ['The striker hides behind the setter.', 'Take away the help first.'],
      ['Right. Both of yours on the setter, at once.', 'Spread moves hit both of theirs.'],
      ['Spread thin, nothing falls.', 'Take away the help first.'],
    ],
    prize: 'calm-pendant',
    reminder: ['Two on one: focus your fire.', 'Guard on the turn they both swing.'],
  },
  {
    hallKey: 'fire',
    areaId: 'timberfall-hall',
    speaker: 'Ash warden',
    lesson: [
      ['Brand calls the sun. Fire burns half again as hot.', 'Four kilns come first, with no rest between.'],
      ['Most people bring water. Most people lose.'],
    ],
    question: ['What does water do under his sun?'],
    options: ['Puts the fire out', 'Hits half as hard', 'Nothing changes'],
    right: 1,
    why: [
      ['Not under his sun.', 'Think about what the sun does to water.'],
      ['Right. Change the sky with rain or sand,', 'or hit with rock and terra. Ration your stamina.'],
      ['The sun changes plenty.', 'Think about what the sun does to water.'],
    ],
    prize: 'damp-moss',
    reminder: ['Change the sky, or wait out its five turns.', 'Rock and terra do not care about the sun.'],
  },
];

function trialScript(t: HallTrial): EventCmd[] {
  const done = trialFlag(t.hallKey);
  const branches = t.why.map((lines, i) =>
    i === t.right
      ? [say(t.speaker, lines), { cmd: 'give', item: t.prize, count: 1 }, { cmd: 'setFlag', flag: done }]
      : [say(t.speaker, lines)],
  );
  const ask: EventCmd[] = [
    ...t.lesson.map((box) => say(t.speaker, box)),
    { cmd: 'choose', speaker: t.speaker, lines: [...t.question], options: [...t.options], branches },
  ];
  return [ifCmd(done, [say(t.speaker, t.reminder)], ask)];
}

/** The trial stewards as `interact` triggers, one per hall. */
export const IRON_CAPITAL_TRIAL_STEWARDS: readonly TownTrigger[] = IRON_CAPITAL_HALL_TRIALS.map((t) => ({
  id: `ironcap-trial-${t.hallKey}`,
  on: 'interact',
  areaId: t.areaId,
  target: TRIAL_STEWARD_ID,
  region,
  role: 'townsfolk',
  script: trialScript(t),
}));
