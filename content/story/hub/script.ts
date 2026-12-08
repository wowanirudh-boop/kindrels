/**
 * Script builders for the story's scene files (chapter 0 here; the Tidewater spine imports them
 * too). Content may import only contracts, so these mirror the story engine's `cmd` helpers
 * (src/engine/story/commands.ts) as plain data; tests/sim/story checks that the engine reads
 * every command they build. A scene's `sets` is computed from its script, so the story lint's
 * "sets matches the script" rule holds by construction.
 */
import type { BattleKind } from '../../../src/contracts/battle';
import {
  type ClueId,
  type FlagId,
  flagId,
  type RegionId,
  type RivalId,
  sceneId,
  speakerId,
} from '../../../src/contracts/ids';
import type { EventCmd, FlagExpr, RivalSlot, StoryScene } from '../../../src/contracts/story';

/**
 * The completed-region count, a read-only variable the story runtime adds to every expression
 * (the engine's `STORY_COUNT_VAR`; the story tests check the two agree).
 */
export const STORY_COUNT = 'story-count';

/** One dialogue box: 1–3 lines of at most 90 characters (the tone lint). */
export const say = (speaker: string, ...lines: string[]): EventCmd => ({
  cmd: 'say',
  speaker: speakerId(speaker),
  lines,
});

/**
 * A question and its answers in one box: the speaker's line stays on screen above the options,
 * so each option reads as the answer to it (track STORY1; planning/guides/dialogue.md).
 */
export const ask = (speaker: string, line: string, options: string[], branches: EventCmd[][]): EventCmd => ({
  cmd: 'choose',
  speaker: speakerId(speaker),
  lines: [line],
  options,
  branches,
});

/** A tone choice: 2–3 options, one command list per option. */
export const choose = (options: string[], branches: EventCmd[][]): EventCmd => ({
  cmd: 'choose',
  options,
  branches,
});

/**
 * A battle against a trainer id (trainer data is the trainers track's). With no `lose` list a
 * loss ends the scene unplayed, so it can be retried (bible §1 rule 5: no forced losses).
 */
export const battle = (trainer: string, kind: BattleKind, win?: EventCmd[], lose?: EventCmd[]): EventCmd => ({
  cmd: 'battle',
  trainer,
  kind,
  ...(win ? { win } : {}),
  ...(lose ? { lose } : {}),
});

/**
 * A set-piece battle (§17 v0.35 formats; track ENDGAME): a rules variant (`story-survive`,
 * `story-guard-ally`) and, in doubles, an optional partner trainer beside the player.
 */
export const setPieceBattle = (
  trainer: string,
  kind: BattleKind,
  o: { preset: string; format?: 'singles' | 'doubles'; ally?: string },
  win?: EventCmd[],
  lose?: EventCmd[],
): EventCmd => ({
  ...battle(trainer, kind, win, lose),
  preset: o.preset,
  ...(o.format ? { format: o.format } : {}),
  ...(o.ally ? { ally: o.ally } : {}),
});

export const setFlag = (flag: string): EventCmd => ({ cmd: 'setFlag', flag: flagId(flag) });
export const clearFlag = (flag: string): EventCmd => ({ cmd: 'clearFlag', flag: flagId(flag) });

export const when = (expr: FlagExpr, then: EventCmd[], otherwise?: EventCmd[]): EventCmd =>
  otherwise ? { cmd: 'if', when: expr, then, else: otherwise } : { cmd: 'if', when: expr, then };

export const clue = (id: ClueId): EventCmd => ({ cmd: 'story.clue', clue: id });
export const regard = (rival: RivalId, delta: number): EventCmd => ({ cmd: 'story.regard', rival, delta });
export const rivalSlot = (slot: RivalSlot): EventCmd => ({ cmd: 'story.rivalSlot', slot });

/** The suffix of a region's championship marker (`championshipMarker`). */
export const CHAMPIONSHIP_MARKER_SUFFIX = '-championship-registrar';

/**
 * The trainer a region's championship battle names (track GAP-STORYIDS): a marker, not a trainer,
 * spelled as the id of the venue's registrar. The story engine plays it as one battle; the game
 * runs the registrar in its place (the 64-trainer bracket, the High Council and the final stage,
 * `src/game/story/championship.ts`), and the battle's win list plays once the registrar's win has
 * set the championship flag.
 */
export const championshipMarker = (region: string): string => `${region}${CHAMPIONSHIP_MARKER_SUFFIX}`;

/** A world event (`emit`): other systems react to it; the story engine passes it to its host. */
export const emit = (event: string, data?: Record<string, unknown>): EventCmd =>
  data ? { cmd: 'emit', event, data } : { cmd: 'emit', event };

/**
 * Lines by reputation tier (bible §1 rule 2): `newcomer` at count 0–1, `known` at 2–3,
 * `renowned` at 4.
 */
export function byTier(newcomer: EventCmd[], known: EventCmd[], renowned: EventCmd[]): EventCmd {
  return when(`${STORY_COUNT} >= 4`, renowned, [when(`${STORY_COUNT} >= 2`, known, newcomer)]);
}

/** The nested command lists of a command built here. */
function children(c: EventCmd): EventCmd[][] {
  const lists: EventCmd[][] = [];
  for (const key of ['win', 'lose', 'then', 'else'] as const) {
    const v = c[key];
    if (Array.isArray(v)) lists.push(v as EventCmd[]);
  }
  if (Array.isArray(c.branches)) lists.push(...(c.branches as EventCmd[][]));
  return lists;
}

/** The flags a script writes (`setFlag`, `clearFlag`), in source order, once each. */
export function flagsWritten(script: readonly EventCmd[]): FlagId[] {
  const out: FlagId[] = [];
  const visit = (list: readonly EventCmd[]) => {
    for (const c of list) {
      if ((c.cmd === 'setFlag' || c.cmd === 'clearFlag') && typeof c.flag === 'string') {
        const f = c.flag as FlagId;
        if (!out.includes(f)) out.push(f);
      }
      for (const l of children(c)) visit(l);
    }
  };
  visit(script);
  return out;
}

/** A scene; `sets` is what its script writes. */
export function scene(
  id: string,
  regionId: RegionId | 'hub',
  gate: FlagExpr,
  script: EventCmd[],
): StoryScene {
  return { id: sceneId(id), regionId, when: gate, script, sets: flagsWritten(script) };
}

/**
 * A script as the world's interpreter shows it: every `say` speaker id replaced by the
 * speaker's display name (the world's text box prints the speaker as given).
 */
export function withSpeakerNames(
  script: readonly EventCmd[],
  nameOf: (speaker: string) => string,
): EventCmd[] {
  return script.map((c) => {
    const named = (c.cmd === 'say' || c.cmd === 'choose') && typeof c.speaker === 'string';
    const out: EventCmd = named ? { ...c, speaker: nameOf(String(c.speaker)) } : { ...c };
    for (const key of ['win', 'lose', 'then', 'else'] as const) {
      const v = c[key];
      if (Array.isArray(v)) (out as Record<string, unknown>)[key] = withSpeakerNames(v as EventCmd[], nameOf);
    }
    if (Array.isArray(c.branches))
      (out as Record<string, unknown>).branches = (c.branches as EventCmd[][]).map((b) =>
        withSpeakerNames(b, nameOf),
      );
    return out;
  });
}
