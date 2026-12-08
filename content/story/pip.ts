/**
 * The personal thread (track STORY2): Pip, Professor Ashdown's own partner, whom the player meets
 * in the first minute of chapter 0. Right after chapter 0, Nadia runs up: Pip woke up not knowing
 * the professor, and a glowing shard of star stone lay in its bed. Someone forced Pip's spark
 * (bible §2, "Manipulation": forced change is strong, brittle and blank). Pip is a one-stage
 * Kindrel, so its body could not change; its memory went blank instead.
 *
 * It ties the player to the global story from the first minutes, and it gives every region a
 * small beat, so a new player always knows the "why":
 *
 * - each standard region: right after the region's second story scene, a letter from the
 *   professor (how Pip is doing, by the number of regions done, so it reads right in any order)
 *   and one local person who knows something about star stone or forced change;
 * - Sky Shelf: Theo finds Pip's kind of blankness in the academy's labs;
 * - Iron Capital: Kasimir finds the line in the Ministry's records that paid for the test;
 * - First Wilds: the professor comes into the field with Pip, and Pip chooses her again.
 *
 * Standard-region beats read only their own region's flags, the hub's opening flag and
 * `story-count` (bible §1 rule 1), and no line names another region.
 */
import type { EventCmd, StoryScene } from '../../src/contracts/story';
import { ask, STORY_COUNT, say, scene, setFlag, when } from './hub/script';
import {
  emote,
  enter,
  fadeIn,
  fadeOut,
  hideKindrel,
  leave,
  panBack,
  panTo,
  pause,
  showKindrel,
} from './stage';

const N = 'narrator';

/** Ashdown's partner (the form chapter 0 shows). */
export const PIP_FORM = 'aurapuff';
export const PIP_NAME = 'Pip';

/** The opening scene, and the flag the story runtime sets when it has played. */
export const PIP_OPENING_ID = 'hub-pip-opening';
export const PIP_OPENING_SEEN = `${PIP_OPENING_ID}-seen`;
/** Set by the opening itself (the hook's goal: look for star stone out there). */
export const PIP_HOOK_FLAG = 'hub-pip-hook';
/** Set when chapter 0's last scene has played in the world. */
export const CHAPTER_0_PLAYED = 'hub-chapter-0-departure-seen';
/** The campus NPC the opening turns to. */
const ASHDOWN_NPC = 'campus-ashdown';

/** The opening: after chapter 0, before the first trip (≈10 boxes). */
/**
 * Gated on chapter 0's last scene having played, not only on its flag: test starts and
 * generated saves that skip chapter 0 set `hub-chapter-0-done` alone, and skip this too.
 */
const opening = scene(PIP_OPENING_ID, 'hub', `hub-chapter-0-done && ${CHAPTER_0_PLAYED}`, [
  emote('player', '!'),
  enter('nadia', 'down', 5),
  say('nadia', 'There you are! Come quick. It’s the professor’s Pip.'),
  say('nadia', 'Something’s wrong with it.'),
  fadeOut(300),
  panTo(ASHDOWN_NPC, 0),
  fadeIn(400),
  showKindrel(PIP_FORM, PIP_NAME),
  say('ashdown', 'Pip? It’s me. Pip, it’s me.'),
  say(N, 'Pip backs away from her. Its glow flickers, cold and white.'),
  emote(ASHDOWN_NPC, '…'),
  say('ashdown', 'It doesn’t know me. It woke up like this.'),
  say('nadia', 'There was a shard in its bed. A stone that glows. It wasn’t there last night.'),
  hideKindrel(),
  say('ashdown', 'Star stone. Someone used it to force Pip to change before it was ready.'),
  say('ashdown', 'Pip can’t change shape. So its memory went blank instead.'),
  ask(
    'ashdown',
    'You’ll see more of the world than I will this year. Will you help?',
    ['I’ll help.', 'Who would do this?'],
    [
      [say('ashdown', 'Thank you. I mean it.')],
      [say('ashdown', 'Someone who knows how. Very few people do. I’m one of them.')],
    ],
  ),
  say(
    'ashdown',
    'Watch for star stone out there, and for Kindrels that seem blank.',
    'I’ll write and tell you how Pip is.',
  ),
  panBack(400),
  say('nadia', 'We’ll all look out for Pip. Go on. The travel desk is up the path.'),
  leave('nadia', 5),
  setFlag(PIP_HOOK_FLAG),
]);

/**
 * The professor's letter: how Pip is doing, by the number of regions done (0–4), so it moves
 * forward in any order. Pip earns its way back by living, never by force.
 */
function letter(): EventCmd[] {
  const line = (n: number, lines: string[]) => when(`${STORY_COUNT} == ${n}`, [say('ashdown', ...lines)]);
  return [
    say(N, 'A courier hands you a letter from Meridian. It’s from the professor.'),
    line(0, ['Pip still hides from me. It sleeps by the window where the shard was.']),
    line(1, ['Pip ate from my hand today. Only once. I may have cried a little.']),
    line(2, ['Pip followed me to my lecture. It sat at the back, like a student.']),
    line(3, ['Pip hummed its old tune today. It stopped when it saw me listening.']),
    when(`${STORY_COUNT} >= 4`, [
      say(
        'ashdown',
        'Pip curled up by my desk this morning.',
        'It doesn’t remember me. It’s choosing me again.',
      ),
      emote('player', '♥'),
    ]),
  ];
}

