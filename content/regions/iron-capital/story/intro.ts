/**
 * The Iron Capital's region intro (track ENTRY-iron-capital): plays once, the first time the
 * player walks in through the hub arch to Cinder Gate. A short fade with the region's name and
 * one line of flavour, then Greeter Wren walks over and says, in four short boxes, what the city
 * is like, what the trouble is (the Ministry's Kindrel lottery, the spine's hook), where the
 * healer is and where the first hall is and what it uses. It ends on one clear first goal.
 *
 * Kept apart from the spine (`spine.ts`) on purpose: it needs no other region's flag, so it also
 * plays for a player who arrives before Sky Shelf's handoff, and it never changes the scene order.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';

/** Set when the intro has played to its end. */
export const IRON_CAPITAL_INTRO_FLAG = 'iron-capital-intro-seen';

/** The greeter's NPC id in `cinder-gate` and the name her boxes show. */
export const IRON_CAPITAL_GREETER = { id: 'gate-greeter', name: 'Greeter Wren' } as const;

/** The intro's first goal, also shown as its own box at the end. */
export const IRON_CAPITAL_FIRST_GOAL = 'Goal: walk east into Foundry Ward. Its hall trains metal types.';

const say = (speaker: string | undefined, ...lines: string[]): EventCmd =>
  speaker === undefined ? { cmd: 'say', lines } : { cmd: 'say', speaker, lines };

/** The greeter's four boxes (at most two lines each). */
export const IRON_CAPITAL_GREETER_BOXES: readonly (readonly string[])[] = [
  [
    'Welcome to the Iron Capital! I’m Wren. I meet everyone off the lift.',
    'It’s forges, canals and trains here. Hot underfoot, cold up north.',
  ],
  [
    'There’s trouble, though. The Ministry runs a lottery for Kindrels.',
    'On draw night, the Kindrels it names are taken to the depots.',
  ],
  [
    'Tired team? The healer is at the clinic counter, just north of here.',
    'It’s free. The shop is across the street.',
  ],
  [
    'The first hall is in Foundry Ward, straight east. It uses metal types.',
    'Bring fire, fighting or terra moves. Catch more on Smelter Road, north of it.',
  ],
];

export const IRON_CAPITAL_INTRO_SCRIPT: readonly EventCmd[] = [
  // The title card: the region's name and one line of flavour on a dark screen.
  { cmd: 'fade', to: 'out', ms: 400 },
  say(undefined, 'IRON CAPITAL', 'Forges that never go out, and trains that are never late.'),
  { cmd: 'fade', to: 'in', ms: 400 },
  // The greeter walks over from her post by the clinic and meets the player at the gate.
  { cmd: 'moveActor', actor: IRON_CAPITAL_GREETER.id, path: ['down', 'down', 'down', 'left', 'left'] },
  { cmd: 'face', actor: IRON_CAPITAL_GREETER.id, dir: 'left' },
  { cmd: 'face', actor: 'player', dir: 'right' },
  ...IRON_CAPITAL_GREETER_BOXES.map((b) => say(IRON_CAPITAL_GREETER.name, ...b)),
  say(undefined, IRON_CAPITAL_FIRST_GOAL),
  { cmd: 'setFlag', flag: IRON_CAPITAL_INTRO_FLAG },
];

/** The intro as a world trigger (the shape of the script engine's `TriggerDef`). */
export interface IronCapitalIntroTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: 'iron-capital';
  when: FlagExpr;
  script: readonly EventCmd[];
}

export const IRON_CAPITAL_INTRO: IronCapitalIntroTrigger = {
  id: 'iron-capital-intro',
  on: 'enterArea',
  areaId: 'cinder-gate',
  region: 'iron-capital',
  when: `!${IRON_CAPITAL_INTRO_FLAG}`,
  script: IRON_CAPITAL_INTRO_SCRIPT,
};
