/**
 * The slice's story (track I5): chapter 0 on the world's script interpreter, and the story
 * runtime's commands on the `story` save slice.
 *
 * - Chapter 0 (content/story/hub/chapter0.ts) plays its three scenes back to back on the first
 *   hub entry of a new game; the departure scene sets `CHAPTER_0_DONE`. Each scene marks itself
 *   seen as it ends (`<id>-seen`, as the story runtime does), so a game reloaded part way
 *   through resumes at the next scene. A save that already has a partner skips it.
 * - The campus gives no Kindrel (owner direction v0.63): each region's arrival loses its own
 *   first-partner block (`withoutStarterOffer`), and the regional welcome (./welcome) offers the
 *   region's three partners after it.
 * - `story.clue` and `story.regard` write the `story` slice. `story.rivalSlot` is the story
 *   runtime's (track I7, `src/game/story`): pass its handler; without one the command is inert.
 */

import {
  STARTER_OFFER_EVENT,
  type StoryWorldTrigger,
  speakerName,
  tidewaterStoryTriggers,
} from '../../../content/regions/tidewater/story';
import {
  CHAPTER_0_DONE,
  CHAPTER_0_SCENES,
  HIDE_KINDREL_EVENT,
  SHOW_KINDREL_EVENT,
} from '../../../content/story/hub/chapter0';
import { setFlag, when, withSpeakerNames } from '../../../content/story/hub/script';
import type { ClueId, FormId, RivalId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { CommandHandler, ScriptEngine } from '../../engine/script';
import { formName } from './catalog';
import { type SliceGame, STARTER_FLAG } from './game';

export { CHAPTER_0_DONE };

/** Marks chapter 0 seen in the story slice; the chapter's script ends with it. */
export const CHAPTER_DONE_COMMAND = 'slice.chapterDone';
/** The story runtime's commands that stay inert when no story runtime is given. */
export const INERT_STORY_COMMANDS = ['story.rivalSlot'] as const;
/** Set once the HUD has shown the control hints (track STORY1). */
export const CONTROLS_TAUGHT_FLAG = 'hub-controls-taught';
/** The script source name of chapter 0 (for logs and tests). */
export const CHAPTER_0_SOURCE = 'story:chapter-0';

/**
 * The bridge from the title into the game (track STORY1): who you are and why you've arrived,
 * as captions (no speaker) before the professor speaks.
 */
export const BRIDGE_CAPTIONS = [
  'The ferry docks at Meridian, an island university in the middle of the world.',
  'You are its newest student, here to study Kindrels and to train with them.',
  'Your guide is waiting for you on the campus green.',
] as const;

/** Shows Kindrels beside the dialogue (`null` hides them); the play loop sets the presenter. */
export type KindrelPresenter = (shown: readonly { form: FormId; name: string }[] | null) => void;
let presenter: KindrelPresenter | null = null;
export function setKindrelPresenter(p: KindrelPresenter | null): void {
  presenter = p;
}

/** The commands the show and hide events become in the world. */
export const SHOW_KINDREL_COMMAND = 'slice.showKindrel';
export const HIDE_KINDREL_COMMAND = 'slice.hideKindrel';

/** True when a game should play chapter 0's opening on entering the hub. */
export function chapter0Pending(g: SliceGame): boolean {
  return g.flags.get()[CHAPTER_0_DONE as never] !== true && !g.hasStarter();
}

/** A scene as the world plays it: speaker names, the game's commands, and `<id>-seen` at its end. */
function worldScene(s: { id: string; script: readonly EventCmd[] }): EventCmd {
  const seen = `${s.id}-seen`;
  const script = withShowEvents(withSpeakerNames(s.script, speakerName));
  return when(`!${seen}`, [...script, setFlag(seen)]);
}

/** Chapter 0 as one world script: the bridge captions, the three scenes, the chapter seen. */
export function chapter0Script(): EventCmd[] {
  const captions: EventCmd[] = BRIDGE_CAPTIONS.map((line) => ({ cmd: 'say', lines: [line] }));
  const first = CHAPTER_0_SCENES[0];
  const seen = first ? `${first.id}-seen` : 'true';
  return [
    when(`!${seen}`, captions),
    ...CHAPTER_0_SCENES.map(worldScene),
    { cmd: CHAPTER_DONE_COMMAND, chapter: 0 },
  ];
}

/** Replaces the show and hide events with the game's commands, at any depth. */
function withShowEvents(script: readonly EventCmd[]): EventCmd[] {
  return script.map((c) => {
    if (c.cmd === 'emit' && c.event === SHOW_KINDREL_EVENT)
      return { cmd: SHOW_KINDREL_COMMAND, ...(c.data ? { data: c.data } : {}) };
    if (c.cmd === 'emit' && c.event === HIDE_KINDREL_EVENT) return { cmd: HIDE_KINDREL_COMMAND };
    const out: EventCmd = { ...c };
    for (const key of LIST_KEYS) {
      const v = c[key];
      if (Array.isArray(v)) (out as Record<string, unknown>)[key] = withShowEvents(v as EventCmd[]);
    }
    if (Array.isArray(c.branches))
      (out as Record<string, unknown>).branches = (c.branches as EventCmd[][]).map(withShowEvents);
    return out;
  });
}

/** Every command list inside a command (branches of `if`, `choose`, `battle`). */
const LIST_KEYS = ['then', 'else', 'win', 'lose', 'caught', 'fled'] as const;

const isOffer = (c: EventCmd) => c.cmd === 'emit' && c.event === STARTER_OFFER_EVENT;
/** The first-partner block: an `if` whose own `then` list fires the offer. */
const isOfferBlock = (c: EventCmd) =>
  c.cmd === 'if' && Array.isArray(c.then) && (c.then as EventCmd[]).some(isOffer);

/**
 * Drops a region arrival's own first-partner block (the `if` around the `starter-offer` event,
 * with the lines that frame it): since owner direction v0.63 every region's partners come from
 * the regional welcome (./welcome), after the arrival.
 */
export function withoutStarterOffer(script: readonly EventCmd[]): EventCmd[] {
  return script
    .filter((c) => !isOffer(c) && !isOfferBlock(c))
    .map((c) => {
      const out: EventCmd = { ...c };
      for (const key of LIST_KEYS) {
        const v = c[key];
        if (Array.isArray(v)) (out as Record<string, unknown>)[key] = withoutStarterOffer(v as EventCmd[]);
      }
      if (Array.isArray(c.branches))
        (out as Record<string, unknown>).branches = (c.branches as EventCmd[][]).map(withoutStarterOffer);
      return out;
    });
}

/** Tidewater's story triggers as the slice runs them: no first-partner block (the welcome gives it). */
export function sliceStoryTriggers(): StoryWorldTrigger[] {
  return tidewaterStoryTriggers({ starterChosenFlag: STARTER_FLAG }).map((t) => ({
    ...t,
    script: withoutStarterOffer(t.script),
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
  scripts.registerCommand(SHOW_KINDREL_COMMAND, (c) => {
    const d = (c.data ?? {}) as { form?: string; name?: string };
    const form = d.form as FormId | undefined;
    if (form && g.db.forms.has(form)) presenter?.([{ form, name: d.name ?? formName(g.db, form) }]);
  });
  scripts.registerCommand(HIDE_KINDREL_COMMAND, () => presenter?.(null));
}
