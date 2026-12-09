/**
 * The glossary and first-use tips (track FIX-GUIDANCE; speedrun playtests: EP, ST, CP, Call,
 * "settling in" and the capture chances were never explained where they first appeared, and the
 * party lead was hidden knowledge).
 *
 * - Each term has one short line. The first time a term shows up in play, its line shows once as
 *   a tip (`firstUse`); a flag `tip-<id>-seen` keeps it from showing again (no new save slice).
 * - Menu → Glossary lists every term at any time.
 */
import type { FlagId } from '../../contracts/ids';
import type { FlagState } from '../../contracts/world';

export const TERM_IDS = ['lead', 'stamina', 'calls', 'cp', 'settling', 'capture', 'run', 'ep'] as const;
export type TermId = (typeof TERM_IDS)[number];

export interface Term {
  id: TermId;
  /** The term as the screen shows it. */
  term: string;
  /** One short line. */
  line: string;
}

export const TERMS: Readonly<Record<TermId, Term>> = Object.freeze({
  lead: {
    id: 'lead',
    term: 'Lead',
    line: 'Lead: the first Kindrel in your party is sent out first in every battle. Change it in Menu, Party, with Move.',
  },
  stamina: {
    id: 'stamina',
    term: 'ST (stamina)',
    line: 'ST is stamina: each move spends some, and Rest restores it. A Kindrel at 0 ST is slower.',
  },
  calls: {
    id: 'calls',
    term: 'Call',
    line: 'Calls are your own trainer commands in battle (the Call button), paid with CP. Your class makes two of them stronger.',
  },
  cp: {
    id: 'cp',
    term: 'CP (Call points)',
    line: 'CP are Call points: they build up as the battle goes on, and when one of your Kindrels faints. Calls spend them.',
  },
  settling: {
    id: 'settling',
    term: 'Settling in',
    line: 'Settling in: a Kindrel just sent out must stay in for a few turns before it can be switched out.',
  },
  capture: {
    id: 'capture',
    term: 'Capture chance',
    line: 'Capture chance (Low, Fair, Good, with a %) is the chance one orb holds. Lower HP, sleep or another status, and better orbs raise it.',
  },
  run: {
    id: 'run',
    term: 'Run chance',
    line: 'Run: a faster Kindrel always gets away; otherwise the chance starts at 50% and rises with every try.',
  },
  ep: {
    id: 'ep',
    term: 'EP (evolution points)',
    line: 'EP are evolution points, earned in battle and by exploring. With enough EP a Kindrel can evolve (Menu, Party).',
  },
});

/** True for a known term id. */
export function isTermId(id: string): id is TermId {
  return (TERM_IDS as readonly string[]).includes(id);
}

/** The flag that keeps a term's tip from showing again. */
export function tipSeenFlag(id: TermId): FlagId {
  return `tip-${id}-seen` as FlagId;
}

/** True once a term's tip has shown. */
export function tipSeen(flags: FlagState, id: TermId): boolean {
  return (flags as Record<string, unknown>)[tipSeenFlag(id)] === true;
}

/**
 * What `firstUse` reads and writes. In play, `mark` goes through the script engine's `setFlag`,
 * which changes the save's flags in place (the world keeps the same object; replacing it would be
 * undone by the world's next save).
 */
export interface TipFlags {
  get(): FlagState;
  mark(flag: FlagId): void;
}

/**
 * A term's tip the first time it shows up, marking it seen; null when it has shown before. The
 * caller shows the line.
 */
export function firstUse(flags: TipFlags, id: TermId): string | null {
  if (tipSeen(flags.get(), id)) return null;
  flags.mark(tipSeenFlag(id));
  return TERMS[id].line;
}

/** The glossary's entries, in menu order. */
export function glossaryEntries(): Term[] {
  return TERM_IDS.map((id) => TERMS[id]);
}