/** One standard region's beat: the letter, then a local person on star stone. */
function regionBeat(region: string, gate: string, local: EventCmd[]): StoryScene {
  return scene(`${region}-pip`, region as never, `${gate} && ${PIP_OPENING_SEEN}`, [
    emote('player', '!'),
    ...letter(),
    pause(300),
    ...local,
    setFlag(`${region}-pip-done`),
  ]);
}

/** Where each region's beat plays: after its second story scene (the flag it sets) or in its area. */
export interface PipBeatHook {
  region: string;
  sceneId: string;
  /** The flag of the region's second story scene; the beat follows it at once. */
  after: string;
  /** That scene's area: the beat also plays on entering it, for a save made in between. */
  areaId: string;
}

export const PIP_REGION_HOOKS: readonly PipBeatHook[] = [
  { region: 'tidewater', sceneId: 'tidewater-pip', after: 'tidewater-guild-met', areaId: 'lantern-market' },
  { region: 'terrace', sceneId: 'terrace-pip', after: 'terrace-keepers-met', areaId: 'mistcloister' },
  { region: 'starwell', sceneId: 'starwell-pip', after: 'starwell-caravan-met', areaId: 'salt-lake-shore' },
  { region: 'fjord', sceneId: 'fjord-pip', after: 'fjord-lighthouse-visited', areaId: 'beaconholm' },
  { region: 'canopy', sceneId: 'canopy-pip', after: 'canopy-council-met', areaId: 'highbough' },
  { region: 'sky-shelf', sceneId: 'sky-shelf-pip', after: 'sky-shelf-academy-met', areaId: 'driftmere' },
  {
    region: 'iron-capital',
    sceneId: 'iron-capital-pip',
    after: 'iron-capital-depot-seen',
    areaId: 'depot-row',
  },
  { region: 'first-wilds', sceneId: 'first-wilds-pip', after: 'first-wilds-nest-held', areaId: 'first-nest' },
];

const hook = (region: string) => PIP_REGION_HOOKS.find((h) => h.region === region) as PipBeatHook;

const tidewater = regionBeat('tidewater', hook('tidewater').after, [
  say('marsh', 'Star stone? Smugglers sell shards at the night market. Pretty, and pure trouble.'),
  say('marsh', 'The buyers never haggle. Rich, quiet, and gone by morning.'),
]);

const terrace = regionBeat('terrace', hook('terrace').after, [
  say('varrow', 'The Elder has star crystal in its bones. Four hundred years of it, grown slowly.'),
  say('varrow', 'Slowly is the point. Rushed, the stone takes. Slowly, it gives.'),
]);

const starwell = regionBeat('starwell', hook('starwell').after, [
  say('caravan-lead', 'Star stone? Most crates out of the crater go to a buyer who signs “S.”'),
  say('caravan-lead', 'One crate last spring went to an island university. No name on it.'),
  emote('player', '?'),
]);

const fjord = regionBeat('fjord', hook('fjord').after, [
  say('tallow', 'The sea-cave Kindrels here changed their own way, after long years alone.'),
  say('tallow', 'So your Pip can still learn. What a Kindrel lives through, it keeps.'),
]);

const canopy = regionBeat('canopy', hook('canopy').after, [
  say('amaro', 'The old builders carved a warning by their engine: what is pushed forgets.'),
  say('amaro', 'If Pip was pushed, it forgot. That isn’t the end of the story.'),
]);

const skyShelf = scene('sky-shelf-pip', 'sky-shelf', `${hook('sky-shelf').after} && ${PIP_OPENING_SEEN}`, [
  enter('theo', 'right', 4),
  emote('theo', '!'),
  say('theo', 'I’ve seen the academy’s Kindrels. Strong, and blank. Just like Pip.'),
  say('theo', 'If someone here did that to Pip, the proof is in their lab.'),
  say('theo', 'I’m going to get inside. About eighty percent sure. Maybe ninety.'),
  leave('theo', 5),
  setFlag('sky-shelf-pip-done'),
]);

const ironCapital = scene(
  'iron-capital-pip',
  'iron-capital',
  `${hook('iron-capital').after} && ${PIP_OPENING_SEEN}`,
  [
    enter('kasimir', 'left', 4),
    say('kasimir', 'Rule: the Ministry records every payment. Reason: so it can be checked.'),
    say('kasimir', 'I checked. One line: “Meridian. One test, by courier. Paid.”'),
    emote('player', '!'),
    say('kasimir', 'Pip. They paid for a test on Pip. I am sorry. That is not fair.'),
    leave('kasimir', 5),
    setFlag('iron-capital-pip-done'),
  ],
);

const firstWilds = scene(
  'first-wilds-pip',
  'first-wilds',
  `${hook('first-wilds').after} && ${PIP_OPENING_SEEN}`,
  [
    fadeOut(300),
    fadeIn(500),
    enter('ashdown', 'down', 4),
    emote('player', '!'),
    say('ashdown', 'Hello. I don’t come into the field much. I brought Pip. I asked; it wanted to.'),
    showKindrel(PIP_FORM, PIP_NAME),
    say(N, 'Pip floats towards the old trees. Its glow turns warm and gold.'),
    say(N, 'Then it drifts back and settles against the professor’s shoulder.'),
    emote('ashdown', '♥'),
    say('ashdown', 'It still doesn’t remember. But it chose me again. That’s better.'),
    hideKindrel(),
    leave('ashdown', 4),
    setFlag('first-wilds-pip-done'),
  ],
);

/** The opening (hub) and the eight region beats. */
export const PIP_SCENES: readonly StoryScene[] = [
  opening,
  tidewater,
  terrace,
  starwell,
  fjord,
  canopy,
  skyShelf,
  ironCapital,
  firstWilds,
];
