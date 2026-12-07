/**
 * The bible's tone-lint configuration (bible §7), passed to the engine's `lintDialogue` as
 * `banned`. Franchise names are caught separately by the repository's name scan, which the
 * story tests also run over every line; this list holds the tone rules only: no on-screen
 * death or gore, no cruelty words, and no tutorial voice inside drama.
 */
export const STORY_BANNED_WORDS: readonly string[] = [
  // No one dies on screen; harm is shown through exhaustion, fear and absence.
  'kill',
  'killed',
  'killing',
  'murder',
  'blood',
  'bloody',
  'gore',
  'corpse',
  'slaughter',
  'torture',
  // No cackling villains.
  'mwahaha',
  'muahaha',
  // Tutorial voice belongs to UI pop-ups, not to characters.
  'press the',
  'tap the',
  'click',
  'button',
  'menu',
  'save your game',
];
