/**
 * The story's event commands (story draft §4; world-regions draft §3.8). `EventCmd` is an
 * open record (`{ cmd, ...args }`); these are the commands the story engine understands.
 * `story.*` are the namespaced commands the story area registers with the interpreter.
 */
import type { ClueId, FlagId, RivalId, SpeakerId } from '../../contracts/ids';
import type { EventCmd, FlagExpr, RivalSlot } from '../../contracts/story';
import { flagsReadBy } from './flagExpr';

export const STORY_CMDS = {
  say: 'say',
  choose: 'choose',
  battle: 'battle',
  setFlag: 'setFlag',
  clearFlag: 'clearFlag',
  var: 'var',
  if: 'if',
  clue: 'story.clue',
  regard: 'story.regard',
  rivalSlot: 'story.rivalSlot',
} as const;

export interface SayCmd extends EventCmd {
  cmd: 'say';
  speaker: SpeakerId;
  /** One dialogue box: 1–3 lines (the tone lint checks it). */
  lines: string[];
}
export interface ChooseCmd extends EventCmd {
  cmd: 'choose';
  options: string[];
  /** One command list per option; missing lists do nothing. */
  branches?: EventCmd[][];
}
export interface BattleCmd extends EventCmd {
  cmd: 'battle';
  trainer?: string;
  win?: EventCmd[];
  /** With no `lose` list a loss aborts the scene, which stays unplayed (no forced losses, D8). */
  lose?: EventCmd[];
}
export interface SetFlagCmd extends EventCmd {
  cmd: 'setFlag';
  flag: FlagId;
  value?: boolean | number;
}
export interface ClearFlagCmd extends EventCmd {
  cmd: 'clearFlag';
  flag: FlagId;
}
export interface VarCmd extends EventCmd {
  cmd: 'var';
  flag: FlagId;
  set?: number;
  add?: number;
}
export interface IfCmd extends EventCmd {
  cmd: 'if';
  when: FlagExpr;
  then: EventCmd[];
  else?: EventCmd[];
}
export interface ClueCmd extends EventCmd {
  cmd: 'story.clue';
  clue: ClueId;
}
export interface RegardCmd extends EventCmd {
  cmd: 'story.regard';
  rival: RivalId;
  delta: number;
}
/** Plays the rival beats the scheduler placed in this slot of the current expedition. */
export interface RivalSlotCmd extends EventCmd {
  cmd: 'story.rivalSlot';
  slot: RivalSlot;
}

export type StoryCmd =
  | SayCmd
  | ChooseCmd
  | BattleCmd
  | SetFlagCmd
  | ClearFlagCmd
  | VarCmd
  | IfCmd
  | ClueCmd
  | RegardCmd
  | RivalSlotCmd;

/** Typed constructors, so scripts are checked where they are written. */
export const cmd = {
  say: (speaker: SpeakerId, ...lines: string[]): SayCmd => ({ cmd: 'say', speaker, lines }),
  choose: (options: string[], branches?: EventCmd[][]): ChooseCmd =>
    branches ? { cmd: 'choose', options, branches } : { cmd: 'choose', options },
  battle: (trainer: string, win?: EventCmd[], lose?: EventCmd[]): BattleCmd => ({
    cmd: 'battle',
    trainer,
    ...(win ? { win } : {}),
    ...(lose ? { lose } : {}),
  }),
  setFlag: (flag: FlagId, value?: boolean | number): SetFlagCmd =>
    value === undefined ? { cmd: 'setFlag', flag } : { cmd: 'setFlag', flag, value },
  clearFlag: (flag: FlagId): ClearFlagCmd => ({ cmd: 'clearFlag', flag }),
  varSet: (flag: FlagId, set: number): VarCmd => ({ cmd: 'var', flag, set }),
  varAdd: (flag: FlagId, add: number): VarCmd => ({ cmd: 'var', flag, add }),
  if: (when: FlagExpr, then: EventCmd[], otherwise?: EventCmd[]): IfCmd =>
    otherwise ? { cmd: 'if', when, then, else: otherwise } : { cmd: 'if', when, then },
  clue: (clue: ClueId): ClueCmd => ({ cmd: 'story.clue', clue }),
  regard: (rival: RivalId, delta: number): RegardCmd => ({ cmd: 'story.regard', rival, delta }),
  rivalSlot: (slot: RivalSlot): RivalSlotCmd => ({ cmd: 'story.rivalSlot', slot }),
};

