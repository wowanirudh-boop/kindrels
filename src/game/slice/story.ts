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

import { HUB_CHAPTER_0_REST_COMMAND, HUB_PARTNER_TIPS } from '../../../content/hub/world/scripts';
import {
  STARTER_OFFER_EVENT,
  type StoryWorldTrigger,
  speakerName,
  tidewaterStoryTriggers,
} from '../../../content/regions/tidewater/story';
import {
  CHAPTER_0_AFTER_PRACTICE,
  CHAPTER_0_DONE,
  CHAPTER_0_PARTNER_SCENE,
  HIDE_KINDREL_EVENT,
  PARTNER_TIP_EVENT,
  SHOW_KINDREL_EVENT,
} from '../../../content/story/hub/chapter0';
import { setFlag, when, withSpeakerNames } from '../../../content/story/hub/script';
import type { ClueId, FormId, RivalId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { CommandHandler, ScriptEngine } from '../../engine/script';
import { formName } from './catalog';
import { type SliceGame, STARTER_FLAG, STARTER_FORMS } from './game';
import { PRACTICE_OVER_FLAG } from './tutorial';

export { CHAPTER_0_DONE };

/** The slice's command for the first-partner offer (in place of the `starter-offer` event). */
export const STARTER_OFFER_COMMAND = 'slice.starterOffer';
/** Marks chapter 0 seen in the story slice; the chapter's script ends with it. */
export const CHAPTER_DONE_COMMAND = 'slice.chapterDone';
/** The story runtime's commands that stay inert when no story runtime is given. */
export const INERT_STORY_COMMANDS = ['story.rivalSlot'] as const;
/** Set once the HUD has shown the control hints (track STORY1). */
export const CONTROLS_TAUGHT_FLAG = 'hub-controls-taught';
/** The script source name of chapter 0 (for logs and tests). */
export const CHAPTER_0_SOURCE = 'story:chapter-0';

/**
 * The first-partner safety net (planning/decisions/story1.md D1): run on entering an area outside
 * the hub while the player has no partner, after the area's own scripts. A region's own offer
 * runs first, so this then does nothing.
 */
export const ENSURE_PARTNER_COMMAND = 'story.ensurePartner';
export const ENSURE_PARTNER_SPEAKER = 'Gate keeper';
export const ENSURE_PARTNER_LINES = [
  'Welcome! You must be the new student. You don’t have a partner yet?',
  'Every new student meets a young Kindrel here. Come and see who chooses you.',
] as const;
export const ENSURE_PARTNER_AFTER = 'There. Look after each other out there.';

/** The prompt above the three starters. */
export const STARTER_PROMPT = 'Three young Kindrels come out to meet you. Which one will be your partner?';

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
/** Ashdown's tip on the chosen partner (the partner-tip event). */
export const PARTNER_TIP_COMMAND = 'slice.partnerTip';

/** True when a game should play chapter 0's opening on entering the hub. */
export function chapter0Pending(g: SliceGame): boolean {
  return g.flags.get()[CHAPTER_0_DONE as never] !== true && !g.hasStarter();
}

/** A scene as the world plays it: speaker names, the game's commands, and `<id>-seen` at its end. */
function worldScene(s: { id: string; script: readonly EventCmd[] }): EventCmd {
  const seen = `${s.id}-seen`;
  const script = withShowEvents(withStarterOffer(withSpeakerNames(s.script, speakerName)));
  return when(`!${seen}`, [...script, setFlag(seen)]);
}

/** Chapter 0's opening as one world script: the bridge captions, then the professor and the partner. */
export function chapter0Script(): EventCmd[] {
  const captions: EventCmd[] = BRIDGE_CAPTIONS.map((line) => ({ cmd: 'say', lines: [line] }));
  const seen = `${CHAPTER_0_PARTNER_SCENE.id}-seen`;
  return [when(`!${seen}`, captions), worldScene(CHAPTER_0_PARTNER_SCENE)];
}

/** The rest of chapter 0, after the practice catch: the classmates, the plan, the chapter seen. */
export function chapter0RestScript(): EventCmd[] {
  return [...CHAPTER_0_AFTER_PRACTICE.map(worldScene), { cmd: CHAPTER_DONE_COMMAND, chapter: 0 }];
}

/** Replaces the show and hide events with the game's commands, at any depth. */
function withShowEvents(script: readonly EventCmd[]): EventCmd[] {
  return script.map((c) => {
    if (c.cmd === 'emit' && c.event === SHOW_KINDREL_EVENT)
      return { cmd: SHOW_KINDREL_COMMAND, ...(c.data ? { data: c.data } : {}) };
    if (c.cmd === 'emit' && c.event === HIDE_KINDREL_EVENT) return { cmd: HIDE_KINDREL_COMMAND };
    if (c.cmd === 'emit' && c.event === PARTNER_TIP_EVENT) return { cmd: PARTNER_TIP_COMMAND };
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
  const offer = async (rt: Parameters<CommandHandler>[1]['runtime']) => {
    if (g.hasStarter()) return;
    const labels = STARTER_FORMS.map((id) => starterLabel(g, id));
    presenter?.(STARTER_FORMS.map((id) => ({ form: id, name: formName(g.db, id) })));
    let i: number;
    try {
      i = await rt.choose(undefined, [STARTER_PROMPT], labels);
    } finally {
      presenter?.(null);
    }
    const formId = STARTER_FORMS[i] ?? STARTER_FORMS[0];
    if (!formId) return;
    const k = g.chooseStarter(formId);
    await rt.say(undefined, [`${formName(g.db, k.formId)} joined you as your partner.`]);
  };
  scripts.registerCommand(STARTER_OFFER_COMMAND, (_c, api) => offer(api.runtime));
  scripts.registerCommand(SHOW_KINDREL_COMMAND, (c) => {
    const d = (c.data ?? {}) as { form?: string; name?: string };
    const form = d.form as FormId | undefined;
    if (form && g.db.forms.has(form)) presenter?.([{ form, name: d.name ?? formName(g.db, form) }]);
  });
  scripts.registerCommand(HIDE_KINDREL_COMMAND, () => presenter?.(null));
  scripts.registerCommand(PARTNER_TIP_COMMAND, async (_c, api) => {
    const starter = g.party().find((k) => k.capture.method === 'starter');
    const tip = starter ? HUB_PARTNER_TIPS[String(starter.formId)] : undefined;
    if (!tip) return;
    for (const line of tip) await api.runtime.say(speakerName('ashdown'), [line]);
  });
  // The rest of chapter 0, run by Theo once the practice catch is over (content/hub/world/scripts.ts).
  scripts.registerCommand(HUB_CHAPTER_0_REST_COMMAND, async (_c, api) => {
    if (g.flags.get()[CHAPTER_0_DONE as never] === true) return;
    // The practice is over, caught or skipped: the goal line moves on now (FIX3a).
    scripts.setFlag(PRACTICE_OVER_FLAG, true);
    await api.run(chapter0RestScript());
  });
  // The safety net (planning/decisions/story1.md D1): a region's first area with no partner yet.
  scripts.registerCommand(ENSURE_PARTNER_COMMAND, async (_c, api) => {
    if (g.hasStarter()) return;
    for (const line of ENSURE_PARTNER_LINES) await api.runtime.say(ENSURE_PARTNER_SPEAKER, [line]);
    await offer(api.runtime);
    if (g.hasStarter()) await api.runtime.say(ENSURE_PARTNER_SPEAKER, [ENSURE_PARTNER_AFTER]);
  });
}
