/**
 * The tone lint for dialogue (story draft §3.8; S2 acceptance): at most 90 characters a
 * line, at most 3 lines a box, and no banned words. The banned list is configuration, so
 * the bible can supply it later. Pure.
 */
import type { EventCmd, StoryScene } from '../../contracts/story';
import { sayBoxes } from './commands';

export const MAX_LINE_CHARS = 90;
export const MAX_BOX_LINES = 3;

export interface ToneOptions {
  maxLineChars?: number;
  maxBoxLines?: number;
  /** Words or phrases, matched case-insensitively on word boundaries. */
  banned?: readonly string[];
}

export interface ToneIssue {
  rule: 'line-length' | 'box-lines' | 'empty-box' | 'banned-word';
  /** The box's position in the input (0-based), and the line's, when the issue is one line's. */
  box: number;
  line?: number;
  message: string;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** One case-insensitive matcher per banned entry; letters or digits may not touch either end. */
function bannedMatchers(banned: readonly string[]): { word: string; re: RegExp }[] {
  return banned
    .map((w) => w.trim())
    .filter((w) => w.length > 0)
    .map((word) => ({
      word,
      re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(word).replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}])`, 'iu'),
    }));
}

/** Checks dialogue boxes, each a list of lines. Characters are counted as code points. */
export function lintDialogue(boxes: readonly (readonly string[])[], opts: ToneOptions = {}): ToneIssue[] {
  const maxChars = opts.maxLineChars ?? MAX_LINE_CHARS;
  const maxLines = opts.maxBoxLines ?? MAX_BOX_LINES;
  const matchers = bannedMatchers(opts.banned ?? []);
  const issues: ToneIssue[] = [];
  boxes.forEach((lines, box) => {
    if (lines.length === 0) issues.push({ rule: 'empty-box', box, message: 'a dialogue box has no lines' });
    if (lines.length > maxLines)
      issues.push({
        rule: 'box-lines',
        box,
        message: `${lines.length} lines in one box; at most ${maxLines}`,
      });
    lines.forEach((text, line) => {
      const n = [...text].length;
      if (n > maxChars)
        issues.push({
          rule: 'line-length',
          box,
          line,
          message: `${n} characters in one line; at most ${maxChars}`,
        });
      for (const m of matchers)
        if (m.re.test(text))
          issues.push({ rule: 'banned-word', box, line, message: `banned word "${m.word}"` });
    });
  });
  return issues;
}

/** Checks every `say` box of a script, branches included. */
export function lintScriptTone(script: readonly EventCmd[], opts: ToneOptions = {}): ToneIssue[] {
  return lintDialogue(
    sayBoxes(script).map((b) => b.lines),
    opts,
  );
}

/** Checks every scene; issues carry the scene id. */
export function lintScenesTone(
  scenes: readonly StoryScene[],
  opts: ToneOptions = {},
): (ToneIssue & { sceneId: string })[] {
  return scenes.flatMap((s) => lintScriptTone(s.script, opts).map((i) => ({ ...i, sceneId: s.id })));
}
