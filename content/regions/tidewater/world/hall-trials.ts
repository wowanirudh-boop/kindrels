/**
 * The Tidewater hall trials (track LEADERS-tidewater; owner decision 2026-12-09 "1+2": each hall's
 * trial teaches the counter to its master's game plan). Every hall has a trial guide inside the
 * door. The guide explains the master's plan, asks the player how to beat it, and explains the
 * answer either way; a right answer sets the hall's trial flag. The hall trainers are the
 * mini-battles: each shows one piece of the master's plan (`../trainers/halls.ts`), and their
 * lines after a battle name the counter again.
 *
 * Trials never block the hall (no grinding, no gate): a player who already knows the answer
 * walks past. The plans and counters are in `planning/leaders-tidewater/PLAN.md`.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import type { InteractTrigger } from '../../../hub/world/scripts';

/** Where each hall's trial guide stands: inside the door, to the right of the aisle. */
export const TRIAL_GUIDE_TILE = { x: 11, y: 11 } as const;
/** The guide's object id in every hall area. */
export const TRIAL_GUIDE_ID = 'trial-guide';

/** The flag a passed trial sets. */
export const trialPassed = (areaId: string): string => `tidewater-trial-${areaId}-passed`;

export interface HallTrial {
  /** The hall's area. */
  areaId: string;
  /** The trial's name, as the guide says it. */
  name: string;
  speaker: string;
  /** What the master does, in one or two boxes. */
  lesson: readonly (readonly string[])[];
  question: string;
  /** Three answers; `right` is the index of the counter. */
  options: readonly [string, string, string];
  right: 0 | 1 | 2;
  /** Said after the right answer. */
  why: readonly string[];
  /** Said after a wrong answer (the hint, not the answer). */
  hint: readonly string[];
  /** Said once the trial is passed. */
  reminder: readonly string[];
}

