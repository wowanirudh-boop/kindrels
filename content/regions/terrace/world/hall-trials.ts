/**
 * The Terrace hall trials (track LEADERS-terrace; owner decision 2026-12-09): each hall teaches
 * the counter to its master's plan (planning/leaders-terrace/PLAN.md).
 *
 * - **Standing weather** (`TERRACE_HALL_WEATHER`): three halls hold a weather over the whole
 *   floor (a climate zone in the hall's area), so every battle inside is fought in it.
 * - **The trial keeper** (`TERRACE_HALL_TRIALS`): a person by each hall's door explains the
 *   master's plan and asks what the player would do. The right answer earns a held item that
 *   supports the counter; a wrong one explains why and lets the player ask again.
 * - **The juniors** (`../trainers/halls.ts`) each show one piece of the master's plan.
 *
 * `world/scripts.ts` re-exports the triggers, so the region loader picks them up.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { FieldWeather } from '../../../../src/contracts/world';
import type { InteractTrigger } from '../../../hub/world/scripts';

const region: RegionId = 'terrace';

/**
 * Each hall's standing weather, by hall id: the hall's area holds it as a climate zone over the
 * whole floor, so every battle inside (juniors and master) is fought in it.
 */
export const TERRACE_HALL_WEATHER: Readonly<Record<string, FieldWeather>> = {
  'terrace-icefall': 'snow',
  'terrace-ropehang': 'wind',
  'terrace-cinder': 'heat',
};

/** The trial keeper's object id in every hall area, and where it stands. */
export const TRIAL_KEEPER_ID = 'trial-keeper';
export const TRIAL_KEEPER_SPOT = { x: 10, y: 11, facing: 'left' } as const;

/** Text boxes of at most two lines. */
type Box = readonly string[];

interface Trial {
  slug: string;
  speaker: string;
  /** The hall rule and the master's plan. */
  intro: readonly Box[];
  question: Box;
  options: readonly string[];
  /** The index of the right answer. */
  right: number;
  /** Why the right answer works: the counter. */
  why: readonly Box[];
  reward: string;
  rewardBox: Box;
  /** What a wrong answer leads to. */
  wrong: Box;
  /** Said once the trial is passed. */
  recap: Box;
}