/** Narrows an open `EventCmd` to a known story command, checking its arguments' shapes. */
export function asStoryCmd(c: EventCmd): StoryCmd | null {
  const arr = (v: unknown) => Array.isArray(v);
  const str = (v: unknown) => typeof v === 'string';
  switch (c.cmd) {
    case 'say':
      return str(c.speaker) && arr(c.lines) ? (c as SayCmd) : null;
    case 'choose':
      return arr(c.options) && (c.branches === undefined || arr(c.branches)) ? (c as ChooseCmd) : null;
    case 'battle':
      return c as BattleCmd;
    case 'setFlag':
    case 'clearFlag':
      return str(c.flag) ? (c as SetFlagCmd | ClearFlagCmd) : null;
    case 'var':
      return str(c.flag) ? (c as VarCmd) : null;
    case 'if':
      return str(c.when) && arr(c.then) ? (c as IfCmd) : null;
    case 'story.clue':
      return str(c.clue) ? (c as ClueCmd) : null;
    case 'story.regard':
      return str(c.rival) && typeof c.delta === 'number' ? (c as RegardCmd) : null;
    case 'story.rivalSlot':
      return str(c.slot) ? (c as RivalSlotCmd) : null;
    default:
      return null;
  }
}

/** The nested command lists of one command (branches of `choose`, `battle`, `if`). */
export function childLists(c: EventCmd): EventCmd[][] {
  const s = asStoryCmd(c);
  if (!s) return [];
  switch (s.cmd) {
    case 'choose':
      return s.branches ?? [];
    case 'battle':
      return [s.win ?? [], s.lose ?? []];
    case 'if':
      return [s.then, s.else ?? []];
    default:
      return [];
  }
}

/** Visits every command of a script, depth first, in source order. */
export function walkScript(script: readonly EventCmd[], visit: (c: EventCmd) => void): void {
  for (const c of script) {
    visit(c);
    for (const list of childLists(c)) walkScript(list, visit);
  }
}

/** The flags a script writes (`setFlag`, `clearFlag`, `var`). */
export function flagsSetByScript(script: readonly EventCmd[]): FlagId[] {
  const out: FlagId[] = [];
  walkScript(script, (c) => {
    const s = asStoryCmd(c);
    if (s && (s.cmd === 'setFlag' || s.cmd === 'clearFlag' || s.cmd === 'var') && !out.includes(s.flag))
      out.push(s.flag);
  });
  return out;
}

/** The flags a script reads (`if` conditions). */
export function flagsReadByScript(script: readonly EventCmd[]): FlagId[] {
  const out: FlagId[] = [];
  const add = (f: FlagId) => {
    if (!out.includes(f)) out.push(f);
  };
  walkScript(script, (c) => {
    const s = asStoryCmd(c);
    if (s?.cmd === 'if') for (const f of flagsReadBy(s.when)) add(f);
  });
  return out;
}

/** The rival slots a script opens, with repeats. */
export function slotsOpenedBy(script: readonly EventCmd[]): RivalSlot[] {
  const out: RivalSlot[] = [];
  walkScript(script, (c) => {
    const s = asStoryCmd(c);
    if (s?.cmd === 'story.rivalSlot') out.push(s.slot);
  });
  return out;
}

/** Every dialogue box of a script. */
export function sayBoxes(script: readonly EventCmd[]): SayCmd[] {
  const out: SayCmd[] = [];
  walkScript(script, (c) => {
    const s = asStoryCmd(c);
    if (s?.cmd === 'say') out.push(s);
  });
  return out;
}
