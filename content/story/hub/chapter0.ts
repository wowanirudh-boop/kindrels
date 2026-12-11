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
 * 3. `rivals`: the five classmates, one line each, and one answer.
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
const nadia = rivalId('nadia');

/** The professor, a Kindrel on screen, and where the first partner waits. */
const enrolment = scene('hub-chapter-0-enrolment', 'hub', 'true', [
  say(
    'ashdown',
    'Hello there! I’m Professor Margo Ashdown. I teach here at Meridian.',
    'I run the Atlas Project, and I’ll look after you this term.',
  ),
  emit(SHOW_KINDREL_EVENT, { form: ASHDOWN_PARTNER_FORM, name: 'Pip' }),
  say(
    'ashdown',
    'This is Pip, my partner. Pip is a Kindrel.',
    'Kindrels live all over the world, and some choose a person.',
  ),
  emit(HIDE_KINDREL_EVENT),
  say(
    'ashdown',
    'Your partner waits in the region you visit first.',
    'Its guide will introduce you to three young locals.',
  ),
  say('ashdown', 'Now, meet the five classmates setting out alongside you.'),
]);

/** The five classmates, one short line each, and one answer. */
const rivals = scene('hub-chapter-0-rivals', 'hub', 'true', [
  say('cassia', 'Cassia Reyne. I plan to win, and I hope you will challenge me.'),
  say('theo', 'Theo Brandt. I help the professor, and I am still learning my way around.'),
  say('nadia', 'Nadia Solis. Welcome! It will be good to have another friend out there.'),
  say('kasimir', 'Kasimir Volk. There is so much to discover. I keep a notebook for all of it.'),
  say('rafe', 'Rafe Mallory. If you are looking for a friendly match, count me in.'),
  ask(
    'ashdown',
    'They are new this term too. Anything to say?',
    ['Good to meet you all.', 'I’ll beat every one of you.'],
    [
      [say('nadia', 'We like this one.'), regard(nadia, 1)],
      [say('cassia', 'Noted.'), regard(cassia, 1)],
    ],
  ),
]);

/** The world, the goal, and the first step. */
const departure = scene('hub-chapter-0-departure', 'hub', 'true', [
  say(
    'ashdown',
    'The Eight Horizons are the eight regions you can explore.',
    'Five are open now, in any order. Three advanced regions unlock as you earn crests.',
  ),
  say(
    'ashdown',
    'Each region has halls. Win every crest and its championship opens.',
    'Five regions are open to students. Pick any one.',
  ),
  say(
    'ashdown',
    'Book your trip at the travel desk, up the path under the university.',
    'Your first partner waits where you arrive.',
  ),
  say('cassia', 'First region. First hall. First place.'),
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
