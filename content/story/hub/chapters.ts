/**
 * Hub chapters 1–5 (track STORY2; bible §3; arc.ts CHAPTERS). Each plays once, on the first
 * campus entry at its count, as a short staged scene: the camera turns to whoever matters, the
 * classmates walk up, and the scene ends with the next step. At most about ten boxes, plain
 * words, two lines a box (planning/guides/dialogue.md).
 *
 * The ids and flags are the ones the runtime, the save and the region scenes read: scene
 * `hub-chapter-N`, setting `hub-chapter-N-done` (Sky Shelf opens on `hub-chapter-5-done`).
 * Chapters 1–5 never name a standard region, since the order is unknown (bible §3). Pip's lines
 * play only if the opening has (./../pip.ts).
 */
import type { StoryScene } from '../../../src/contracts/story';
import { PIP_OPENING_SEEN } from '../pip';
import { emote, enter, fadeIn, fadeOut, leave, panBack, panTo } from '../stage';
import { ask, say, scene, setFlag, when } from './script';

const N = 'narrator';
const ASHDOWN = 'campus-ashdown';
const BOARD = 'campus-news-board';
const ARCHIVE = 'campus-archivist-ruth';

const title = (n: number, name: string) => [fadeOut(300), fadeIn(500), say(N, `Chapter ${n}: ${name}.`)];

/** Chapter 1: the first symposium. Theo asks about the paper; Ashdown changes the subject. */
const chapter1 = scene('hub-chapter-1', 'hub', 'true', [
  ...title(1, 'First symposium'),
  enter('theo', 'right', 4),
  say('theo', 'Everyone’s back! Notes on every table. Mine are colour-coded.'),
  enter('cassia', 'left', 4),
  say('cassia', 'One region done. One championship. Mine.'),
  panTo(ASHDOWN),
  say('theo', 'Professor? The archive lists a paper by you and someone called Strand.'),
  emote(ASHDOWN, '…'),
  say('ashdown', 'That one was withdrawn a long time ago. Tell me about your regions instead.'),
  when(PIP_OPENING_SEEN, [say('ashdown', 'Pip is a little better. It lets me sit nearby now.')]),
  panBack(),
  say('theo', 'She changed the subject. That’s a data point.'),
  leave('cassia', 5),
  leave('theo', 5),
  say('ashdown', 'Rest up. When you’re ready, the travel desk will book your next trip.'),
  setFlag('hub-chapter-1-done'),
]);

/** Chapter 2: the empty drawer. The paper is stolen; pickets at the gate; Nadia goes to talk. */
const chapter2 = scene('hub-chapter-2', 'hub', 'true', [
  ...title(2, 'The empty drawer'),
  panTo(ARCHIVE),
  emote(ARCHIVE, '!'),
  say(N, 'The archive door hangs open. Ruth the archivist stands in the doorway, pale.'),
  panBack(),
  enter('nadia', 'up', 4),
  say('nadia', 'Someone broke into the archive last night. Only one drawer was opened.'),
  say('ashdown', 'My old paper. The one I withdrew. It’s gone.'),
  emote('player', '?'),
  say('ashdown', 'Whoever took it wants to know how to force a Kindrel to change.'),
  when(PIP_OPENING_SEEN, [say('ashdown', 'Like Pip. I don’t think that’s a coincidence.')]),
  say('nadia', 'There are people with signs at the gate, against the rankings. I’m going to talk to them.'),
  leave('nadia', 5, 'down'),
  say('ashdown', 'Keep your notes close out there. The travel desk is open when you are.'),
  setFlag('hub-chapter-2-done'),
]);

/** Chapter 3: the first rankings. A protest stops the ceremony; Nadia answers and keeps her place. */
const chapter3 = scene('hub-chapter-3', 'hub', 'true', [
  ...title(3, 'The first rankings'),
  panTo(BOARD),
  say(N, 'The first world rankings go up on the board. A crowd gathers to read them.'),
  panBack(),
  enter('cassia', 'right', 4),
  say('cassia', 'I am on the board. So are you. Below me.'),
  say(N, 'Protesters push in, chanting. The ceremony stops halfway.'),
  enter('nadia', 'left', 4),
  emote('nadia', '!'),
  say('nadia', 'I’ll argue with you all day. I won’t quit, though.'),
  say('nadia', 'You want to know if they chose this? Ask them. Not me.'),
  leave('cassia', 5),
  leave('nadia', 5),
  say('ashdown', 'Well. That’s the most anyone has ever read a notice board.'),
  say('ashdown', 'Go on. Your next region is waiting. Book it at the travel desk.'),
  setFlag('hub-chapter-3-done'),
]);

/** Chapter 4: the confession. Ashdown tells the paper's history; Kasimir's family is drafted. */
const chapter4 = scene('hub-chapter-4', 'hub', 'true', [
  ...title(4, 'The confession'),
  panTo(ASHDOWN),
  say('ashdown', 'Sit with me a moment. You’ve earned the truth.'),
  say('ashdown', 'Twenty-five years ago, Severin Strand and I wrote that paper.'),
  say('ashdown', 'We showed that star stone can force a Kindrel to change.'),
  say('ashdown', 'I saw what it did to them. I withdrew the paper. He kept going.'),
  when(PIP_OPENING_SEEN, [
    say('ashdown', 'The shard in Pip’s bed. I think it was his way of telling me so.'),
  ]),
  say('ashdown', 'A Kindrel decides when it changes. I teach that because I once forgot it.'),
  panBack(),
  enter('kasimir', 'left', 4),
  emote('kasimir', '…'),
  say('kasimir', 'A letter from home. The lottery has our family’s Kindrels on its list.'),
  ask(
    'kasimir',
    'Rule: you obey the Ministry. Reason: …I don’t know any more. Do you?',
    ['Ask them why.', 'I’m sorry, Kasimir.'],
    [[say('kasimir', 'Yes. Someone should.')], [say('kasimir', 'Thank you. That is fair.')]],
  ),
  leave('kasimir', 5),
  setFlag('hub-chapter-4-done'),
]);

/** Chapter 5: convergence. The clues point to the sky; the islands are sinking; a crossing. */
const chapter5 = scene('hub-chapter-5', 'hub', 'true', [
  ...title(5, 'Convergence'),
  panTo(ASHDOWN),
  say('ashdown', 'Five clues on the Atlas board, together at last. Look how they line up.'),
  say('ashdown', 'A falling star. A crystal. A chart. A lineage. An old engine.'),
  say('ashdown', 'They all point up. To the islands that never came down.'),
  emote(ASHDOWN, '!'),
  say(N, 'A runner brings a message: the floating islands are sinking.'),
  panBack(),
  enter('theo', 'right', 4),
  say('theo', 'The Sky Shelf! The university is chartering a crossing. I’m going.'),
  say('ashdown', 'So are you, I hope. The travel desk can book the Sky Shelf now.'),
  leave('theo', 5),
  setFlag('hub-chapter-5-done'),
]);

/** Hub chapters 1–5, in order. */
export const HUB_CHAPTER_SCENES: readonly StoryScene[] = [chapter1, chapter2, chapter3, chapter4, chapter5];