const TRIALS: readonly Trial[] = [
  {
    slug: 'stepvale',
    speaker: 'Steward Brann',
    intro: [
      [
        'Marta fights the way a farmer waits out a storm.',
        'Her Kindrels heal, lull you to sleep and sap your strength.',
      ],
      ['A slow team only wins if you let the fight drag on.'],
    ],
    question: ['Her Kindrel has just healed back to full. What do you do?'],
    options: ['Hit what it is weak to', 'Keep using the same move', 'Wait and heal too'],
    right: 0,
    why: [
      [
        'Yes. One hit that beats her healing is worth three that do not.',
        'If your Kindrel falls asleep, wake it with Recover.',
      ],
      ['A Kindrel whose Attack was lowered can switch out to shake it off.'],
    ],
    reward: 'bell-earring',
    rewardBox: ['Take this Bell Earring. Its holder never falls asleep.'],
    wrong: [
      'Then she heals again, and again, and your stamina runs out first.',
      'Think about what her Kindrels are weak to, and ask me again.',
    ],
    recap: ['Hit hard where it hurts, switch off lowered stats, and wake up fast.'],
  },
  {
    slug: 'mistcloister',
    speaker: 'Brother Ilan',
    intro: [
      [
        'Master Vane’s Kindrels breathe in before they strike.',
        'Each breath raises their power. After two, they sweep.',
      ],
    ],
    question: ['Her Kindrel has raised its Attack twice. What now?'],
    options: ['Knock it out or cripple it', 'Raise my own Attack too', 'Send in my weakest Kindrel'],
    right: 0,
    why: [
      [
        'Right. A raised Kindrel must fall before it acts again.',
        'A fast hit it is weak to, a priority move or a status will do.',
      ],
      ['Use Analyse early, and you will see the breath coming.'],
    ],
    reward: 'sight-lens',
    rewardBox: ['Take this Sight Lens. The deciding blow must not miss.'],
    wrong: [
      'Then it strikes first with double power, and keeps going.',
      'Sit with it a while, and come back.',
    ],
    recap: ['Strike before the second breath. That is the whole lesson.'],
  },
  {
    slug: 'icefall',
    speaker: 'Guide Sanna',
    intro: [
      [
        'Snow falls in this hall all year. Ice Kindrels stand firm in it.',
        'Ruta scatters shards and threads that bite whoever comes in.',
      ],
    ],
    question: ['Shards lie on your side of the floor.', 'Do you switch to a better matchup?'],
    options: ['Only if it wins the fight', 'Yes, every time', 'Never, whatever happens'],
    right: 0,
    why: [
      [
        'Good. Every switch costs health now, so make each one count.',
        'Knock out the one who scatters the shards first.',
      ],
      ['Special moves and fire, fighting, rock or metal hits break the ice.'],
    ],
    reward: 'kite-feather',
    rewardBox: ['Take this Kite Feather. Its holder floats over threads on the floor.'],
    wrong: [
      'Then the shards nick you on every switch until nothing is left.',
      'Think it over, and ask me again.',
    ],
    recap: ['Mind your footing: fewer switches, and the shard thrower first.'],
  },
  {
    slug: 'ropehang',
    speaker: 'Rigger Tamsin',
    intro: [
      [
        'Wind blows through this hall, and air Kindrels ride it.',
        'Wil calls a tailwind: his pair moves first for four turns.',
      ],
    ],
    question: ['Their tailwind is up for four turns. What is your plan?'],
    options: ['Guard and wait it out', 'Attack the stronger foe', 'Switch every turn'],
    right: 0,
    why: [
      [
        'Yes. Hold Fast or Brace through the wind, then strike back.',
        'Slow them with Speed drops, and take out the wind caller first.',
      ],
      ['Electric, ice and rock moves hit air Kindrels hard.'],
    ],
    reward: 'breath-bead',
    rewardBox: ['Take this Breath Bead. Guarding is tiring work.'],
    wrong: [
      'Then they hit you twice before you move. The wind decides.',
      'Count the turns, and ask me again.',
    ],
    recap: ['Four turns of wind. Guard, slow them, then strike.'],
  },
  {
    slug: 'cinder',
    speaker: 'Smith Garro',
    intro: [
      [
        'The forge heat never leaves this hall. Fire burns half again as hot.',
        'Water fizzles to half power in here. Hesper knows it.',
      ],
    ],
    question: ['Your water Kindrel’s best move is halved here.', 'Who do you lead with?'],
    options: ['A rock or terra Kindrel', 'My water Kindrel anyway', 'A grass Kindrel'],
    right: 0,
    why: [
      [
        'Right. Rock and terra shrug off fire and hit it hard.',
        'Rain Chant cools the hall for five turns, if you have it.',
      ],
      ['Strike the one who calls the sun first, or the heat comes back.'],
    ],
    reward: 'damp-moss',
    rewardBox: ['Take this Damp Moss. Its holder cannot be burned.'],
    wrong: [
      'Then the heat wins that trade. Fire is at its strongest in here.',
      'Think about what fire cannot hurt, and come back.',
    ],
    recap: ['In the heat: rock and terra first, and mind the burns.'],
  },
  {
    slug: 'saltstair',
    speaker: 'Clerk Merel',
    intro: [
      [
        'Master Vasque switches the moment you show your best move.',
        'His Kindrels cover for each other. Chase him and you tire first.',
      ],
    ],
    question: ['He switched to a Kindrel that resists your move.', 'Do you switch too?'],
    options: ['Use a move that hits both', 'Switch to counter him', 'Use the same move again'],
    right: 0,
    why: [
      [
        'Yes. A move that hits both of his choices wins the guessing game.',
        'Analyse shows what he keeps at the back.',
      ],
      ['When he switches, that is your free turn to raise a stat.'],
    ],
    reward: 'thrift-knot',
    rewardBox: ['Take this Thrift Knot. Your moves will cost less stamina.'],
    wrong: ['Then he switches again, and you pay twice. He enjoys that.', 'Think it over, and ask me again.'],
    recap: ['Do not chase his switches. Hit what he cannot dodge.'],
  },
];

/** The flag set when the player passes a hall's trial. */
export const trialPassedFlag = (slug: string): string => `terrace-trial-${slug}-passed`;

const say = (speaker: string, lines: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...lines] });
/** An `if` command (shorthand `then`: a `then:` key reads as a thenable to the linter). */
const ifCmd = (when: string, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

function trialScript(t: Trial): readonly EventCmd[] {
  const flag = trialPassedFlag(t.slug);
  const branches = t.options.map((_, i) =>
    i === t.right
      ? [
          ...t.why.map((b) => say(t.speaker, b)),
          say(t.speaker, t.rewardBox),
          { cmd: 'give', item: t.reward },
          { cmd: 'setFlag', flag },
        ]
      : [say(t.speaker, t.wrong)],
  );
  return [
    ifCmd(
      flag,
      [say(t.speaker, t.recap)],
      [
        ...t.intro.map((b) => say(t.speaker, b)),
        { cmd: 'choose', speaker: t.speaker, lines: [...t.question], options: [...t.options], branches },
      ],
    ),
  ];
}

/** The six trial keepers, one per hall, as interact triggers on `TRIAL_KEEPER_ID`. */
export const TERRACE_HALL_TRIALS: readonly InteractTrigger[] = TRIALS.map((t) => ({
  id: `terrace-trial-${t.slug}`,
  on: 'interact',
  areaId: `${t.slug}-hall`,
  target: TRIAL_KEEPER_ID,
  region,
  script: trialScript(t),
}));

/** The trials' data, for the tests: hall slug, reward item and the right answer. */
export const TERRACE_TRIAL_FACTS = TRIALS.map((t) => ({
  slug: t.slug,
  reward: t.reward,
  right: t.options[t.right] as string,
}));
