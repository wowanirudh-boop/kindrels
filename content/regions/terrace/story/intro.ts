/**
 * The Terrace Highlands intro (track ENTRY-terrace): the first time the player enters
 * Barleygate, the gate village, the screen fades to a title card with the region's name and one
 * line of flavour, and the gatewarden walks over and says, in six short boxes, what the region is
 * like, what trouble is going on (the spine's hook: the rising glacier lake and the warm air from
 * the ice caves), where the healer is, where the first hall is and what to train for, and gives
 * the first goal. It runs once: the flag is set before the first box, so leaving mid-way does not
 * replay it.
 *
 * It is a world trigger, not a story scene: the title card needs the world's `fade` command and
 * the greeter's walk needs `moveActor`, which the story engine does not read. It reads and sets
 * only its own `terrace-` flag, and names no other region.
 */
import type { EventCmd } from '../../../../src/contracts/story';

/** Set when the intro has played. */
export const TERRACE_INTRO_FLAG = 'terrace-intro-seen';

/** The gate village, where the intro plays. */
export const TERRACE_INTRO_AREA = 'barleygate';

/** The greeter NPC in Barleygate (its object id). */
export const TERRACE_GREETER = 'gate-greeter';

/** The greeter's name on the dialogue box. */
export const TERRACE_GREETER_NAME = 'Gatewarden Pell';

/** The title card: the region's name and one line of flavour (one line: the box joins lines). */
export const TERRACE_TITLE_CARD: readonly string[] = [
  'The Terrace Highlands: barley on every step, snow on every peak.',
];

/** The greeter's boxes, in order (at most two short lines each). */
export const TERRACE_INTRO_BOXES: readonly (readonly string[])[] = [
  [
    'Welcome to Barleygate, the gate to the Terrace Highlands!',
    'Farms on mountain steps, all the way up to the snow.',
  ],
  ['Odd year, though. The glacier lake keeps rising,', 'and warm air drifts down from the ice caves.'],
  ['The keepers at Mistcloister may know why.', 'That’s a climb for later.'],
  ['Tired Kindrels? The healer is in the mending house,', 'the red roof right by the gate. Rest is free.'],
  ['Wild Kindrels live in the barley fields past Stepvale.', 'Catch a Fire or Fighting type there.'],
  ['First goal: head east to Stepvale. Its hall tests stamina', 'against Grass and Normal types. Good luck!'],
];

const say = (lines: readonly string[], speaker?: string): EventCmd =>
  speaker ? { cmd: 'say', speaker, lines: [...lines] } : { cmd: 'say', lines: [...lines] };

/** The intro's script, as the world's interpreter runs it. */
export function terraceIntroScript(): EventCmd[] {
  return [
    { cmd: 'setFlag', flag: TERRACE_INTRO_FLAG },
    // The title card, on a dark screen.
    { cmd: 'fade', to: 'out', ms: 350 },
    say(TERRACE_TITLE_CARD),
    { cmd: 'fade', to: 'in', ms: 350 },
    // The greeter steps onto the road beside the gate and turns to the player.
    { cmd: 'moveActor', actor: TERRACE_GREETER, path: ['down', 'left', 'left'] },
    { cmd: 'face', actor: TERRACE_GREETER, dir: 'left' },
    { cmd: 'face', actor: 'player', dir: 'right' },
    ...TERRACE_INTRO_BOXES.map((b) => say(b, TERRACE_GREETER_NAME)),
    // Back to the post by the town sign.
    { cmd: 'moveActor', actor: TERRACE_GREETER, path: ['right', 'right', 'up'] },
    { cmd: 'face', actor: TERRACE_GREETER, dir: 'left' },
  ];
}

/** The intro as a world trigger, in the shape of the script engine's `TriggerDef`. */
export function terraceIntroTrigger() {
  return {
    id: 'story-terrace-intro',
    region: 'terrace' as const,
    on: 'enterArea' as const,
    areaId: TERRACE_INTRO_AREA,
    when: `!${TERRACE_INTRO_FLAG}`,
    script: terraceIntroScript(),
  };
}
