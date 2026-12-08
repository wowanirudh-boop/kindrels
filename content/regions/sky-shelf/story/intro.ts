/**
 * The Sky Shelf intro (track ENTRY-sky-shelf): plays once, the first time the player steps into
 * Tethergreen, the gate village the university's arch leads into. A short title card on a fade,
 * then the gate warden walks over and, in five boxes, says what the Shelf is like, the trouble
 * (the islands are sinking: the hook of "The Lift", spine.ts), where the healer is, where the
 * first hall is and what to train for, and the first goal. The flag keeps it to one showing.
 *
 * It is not one of the spine's scenes (those are the story track's five beats and play at the
 * hooks in `world/scripts.ts`); `skyShelfStoryTriggers` adds it as its own `enterArea` trigger.
 */
import type { EventCmd } from '../../../../src/contracts/story';

/** Set when the intro has played to its end. */
export const SKY_SHELF_INTRO_FLAG = 'sky-shelf-intro-seen';
/** Where the intro plays: the gate village (`SKY_SHELF_GATE_VILLAGE`). */
export const SKY_SHELF_INTRO_AREA = 'tethergreen';
/** The greeter: the gate warden standing by the arch (an NPC of the village). */
export const SKY_SHELF_GREETER = { id: 'gate-warden', name: 'Warden Bryn' } as const;

/**
 * The title card: the region's name and one line of flavour. The name goes in the box's name
 * slot, so it reads as a heading over the line (the box runs a box's lines together).
 */
export const SKY_SHELF_TITLE_CARD = {
  title: 'Sky Shelf',
  line: 'Meadow islands, held up in the sky by old Astra stone.',
} as const;

/** The greeter's boxes, in order (at most two short lines each). */
export const SKY_SHELF_GREETING: readonly (readonly string[])[] = [
  [
    'Welcome to the Sky Shelf! I’m Bryn, a Lift Warden.',
    'Meadow islands up here, joined by gondolas and wind lifts.',
  ],
  [
    'Trouble is, the islands are sinking. Faster every month.',
    'Chief Corrigan wants to know why. So do we all.',
  ],
  [
    'Tired Kindrels? The healer is in the red-roofed house,',
    'a few steps east along this path. Rest is free.',
  ],
  [
    'The first hall is Starstone Hall, in Anchorrest. Astra types.',
    'Metal, Dark and Fighting moves hit them hard.',
  ],
  [
    'Head east to Anchorrest and meet Chief Corrigan.',
    'Wild Kindrels live in Meadow Steps, just past the town.',
  ],
];

/** The intro as one world script (it ends by setting the flag). */
export function skyShelfIntroScript(): EventCmd[] {
  return [
    { cmd: 'fade', to: 'out', ms: 300 },
    { cmd: 'say', speaker: SKY_SHELF_TITLE_CARD.title, lines: [SKY_SHELF_TITLE_CARD.line] },
    { cmd: 'fade', to: 'in', ms: 500 },
    // The warden walks from her post to the arch and faces the newcomer.
    { cmd: 'moveActor', actor: SKY_SHELF_GREETER.id, path: ['down', 'down', 'left', 'left'] },
    { cmd: 'face', actor: SKY_SHELF_GREETER.id, dir: 'left' },
    { cmd: 'face', actor: 'player', dir: 'right' },
    ...SKY_SHELF_GREETING.map(
      (lines): EventCmd => ({ cmd: 'say', speaker: SKY_SHELF_GREETER.name, lines: [...lines] }),
    ),
    { cmd: 'setFlag', flag: SKY_SHELF_INTRO_FLAG },
  ];
}
