/**
 * The Horizon Quarter's people (track ENDGAME; the area is ./horizon-quarter.area.ts). Each
 * venue attendant says what the venue asks, then opens its panel of the Atlas board
 * (`endgame.hub { section: 'facility:<id>' }`); the grandmaster opens the trials, the Atlas
 * board kiosk the whole board, the expedition guide the expeditions. The healer and the store
 * are the generic `heal` and `shop` services. The ferry warps to the World Arena. Lines follow
 * planning/guides/dialogue.md: one idea a box, plain words, at most two short lines.
 */
import type { EventCmd } from '../../../src/contracts/story';
import { FACILITIES } from '../../endgame/facilities';
import { TOURNAMENTS } from '../../endgame/tournaments';
import { GRANDMASTER } from '../../endgame/trials';
import type { InteractTrigger } from './scripts';

/** The area's id. */
export const HORIZON_QUARTER = 'horizon-quarter';
/** The command that opens the Atlas board (src/game/story/hubScenes.ts `OPEN_ENDGAME_COMMAND`). */
export const OPEN_BOARD_COMMAND = 'endgame.hub';

const say = (speaker: string, ...lines: string[]): EventCmd => ({ cmd: 'say', speaker, lines });
const board = (section?: string): EventCmd =>
  section ? { cmd: OPEN_BOARD_COMMAND, section } : { cmd: OPEN_BOARD_COMMAND };

const talk = (target: string, script: EventCmd[]): InteractTrigger => ({
  id: `${HORIZON_QUARTER}-${target}`,
  on: 'interact',
  areaId: HORIZON_QUARTER,
  target,
  region: 'hub',
  script,
});

/** Each venue's attendant line (by facility id). */
const ATTENDANT_LINES: Readonly<Record<string, readonly [string, string]>> = {
  'horizon-spire': [
    'Welcome to the Horizon Spire.',
    'Three Kindrels, one at a time, as far as you can climb.',
  ],
  'twin-span': ['The Twin Span fights in pairs.', 'Four Kindrels, two on the field. Watch both sides.'],
  'colossus-court': ['Colossus Court keeps titans.', 'Each acts twice a turn. Make every hit count.'],
  'hourglass-keep': [
    'Hourglass Keep does not ask you to win.',
    'Only to stand for six turns. It is harder than it sounds.',
  ],
  'warden-ring': [
    'In the Warden Ring you guard.',
    'Your second Kindrel is the ward. Let it fall and you lose.',
  ],
  'long-road': ['The Long Road gives no rest.', 'What a battle costs you, you carry to the next.'],
  'lantern-archive': ['The Lantern Archive keeps old rules.', 'Bring three Kindrels that share a type.'],
  'kindred-bridge': [
    'On the Kindred Bridge you fight beside a rival.',
    'Two of yours, two of theirs. Trust them.',
  ],
};

const attendants = FACILITIES.map((f) => {
  const [a, b] = ATTENDANT_LINES[f.id] ?? [`Welcome to the ${f.name}.`, f.blurb ?? ''];
  return talk(`hq-${f.id}`, [say(`${f.name} attendant`, a, b), board(`facility:${f.id}`)]);
});

const stewards = TOURNAMENTS.map((t) =>
  talk(`hq-${t.id}`, [
    say(`${t.name} steward`, 'Sixteen trainers, one cup.', 'Lose once and you are out. Ready?'),
    board(`tournament:${t.id}`),
  ]),
);

/** Every Horizon Quarter trigger. */
export const HORIZON_TRIGGERS: readonly InteractTrigger[] = [
  ...attendants,
  ...stewards,
  talk('hq-grandmaster', [
    say(
      `${GRANDMASTER.title} ${GRANDMASTER.name}`,
      'I lend you a team and set the board.',
      'Win my way, and you learn.',
    ),
    board('trials'),
  ]),
  talk('hq-healer', [
    say('Healer', 'The Quarter’s mending house. Rest here.'),
    { cmd: 'heal' },
    say('Healer', 'All rested. Go well.'),
  ]),
  talk('hq-shop-clerk', [
    say('Store clerk', 'Orbs and healing, same as the campus.'),
    { cmd: 'shop', shop: 'campus' },
  ]),
  talk('hq-atlas-board', [say('Atlas board', 'Every pin, every thread. The board is open.'), board()]),
  talk('hq-expedition-guide', [
    say('Expedition guide', 'The rare ones have been seen again.', 'Pick a site and I will take you.'),
    board('expeditions'),
  ]),
  talk('hq-ashdown', [
    say('Professor Ashdown', 'This is where the best come after the World Arena.'),
    say('Professor Ashdown', 'Eight venues, eight kinds of test.', 'And the grandmaster, if you dare.'),
  ]),
  talk('hq-rival-cassia', [
    say('Cassia', 'Number one, are you? Then the Spire should be easy.', 'Go on. I will watch.'),
  ]),
  talk('hq-rival-nadia', [
    say('Nadia', 'The Kindred Bridge is my favourite.', 'You never know who you will stand beside.'),
  ]),
  talk('hq-ferry', [
    say('Ferry pilot', 'To the World Arena? Hop on.'),
    { cmd: 'warp', area: 'world-arena', x: 2, y: 16, facing: 'right' },
  ]),
];
