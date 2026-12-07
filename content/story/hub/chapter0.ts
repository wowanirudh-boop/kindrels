/**
 * Chapter 0, "Enrolment" (bible §3; arc.ts CHAPTERS[0]): count 0, Meridian University.
 *
 * The player meets Professor Ashdown and the five rivals, hears the Atlas Project's question,
 * reads the news board, and leaves with a field kit and no Kindrel: the first partner is met
 * on arrival in whichever region the player picks first (bible §3: no starter from the
 * professor). No line names a standard region, so the chapter reads the same in every order.
 *
 * The four scenes play back to back on the first hub entry. Each holds at most six boxes
 * between the player's choices (bible §7).
 */
import { rivalId, sceneId } from '../../../src/contracts/ids';
import type { ChapterDef, StoryScene } from '../../../src/contracts/story';
import { choose, regard, say, scene, setFlag } from './script';

/** Set when chapter 0 has played to its end; later chapters and beats may read it. */
export const CHAPTER_0_DONE = 'hub-chapter-0-done';

const cassia = rivalId('cassia');
const theo = rivalId('theo');
const nadia = rivalId('nadia');

const enrolment = scene('hub-chapter-0-enrolment', 'hub', 'true', [
  say('ashdown', 'You found us. Good. Did the crossing leave you seasick, or only thoughtful?'),
  choose(
    ['Only thoughtful.', 'A little seasick.', 'Neither. Where do I sign?'],
    [
      [say('ashdown', 'Thoughtful is the right way to arrive. Hold on to it.')],
      [say('ashdown', 'Everyone is, the first time. The island stops swaying in a day or two.')],
      [say('ashdown', 'Straight to business? Fair. There is very little paperwork, I promise.')],
    ],
  ),
  say('ashdown', "I'm Margo Ashdown. I run the Atlas Project, which mostly means I get muddy for a living."),
  say(
    'ashdown',
    'Here is the question we ask.',
    'Why are Kindrels the only living things that change themselves?',
  ),
  say(
    'ashdown',
    'Nobody knows. Not properly. So we send people out to look,',
    'and we ask them to write down what they see before they decide what it means.',
  ),
  say('ashdown', 'Would you like to be one of them?'),
  choose(
    ['I would.', 'Does it pay?', "That's why I came."],
    [
      [say('ashdown', 'Then welcome to the Atlas Project.')],
      [say('ashdown', 'In field kits, ferry tickets and my undying gratitude. Still interested?')],
      [say('ashdown', 'I hoped so. Welcome to the Atlas Project.')],
    ],
  ),
]);

const rivals = scene('hub-chapter-0-rivals', 'hub', 'true', [
  say('ashdown', "You're not the only one enrolling this term. Shall I introduce the others, or let them?"),
  choose(
    ['You introduce them.', 'Let them.'],
    [[say('ashdown', 'I would, but they never let me finish.')], []],
  ),
  say('cassia', 'Cassia Reyne. Unbeaten.', "I'll decide later whether to remember your name."),
  say(
    'theo',
    "Theo Brandt. I'm the professor's assistant about sixty percent of the time.",
    'The other forty, I am lost on a map.',
  ),
  say(
    'nadia',
    "Nadia Solis. We're glad you're here.",
    "We means me and these two. They haven't decided about you yet.",
  ),
  say(
    'kasimir',
    'Kasimir Volk. Rule one of the Atlas: write down what you see.',
    'Reason: memory bends. A notebook only gets wet.',
  ),
  say(
    'rafe',
    'Rafe Mallory. Late scholarship, last name on the list.',
    "If you need someone to beat, I'm very available.",
  ),
  choose(
    ['Good to meet you all.', 'So which of you is best?', "I'll beat every one of you."],
    [
      [say('nadia', 'We like this one.'), regard(nadia, 1)],
      [say('theo', 'Statistically? Cassia. For now. My error bars are enormous.'), regard(theo, 1)],
      [say('cassia', 'Noted.'), say('rafe', "Get in line. It's long. I'm at the back."), regard(cassia, 1)],
    ],
  ),
  say(
    'ashdown',
    'Six of you who want to be the best in the world. Good. Do you also want to understand it?',
    'The rankings are the world’s business. The Atlas is ours.',
  ),
]);

const newsBoard = scene('hub-chapter-0-news', 'hub', 'true', [
  say(
    'theo',
    'The news board. Three notices, about one and a half of them cheerful.',
    'A lighthouse went dark last week. The notice does not say where, or why.',
  ),
  say(
    'nadia',
    'Protests over the world rankings again.',
    'We think they have a point. We also want to be ranked. It’s complicated.',
  ),
  say(
    'kasimir',
    'A Ministry notice. “Voluntary service” for household Kindrels.',
    'Rule: a notice says who and why. Reason: so people can plan.',
    'This one says neither.',
  ),
  choose(
    ['Should we worry?', 'None of that is our business.', 'Write it down. All of it.'],
    [
      [say('ashdown', 'Worry is cheap. Would you rather notice?')],
      [say('ashdown', 'Isn’t it? Kindrels are in every line of that board.')],
      [say('kasimir', 'Rule one. Fair.'), say('ashdown', 'There. You’re already one of us.')],
    ],
  ),
]);

const departure = scene('hub-chapter-0-departure', 'hub', 'true', [
  say('ashdown', 'Your field kit. A notebook, survey tags, and a dry bag that is not as dry as it claims.'),
  say('ashdown', 'No Kindrel in it, you’ll notice. Did you expect one?'),
  choose(
    ['I did, a little.', 'No. I want to meet my own.'],
    [
      [say('ashdown', 'Most people do. But a partner handed over a desk is hardly a partner, is it?')],
      [say('ashdown', 'Good. So do they, I suspect.')],
    ],
  ),
  say(
    'ashdown',
    'Wherever you land first, the local keepers will introduce you to a young Kindrel.',
    'Let it choose you as much as you choose it. Would that be fair?',
  ),
  say(
    'ashdown',
    'Five regions, any order. Each has its halls, its championship,',
    'and something none of us understands yet.',
  ),
  say('cassia', 'First region. First hall. First place.'),
  say('rafe', 'I’m going wherever the ferry is cheapest. See you out there. Probably losing.'),
  say(
    'ashdown',
    'The travel desk books the crossings. Where will you start?',
    'No, don’t tell me. Come back and tell me what you found.',
  ),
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
