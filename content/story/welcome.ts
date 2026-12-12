/**
 * The regional welcome (owner direction v0.63, "a starter in every region"; track STARTERS-CORE).
 * The first time the player arrives in a region, in its friendly first town and after the
 * region's own intro, the local guide offers the region's ten first partners, runs a short
 * practice catch, gives five Field Orbs and points to the store, the mending house and the
 * first hall. Later visits skip it.
 *
 * The words live here; the game plays them (src/game/slice/welcome.ts). Lines follow
 * planning/guides/dialogue.md: one idea a box, plain words, at most two short lines. The whole
 * welcome is at most about twelve boxes. No line names another region.
 */
import type { RegionId } from '../../src/contracts/ids';

/**
 * Each region's guide: the greeter its intro already uses (tracks ENTRY-<region>), so the same
 * person who welcomed the player goes on to offer the partners.
 */
export const REGION_GUIDES: Readonly<Record<RegionId, string>> = {
  tidewater: 'Wren Alder',
  terrace: 'Gatewarden Pell',
  starwell: 'Gate warden',
  fjord: 'Gatekeeper Brenna',
  canopy: 'Ranger Oriel Fenn',
  'sky-shelf': 'Warden Bryn',
  'iron-capital': 'Greeter Wren',
  'first-wilds': 'Gate warden Odile',
};

/** How many Field Orbs the guide gives. */
export const WELCOME_ORBS = 5;

/** The welcome's boxes. `{…}` parts are filled in by the game. */
export const WELCOME = {
  /** Before the offer: a first-ever partner, or one more for a seasoned student. */
  offerFirst: [
    'One more thing. Every new student gets a partner here.',
    'Ten young Kindrels from these parts want to meet you.',
  ],
  offerAgain: (region: string) => [
    `One more thing. Your partners are welcome, but our halls`,
    `only take Kindrels caught in the ${region}. Ten locals want to meet you.`,
  ],
  /** The question above the starter cards. */
  prompt: 'Choose your partner. Scroll to see all ten.',
  /** After the pick. */
  joined: (name: string, region: string) => [
    `${name} chose you back. It counts as caught here,`,
    `so it may battle in the ${region} halls.`,
  ],
  /** When a full party sends the partner to storage. */
  stored: (name: string) => [`Your party is full, so ${name} went to storage.`, 'Swap it in from the menu.'],
  /** The practice catch. */
  practiceAsk: 'A wild one is napping by the gate. Want to practise catching it?',
  practiceOptions: ['Let’s do it!', 'I know how already'],
  practiceHow: [
    'Weaken it with a move first, then focus an orb’s light beam while it’s tired.',
    'Use my orbs for this. Keep yours for the road.',
  ],
  practiceCaught: ['You caught it! That’s all there is to it.'],
  practiceRetry: 'It got away. Here, more orbs, and your partner is rested. Again?',
  practiceRetryOptions: ['Try again', 'That’s enough'],
  practiceLost: ['Your partner needed a rest. There, all better.'],
  practiceSkip: ['Fair enough. Wild ones hide in tall grass everywhere.'],
  practiceGone: ['Huh, it wandered off. You’ll find plenty in the grass.'],
  /** The gift and the store. */
  gift: (n: number) => [`Here, ${n} Field Orbs for the road.`, 'The store with the blue roof sells more.'],
  /** The mending house. */
  mending: [
    'Hurt Kindrels? The mending house with the red roof',
    'heals them for free. Rest there before a hall.',
  ],
  /** The first goal. */
  goal: (hall: string, type: string | undefined) =>
    type
      ? [`Your first goal: win the crest at ${hall}.`, `Its master uses ${type} types. Good luck!`]
      : [`Your first goal: win the crest at ${hall}.`, 'Catch a few locals on the way. Good luck!'],
  goalNoHall: ['Your first goal: explore, and catch a few locals.', 'Good luck!'],
} as const;
