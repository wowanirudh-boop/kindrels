/**
 * Chapter 0, "Enrolment" (bible §3; arc.ts CHAPTERS[0]): count 0, Meridian University.
 *
 * The game's intro (track STORY1; planning/guides/dialogue.md; owner feedback 2026-12-08: "a new
 * player will not figure out what to do"). In play order:
 *
 * 1. (game) A short bridge of captions: who you are and why you've arrived (src/game/slice/story.ts).
 * 2. `enrolment`: Professor Ashdown says who she is, shows her own Kindrel on screen, explains
 *    Kindrels in plain lines, and says the first partner waits in the region the player picks
 *    (owner direction v0.63: the campus gives no Kindrel; each region's guide offers its own
 *    three, with a practice catch, src/game/slice/welcome.ts).
 * 3. `rivals`: the five classmates, one line each.
 * 4. `departure`: the eight regions, the goal (crests, championship, High Council) and the first
 *    step: book a trip at the travel desk.
 *
 * The three scenes play back to back.
 *
 * The political plot (the Ministry notice) is not in the intro: the campus news board tells it
 * plainly, for those who want it. No line names a standard region, so the chapter reads the
 * same in every order. Each scene holds at most six boxes between the player's actions, every
 * box has one or two short lines, and every choice is asked in the same box as its question.
 */
import { rivalId, sceneId } from '../../../src/contracts/ids';
import type { ChapterDef, StoryScene } from '../../../src/contracts/story';
import { ask, emit, regard, say, scene, setFlag } from './script';

/** Set when chapter 0 has played to its end; later chapters and beats may read it. */
export const CHAPTER_0_DONE = 'hub-chapter-0-done';

/** Asks the game to show a Kindrel on screen beside the dialogue (`data.form`), or to hide it. */
export const SHOW_KINDREL_EVENT = 'show-kindrel';
export const HIDE_KINDREL_EVENT = 'hide-kindrel';
/** Professor Ashdown's own partner, Pip, shown when she explains Kindrels. */
export const ASHDOWN_PARTNER_FORM = 'aurapuff';

const cassia = rivalId('cassia');
const theo = rivalId('theo');
const nadia = rivalId('nadia');

/** The professor, a Kindrel on screen, and where the first partner waits. */
const enrolment = scene('hub-chapter-0-enrolment', 'hub', 'true', [
  say('ashdown', 'Hello there! I’m Professor Margo Ashdown. I teach here at Meridian.'),
  say('ashdown', 'I run the Atlas Project, and I’ll be looking after you this term.'),
  emit(SHOW_KINDREL_EVENT, { form: ASHDOWN_PARTNER_FORM, name: 'Pip' }),
  say('ashdown', 'This is Pip, my partner. Pip is a Kindrel.'),
  say('ashdown', 'Kindrels are creatures that live all over the world: in grass, seas and skies.'),
  say('ashdown', 'Some choose a person as their partner. They travel together and battle side by side.'),
  emit(HIDE_KINDREL_EVENT),
  ask(
    'ashdown',
    'Would you like a partner of your own?',
    ['Yes, please!', 'Can I pick one here?'],
    [
      [say('ashdown', 'I hoped you’d say that!')],
      [say('ashdown', 'Not here. Kindrels belong to their own lands.')],
    ],
  ),
  say(
    'ashdown',
    'In every region, young Kindrels wait for a student.',
    'The guide who meets you there will introduce you.',
  ),
]);

/** The five classmates, one short line each. */
const rivals = scene('hub-chapter-0-rivals', 'hub', 'true', [
  ask(
    'ashdown',
    'Now, your classmates. They’re new this term too. Ready to meet them?',
    ['Sure!', 'Are they nice?'],
    [[], [say('theo', 'Mostly. Cassia takes some getting used to.')]],
  ),
  say('cassia', 'Cassia Reyne. I don’t lose. Remember that, not my name.'),
  say('theo', 'Theo Brandt. I help the professor, when I’m not lost.'),
  say('nadia', 'Nadia Solis. Ignore Cassia. We’re glad you’re here.'),
  say('kasimir', 'Kasimir Volk. Rule one: write down what you see. Memory bends.'),
  say('rafe', 'Rafe Mallory. Need someone to beat? I’m very available.'),
  ask(
    'ashdown',
    'Anything to say to your new rivals?',
    ['Good to meet you all.', 'So who’s the best?', 'I’ll beat every one of you.'],
    [
      [say('nadia', 'We like this one.'), regard(nadia, 1)],
      [say('theo', 'Cassia. For now. My error bars are enormous.'), regard(theo, 1)],
      [say('cassia', 'Noted.'), regard(cassia, 1)],
    ],
  ),
]);

/** The world, the goal, and the first step. */
const departure = scene('hub-chapter-0-departure', 'hub', 'true', [
  say('ashdown', 'Here’s the plan. Eight regions surround this island. Five are open to students.'),
  say('ashdown', 'Each region has halls. Beat a hall’s master to win its crest.'),
  say(
    'ashdown',
    'Win every crest and the region’s championship opens.',
    'The High Council waits at the end of it.',
  ),
  ask(
    'ashdown',
    'Ready for your first trip?',
    ['Ready!', 'Where do I start?'],
    [
      [say('ashdown', 'That’s the spirit.')],
      [say('ashdown', 'Anywhere you like. Every open region welcomes new students.')],
    ],
  ),
  say(
    'ashdown',
    'Book your trip at the travel desk, up the path under the university.',
    'Your first partner waits where you arrive.',
  ),
  say('cassia', 'First region. First hall. First place.'),
  say('rafe', 'See you out there. Probably losing.'),
  setFlag(CHAPTER_0_DONE),
]);

/** The chapter's scenes, in play order, back to back. */
export const CHAPTER_0_SCENES: readonly StoryScene[] = [enrolment, rivals, departure];

/** Chapter 0 for the story data: count 0, these scenes in order. */
export const CHAPTER_0: ChapterDef = {
  chapter: 0,
  atCount: 0,
  sceneIds: CHAPTER_0_SCENES.map((s) => sceneId(s.id)),
};