/** The six trials, in hall order. */
export const TIDEWATER_HALL_TRIALS: readonly HallTrial[] = [
  {
    areaId: 'stiltmoor-hall',
    name: 'the tide gauge',
    speaker: 'Tide gauge keeper',
    lesson: [
      ['Nell fights on the tide.', 'Her Kindrels pull yours down until hers move first.'],
      ['Every pull lowers Speed one step.', 'Lio and Mags will show you.'],
    ],
    question: 'Your Kindrel has been slowed twice. What washes the pull away?',
    options: ['Attack harder', 'Switch it out', 'Wait a turn'],
    right: 1,
    why: ['Right. A Kindrel that leaves the field drops every lowered stat.', 'Come back in fresh.'],
    hint: ['The pull stays while your Kindrel stays.', 'Think about who is standing in the water.'],
    reminder: ['Slowed? Switch out, and the tide lets go.'],
  },
  {
    areaId: 'upriver-mill-hall',
    name: 'the millrace',
    speaker: 'Millrace keeper',
    lesson: [
      ['The Vanes battle in pairs.', 'One Kindrel holds fast while its partner strikes.'],
      ['Hit the guarding one and you hit a wall, twice.'],
    ],
    question: 'One foe is guarding, the other is attacking. Where do your two attacks go?',
    options: ['Both on the guard', 'Both on the attacker', 'One each, at random'],
    right: 1,
    why: ['Yes. A guard only covers itself.', 'Put both hits on the partner who is not guarding.'],
    hint: ['A guard blocks every hit aimed at it.', 'Which of the two can you actually hurt this turn?'],
    reminder: ['Watch for the guard, and aim at its partner.'],
  },
  {
    areaId: 'lantern-market-hall',
    name: 'the barge board',
    speaker: 'Barge pilot',
    lesson: [
      ['Jory’s sparks are fast and hit hard.', 'Stay in front of them and you lose the race.'],
      ['The answer is a Kindrel the sparks cannot hurt.'],
    ],
    question: 'An Electric attack is about to hit your Water Kindrel. What do you do?',
    options: ['Switch to a Terra Kindrel', 'Use your strongest move', 'Rest'],
    right: 0,
    why: ['Right. Terra Kindrels shrug off Electric moves.', 'Switch in, take nothing, then hit back.'],
    hint: ['Sparks love water.', 'Who on your team would not even feel them?'],
    reminder: ['Sparks coming? Bring in a Kindrel they cannot hurt.'],
  },
  {
    areaId: 'saltreach-hall',
    name: 'the salt pans',
    speaker: 'Pan warden',
    lesson: [
      ['Hesper is patient.', 'Her Kindrels poison yours, then hold fast while it works.'],
      ['Her guard is ready for your big move.', 'Poison does the rest.'],
    ],
    question: 'Your Kindrel is poisoned and its big move keeps hitting a guard. What helps most?',
    options: ['Keep using the big move', 'Call Recover, then vary your moves', 'Switch every turn'],
    right: 1,
    why: ['Yes. Recover clears the poison.', 'A cheaper move into a guard wastes less stamina.'],
    hint: ['Poison does not stop by itself.', 'Which Call clears a status?'],
    reminder: ['Poisoned? Recover. Guarded? Save the big move for the next turn.'],
  },
  {
    areaId: 'headwater-hall',
    name: 'the weir sluice',
    speaker: 'Sluice keeper',
    lesson: [
      ['Tobin stops the river.', 'Every Kindrel of his guards, and lowers your Attack.'],
      ['He wins when you run out of stamina hitting ice.'],
    ],
    question: 'Your stamina is low and his Kindrel just guarded. What now?',
    options: ['Strongest move again', 'Rally, or a cheap move', 'Give up the turn to Rest'],
    right: 1,
    why: [
      'Right. Pace yourself: he cannot guard every turn.',
      'Rally refills stamina; a cheap move tests the guard.',
    ],
    hint: ['A guard costs him a turn too.', 'Which choice keeps your stamina for when the guard drops?'],
    reminder: ['Pace your stamina. The weir opens between guards.'],
  },
  {
    areaId: 'cinderfen-hall',
    name: 'the steam valve',
    speaker: 'Valve keeper',
    lesson: [
      ['Sable lets the pressure build.', 'Her first Kindrels lower your Attack and aim.'],
      ['Then one of hers raises its Attack and boils over.'],
    ],
    question: 'A foe Kindrel just raised its Attack. When do you hit it?',
    options: ['Now, as hard as you can', 'After it attacks once', 'Only once it is low'],
    right: 0,
    why: ['Yes. Every turn you wait, it gets stronger.', 'And if your Attack was lowered, switch first.'],
    hint: ['It raised its Attack once. What will it do next turn?'],
    reminder: ['Something getting stronger? Hit it now.'],
  },
];

const say = (speaker: string, lines: readonly string[]): EventCmd => ({
  cmd: 'say',
  speaker,
  lines: [...lines],
});

/** An `if` command (shorthand `then`: a `then:` key reads as a thenable to the linter). */
const ifCmd = (when: string, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

function trialScript(t: HallTrial): EventCmd[] {
  const flag = trialPassed(t.areaId);
  const branches = t.options.map((_, i) =>
    i === t.right ? [say(t.speaker, t.why), { cmd: 'setFlag', flag }] : [say(t.speaker, t.hint)],
  );
  return [
    ifCmd(
      flag,
      [say(t.speaker, t.reminder)],
      [
        say(t.speaker, [`Welcome to ${t.name}.`]),
        ...t.lesson.map((box) => say(t.speaker, box)),
        { cmd: 'choose', speaker: t.speaker, lines: [t.question], options: [...t.options], branches },
      ],
    ),
  ];
}

/** The trial guides' scripts, one per hall (registered in `./scripts.ts`). */
export const TIDEWATER_TRIAL_TRIGGERS: readonly InteractTrigger[] = TIDEWATER_HALL_TRIALS.map((t) => ({
  id: `${t.areaId}-trial`,
  on: 'interact',
  areaId: t.areaId,
  target: TRIAL_GUIDE_ID,
  region: 'tidewater',
  script: trialScript(t),
}));
