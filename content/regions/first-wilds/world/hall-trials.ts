/**
 * The First Wilds hall trials (track LEADERS-first-wilds; owner decision 2026-12-09, "1+2": each
 * hall's trial teaches the counter to its master's plan, and the player wins by understanding).
 *
 * Every hall has a trial keeper by the door (an NPC in the hall's own area file). The keeper
 * explains the master's plan in three short boxes and asks one question about it. The right
 * answer sets the hall's `first-wilds-<town>-trial-read` flag; a wrong one says why and the player
 * may ask again. Once it is set, the keeper repeats the counter in one box. The hall trainers each
 * play one part of the master's plan (`trainers/halls.ts`), so the walk up the carpet is the
 * practice. The keeper never blocks the master: the trial teaches, it does not gate.
 *
 * These are `interact` triggers in the region loader's shape (`content/_lib/townsfolk.ts`,
 * `TownTrigger`); `world/scripts.ts` re-exports them so the loader finds them.
 */
import type { RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { Box, TownTrigger } from '../../../_lib/townsfolk';

const REGION: RegionId = 'first-wilds';

export interface HallTrial {
  /** The hall's town slug (`first-wilds-<town>` is the hall id). */
  town: string;
  /** The hall's area id. */
  area: string;
  keeper: { name: string; x: number; y: number };
  /** The master's plan in three boxes. */
  lesson: readonly [Box, Box, Box];
  question: string;
  options: readonly [string, string, string];
  /** The index of the right answer. */
  answer: 0 | 1 | 2;
  right: Box;
  wrong: Box;
  /** What the keeper says once the trial is read: the counter, in one box. */
  reminder: Box;
}

/** The trial keeper's NPC id in a hall's area. */
export const trialKeeperId = (area: string): string => `${area}-trial-keeper`;
/** Set when the player answers a hall's trial question right. */
export const trialReadFlag = (town: string): string => `first-wilds-${town}-trial-read`;

export const FIRST_WILDS_HALL_TRIALS_DATA: readonly HallTrial[] = [
  {
    town: 'emberroot',
    area: 'emberroot-hall',
    keeper: { name: 'Kiln keeper Brann', x: 10, y: 11 },
    lesson: [
      ['The elder fights slow. His Kindrels burn yours,', 'then hide behind guards and heals.'],
      ['A burn halves physical hits and bites every turn.', 'Fire types never burn.'],
      ['While he guards, your hits are wasted.', 'Use those turns to grow stronger instead.'],
    ],
    question: 'Your best fighter is burned. What now?',
    options: ['Keep hitting hard', 'Cure it with Recover', 'Wait it out'],
    answer: 1,
    right: ['Yes. Recover clears the burn.', 'Special moves ignore it as well.'],
    wrong: ['The burn keeps biting, and your hits stay halved.', 'Cure it with the Recover Call, or switch.'],
    reminder: ['Cure the burn, hit with special moves,', 'and grow while he guards.'],
  },
  {
    town: 'stonecircle',
    area: 'stonecircle-hall',
    keeper: { name: 'Stone counter Ivo', x: 10, y: 11 },
    lesson: [
      ['The elder scatters sharp stones on your side.', 'Every Kindrel you send in gets cut.'],
      ['Her caltrops stack up to three times.', 'Air types and a Kite Feather float over them.'],
      ['So switch less. Lead with a fighter', 'that can knock out her stone-layer first.'],
    ],
    question: 'Three quick switches, or one strong lead?',
    options: ['Three quick switches', 'One strong lead', 'It makes no difference'],
    answer: 1,
    right: ['Right. Every switch pays the stones again.'],
    wrong: ['Count it: each Kindrel sent in is cut again.', 'One strong lead pays once.'],
    reminder: ['Switch less, and strike the stone-layer first.'],
  },
  {
    town: 'mirror-lake',
    area: 'mirror-lake-hall',
    keeper: { name: 'Lake warden Sigrid', x: 10, y: 11 },
    lesson: [
      ['The elder calls a tailwind on her first turn.', 'For four turns her side moves twice as fast.'],
      ['Her heavy hitters are slow.', 'Without the wind, you move first.'],
      ['Guard or Brace through the wind,', 'then strike the one who called it.'],
    ],
    question: 'Her tailwind just rose. What is your best move?',
    options: ['Brace and wait', 'Attack her fastest', 'Switch every turn'],
    answer: 0,
    right: ['Yes. Four turns pass, and then you are faster.'],
    wrong: ['In the wind she moves first and hits twice.', 'Brace or guard, and let the four turns run out.'],
    reminder: ['Count four turns of wind, then strike the caller.'],
  },
  {
    town: 'reedmouth',
    area: 'reedmouth-hall',
    keeper: { name: 'Tide clerk Marit', x: 10, y: 11 },
    lesson: [
      ['The elder opens with rain.', 'In rain, Water hits half again as hard.'],
      ['Rain lasts five turns,', 'and four of his team can call it again.'],
      ['Bring Kindrels that resist Water,', 'or call your own weather over his.'],
    ],
    question: 'It is raining and his ace is out. What helps most?',
    options: ['A Fire attacker', 'Your own sun or sand', 'Your fastest Kindrel'],
    answer: 1,
    right: ['Yes. New weather washes his rain away.'],
    wrong: ['His rain keeps his Water strong, and Fire weak.', 'Replace the weather, or outlast it.'],
    reminder: ['Resist Water, replace his rain, or outlast five turns.'],
  },
  {
    town: 'rootgather',
    area: 'rootgather-hall',
    keeper: { name: 'Grove warden Teo', x: 10, y: 11 },
    lesson: [
      ['The elder screens and sleeps your team,', 'so that one of hers can grow stronger.'],
      ['Each turn it grows,', 'it gets harder to stop.'],
      ['In doubles, both of yours strike the grower', 'the turn it starts. Ignore the screens.'],
    ],
    question: 'Her grower raises its Attack. Who do you hit?',
    options: ['The screen-setter', 'The grower, with both', 'Whoever is weakest'],
    answer: 1,
    right: ['Yes. Stop it before it is ready.'],
    wrong: ['The screens fade on their own. The grower does not.', 'Both of you, on the grower.'],
    reminder: ['Both of you strike the grower the turn it starts.'],
  },
];

const say = (speaker: string, box: Box): EventCmd => ({ cmd: 'say', speaker, lines: [...box] });

function trialScript(t: HallTrial): EventCmd[] {
  const who = t.keeper.name;
  const flag = trialReadFlag(t.town);
  const branches = t.options.map((_, i) =>
    i === t.answer ? [say(who, t.right), { cmd: 'setFlag', flag }] : [say(who, t.wrong)],
  );
  // `then` is passed through a variable: a literal `then:` key reads as a thenable to the linter.
  const then = [say(who, t.reminder)];
  return [
    {
      cmd: 'if',
      when: flag,
      then,
      else: [
        ...t.lesson.map((b) => say(who, b)),
        { cmd: 'choose', speaker: who, lines: [t.question], options: [...t.options], branches },
      ],
    },
  ];
}

/** The trial keepers' `interact` triggers, one per hall. */
export const FIRST_WILDS_HALL_TRIALS: readonly TownTrigger[] = FIRST_WILDS_HALL_TRIALS_DATA.map((t) => ({
  id: `${t.area}-trial`,
  on: 'interact',
  areaId: t.area,
  target: trialKeeperId(t.area),
  region: REGION,
  role: 'townsfolk',
  script: trialScript(t),
}));
