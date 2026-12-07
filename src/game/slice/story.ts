/**
 * The slice's story (track I5): chapter 0 and the first-partner offer on the world's script
 * interpreter, and the story runtime's commands on the `story` save slice.
 *
 * - Chapter 0 (content/story/hub/chapter0.ts) plays its four scenes back to back on the first
 *   hub entry of a new game, then the departure scene sets `CHAPTER_0_DONE`. Each scene marks
 *   itself seen as it ends (`<id>-seen`, as the story runtime does), so a game reloaded part way
 *   through resumes at the next scene. A save that already has a partner (an I4 save) skips it.
 * - Tidewater's arrival offers the first partner (bible §3): its `starter-offer` event becomes
 *   the slice's offer command, which asks for one of the three starters in the dialogue box,
 *   adds it to the party and sets `STARTER_FLAG` (the flag Tidewater's triggers read).
 * - `story.clue` and `story.regard` write the `story` slice. `story.rivalSlot` is the story
 *   runtime's (track I7, `src/game/story`): pass its handler; without one the command is inert.
 */

import {
  STARTER_OFFER_EVENT,
  type StoryWorldTrigger,
  speakerName,
  tidewaterStoryTriggers,
} from '../../../content/regions/tidewater/story';
import { CHAPTER_0_DONE, CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { setFlag, when, withSpeakerNames } from '../../../content/story/hub/script';
import type { ClueId, FormId, RivalId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { CommandHandler, ScriptEngine } from '../../engine/script';
import { formName } from './catalog';
import { type SliceGame, STARTER_FLAG, STARTER_FORMS } from './game';

export { CHAPTER_0_DONE };

/** The slice's command for the first-partner offer (in place of the `starter-offer` event). */
export const STARTER_OFFER_COMMAND = 'slice.starterOffer';
/** Marks chapter 0 seen in the story slice; the chapter's script ends with it. */
export const CHAPTER_DONE_COMMAND = 'slice.chapterDone';
/** The story runtime's commands that stay inert when no story runtime is given. */
export const INERT_STORY_COMMANDS = ['story.rivalSlot'] as const;
/** The script source name of chapter 0 (for logs and tests). */
export const CHAPTER_0_SOURCE = 'story:chapter-0';

/** The prompt above the three starters. */
export const STARTER_PROMPT =
  'Three young Kindrels edge out from the shade of the boardwalk. Which one comes to you?';

/** True when a game should play chapter 0 on entering the hub. */
export function chapter0Pending(g: SliceGame): boolean {
  return g.flags.get()[CHAPTER_0_DONE as never] !== true && !g.hasStarter();
}

/** Chapter 0 as one world script: each unseen scene in order, then the chapter marked seen. */
export function chapter0Script(): EventCmd[] {
  const scenes = CHAPTER_0_SCENES.map((s) => {
    const seen = `${s.id}-seen`;
    return when(`!${seen}`, [...withSpeakerNames(s.script, speakerName), setFlag(seen)]);
  });
  return [...scenes, { cmd: CHAPTER_DONE_COMMAND, chapter: 0 }];
}

/** Every command list inside a command (branches of `if`, `choose`, `battle`). */
const LIST_KEYS = ['then', 'else', 'win', 'lose', 'caught', 'fled'] as const;

/** Replaces the `starter-offer` event with the slice's offer command, at any depth. */
export function withStarterOffer(script: readonly EventCmd[]): EventCmd[] {
  return script.map((c) => {
    if (c.cmd === 'emit' && c.event === STARTER_OFFER_EVENT)
      return { cmd: STARTER_OFFER_COMMAND, ...(c.data ? { data: c.data } : {}) };
    const out: EventCmd = { ...c };
    for (const key of LIST_KEYS) {
      const v = c[key];
      if (Array.isArray(v)) (out as Record<string, unknown>)[key] = withStarterOffer(v as EventCmd[]);
    }
    if (Array.isArray(c.branches))
      (out as Record<string, unknown>).branches = (c.branches as EventCmd[][]).map(withStarterOffer);
    return out;
  });
}

/** Tidewater's story triggers as the slice runs them: the offer is the slice's command. */
export function sliceStoryTriggers(): StoryWorldTrigger[] {
  return tidewaterStoryTriggers({ starterChosenFlag: STARTER_FLAG }).map((t) => ({
    ...t,
    script: withStarterOffer(t.script),
  }));
}

/** The label of a starter in the offer: name and types. */
export function starterLabel(g: SliceGame, id: FormId): string {
  const f = g.db.forms.get(id);
  const types = f ? f.types.map((t) => t[0]?.toUpperCase() + t.slice(1)).join(' / ') : '';
  return types ? `${formName(g.db, id)} · ${types}` : formName(g.db, id);
}

/** Registers the story commands and the offer on a script engine, against a game. */
export function registerSliceStory(
  scripts: ScriptEngine,
  g: SliceGame,
  o: { rivalSlot?: CommandHandler } = {},
): void {
  scripts.registerCommand('story.clue', (c) => {
    if (typeof c.clue === 'string') g.addClue(c.clue as ClueId);
  });
  scripts.registerCommand('story.regard', (c) => {
    if (typeof c.rival === 'string' && typeof c.delta === 'number') g.addRegard(c.rival as RivalId, c.delta);
  });
  // Rival slots are the story runtime's (src/game/story); inert without it (tests, old callers).
  if (o.rivalSlot) scripts.registerCommand('story.rivalSlot', o.rivalSlot);
  else for (const name of INERT_STORY_COMMANDS) scripts.registerCommand(name, () => {});
  scripts.registerCommand(CHAPTER_DONE_COMMAND, (c) => {
    if (c.chapter === 0) g.markChapterSeen(0);
  });
  scripts.registerCommand(STARTER_OFFER_COMMAND, async (_c, api) => {
    if (g.hasStarter()) return;
    const labels = STARTER_FORMS.map((id) => starterLabel(g, id));
    const i = await api.runtime.choose(undefined, [STARTER_PROMPT], labels);
    const formId = STARTER_FORMS[i] ?? STARTER_FORMS[0];
    if (!formId) return;
    const k = g.chooseStarter(formId);
    await api.runtime.say(undefined, [`${formName(g.db, k.formId)} joined you as your partner.`]);
  });
}
