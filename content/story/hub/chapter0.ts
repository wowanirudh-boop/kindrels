/**
 * Chapter 0, "Enrolment" (bible §3; arc.ts CHAPTERS[0]): count 0, Meridian University.
 *
 * The game's intro (track STORY1; planning/guides/dialogue.md). In a few short boxes the player
 * learns who they are (a new field student), where they are (an island university in the middle
 * of eight regions), what Kindrels are, and the one big goal: win a region's halls, then its
 * championship and the High Council at its end. They meet the five rivals, may read the news
 * board or skip it, and leave with a field kit and no Kindrel. The first partner is met in the
 * first region, whichever it is (bible §3; planning/decisions/story1.md D1). Controls are taught
 * by the HUD's hints, not by characters (the tone lint keeps tutorial words out of dialogue).
 *
 * No line names a standard region, so the chapter reads the same in every order. The four
 * scenes play back to back on the first hub entry; each holds at most six boxes between the
 * player's choices (bible §7), and every box has one or two short lines.
 */
import { rivalId, sceneId } from '../../../src/contracts/ids';
import type { ChapterDef, StoryScene } from '../../../src/contracts/story';
import { choose, regard, say, scene, setFlag } from './script';

/** Set when chapter 0 has played to its end; later chapters and beats may read it. */
export const CHAPTER_0_DONE = 'hub-chapter-0-done';

const cassia = rivalId('cassia');
const theo = rivalId('theo');
const nadia = rivalId('nadia');

/** Who you are, where you are, what Kindrels are, the world and the goal. */
const enrolment = scene('hub-chapter-0-enrolment', 'hub', 'true', [
  say('ashdown', 'There you are! Welcome to Meridian University.'),
  say('ashdown', 'I’m Professor Margo Ashdown. And you are our newest field student.'),
  choose(
    ['Glad to be here.', 'Where is “here”, exactly?', 'Short version, please.'],
    [
      [say('ashdown', 'Good. Hold on to that feeling. You’ll need it.')],
      [say('ashdown', 'An island in the middle of the world. Every ferry stops here.')],
      [say('ashdown', 'Short version it is. Keep up!')],
    ],
  ),
  say('ashdown', 'First, Kindrels. You’ll find them everywhere: in the grass, the sea, the sky.'),
  say('ashdown', 'Earn one’s trust and it becomes your partner. It battles at your side.'),
  say(
    'ashdown',
    'They’re the only living things that change their own shape. Nobody knows why.',
    'My team, the Atlas Project, is trying to find out.',
  ),
  say('ashdown', 'Eight regions ring this island. Five are open to students. The last three open later.'),
  choose(
    ['What do I do out there?', 'That sounds huge.'],
    [[say('ashdown', 'I hoped you’d ask.')], [say('ashdown', 'It is. That’s the fun of it.')]],
  ),
  say('ashdown', 'Each region has halls. Beat a hall’s master and you win its crest.'),
  say(
    'ashdown',
    'Win every crest and the region’s championship opens.',
    'The High Council waits at the end of it.',
  ),
  say('ashdown', 'Five regions, five championships. Think you can do it?'),
  choose(['I know I can.', 'I’ll give it everything.'], [[], []]),
]);

/** The five rivals, one short line each. */
const rivals = scene('hub-chapter-0-rivals', 'hub', 'true', [
  say('ashdown', 'Now, meet your classmates. They’re also your rivals.'),
  say('cassia', 'Cassia Reyne. I don’t lose. Remember that, not my name.'),
  say('theo', 'Theo Brandt. I help the professor. When I’m not lost.'),
  say('nadia', 'Nadia Solis. Ignore Cassia. We’re glad you’re here.'),
  say('kasimir', 'Kasimir Volk. Rule one: write down what you see. Memory bends.'),
  say('rafe', 'Rafe Mallory. Need someone to beat? I’m very available.'),
  choose(
    ['Good to meet you all.', 'So who’s the best?', 'I’ll beat every one of you.'],
    [
      [say('nadia', 'We like this one.'), regard(nadia, 1)],
      [say('theo', 'Cassia. For now. My error bars are enormous.'), regard(theo, 1)],
      [say('cassia', 'Noted.'), regard(cassia, 1)],
    ],
  ),
]);

/** The news board: optional lore, one choice to skip it. */
const newsBoard = scene('hub-chapter-0-news', 'hub', 'true', [
  say('theo', 'The news board has three new notices. Want to hear them?'),
  choose(
    ['Read them.', 'Maybe later.'],
    [
      [
        say('theo', 'A lighthouse went dark last week. The notice doesn’t say where, or why.'),
        say('nadia', 'People are protesting the world rankings again. They have a point.'),
        say('kasimir', 'And the Ministry wants household Kindrels for “voluntary service”. No reason given.'),
        say('ashdown', 'Odd times. Keep your eyes open out there.'),
      ],
      [say('theo', 'Fair enough. It’ll still be there.')],
    ],
  ),
]);

/** The field kit, where the first partner comes from, and the first goal. */
const departure = scene('hub-chapter-0-departure', 'hub', 'true', [
  say('ashdown', 'Here’s your field kit: a notebook, survey tags and a dry bag.'),
  say('ashdown', 'No Kindrel in it. Your first partner is waiting in the region you pick.'),
  choose(
    ['How will I find it?', 'I can’t wait.'],
    [
      [say('ashdown', 'A keeper meets every new student at the region’s gate. Let a young one choose you.')],
      [say('ashdown', 'Neither can they, I suspect.')],
    ],
  ),
  say('ashdown', 'Book your trip at the travel desk. It’s up the path, under the university.'),
  say('cassia', 'First region. First hall. First place.'),
  say('rafe', 'See you out there. Probably losing.'),
  say('ashdown', 'If your Kindrels get tired, the healer by the south path will help.'),
  setFlag(CHAPTER_0_DONE),
]);

/** The chapter's scenes, in play order. */
export const CHAPTER_0_SCENES: readonly StoryScene[] = [enrolment, rivals, newsBoard, departure];

/** Chapter 0 for the story data: count 0, these scenes in order. */
export const CHAPTER_0: ChapterDef = {
  chapter: 0,
  atCount: 0,
  sceneIds: CHAPTER_0_SCENES.map((s) => sceneId(s.id)),
};
