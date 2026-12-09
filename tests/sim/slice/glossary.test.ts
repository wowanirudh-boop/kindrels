/**
 * Track FIX-GUIDANCE, items 3 and 4: every term the playtests found unexplained (EP, ST, CP, Call,
 * settling in, the capture and run chances, the party lead) has one short line, shown once at
 * first use and listed in Menu → Glossary.
 */
import { describe, expect, it } from 'vitest';
import type { FlagId } from '../../../src/contracts/ids';
import type { FlagState } from '../../../src/contracts/world';
import {
  firstUse,
  glossaryEntries,
  isTermId,
  TERM_IDS,
  TERMS,
  tipSeenFlag,
} from '../../../src/game/slice/glossary';

describe('the glossary', () => {
  it('has one short line for each term the playtests named', () => {
    const terms = glossaryEntries()
      .map((t) => t.term)
      .join(' | ');
    for (const word of ['EP', 'ST', 'CP', 'Call', 'Settling in', 'Capture chance', 'Run', 'Lead'])
      expect(terms).toContain(word);
    for (const t of glossaryEntries()) {
      expect(t.line.length, t.id).toBeLessThanOrEqual(140);
      expect(t.line.split(/(?<=\.)\s/).length, t.id).toBeLessThanOrEqual(3);
    }
    expect(isTermId('ep')).toBe(true);
    expect(isTermId('nope')).toBe(false);
  });

  it('shows each tip once, marking the flag in place', () => {
    const flags: FlagState = {} as FlagState;
    const marked: FlagId[] = [];
    const tf = {
      get: () => flags,
      mark: (f: FlagId) => {
        marked.push(f);
        (flags as Record<string, unknown>)[f] = true;
      },
    };
    for (const id of TERM_IDS) expect(firstUse(tf, id)).toBe(TERMS[id].line);
    for (const id of TERM_IDS) expect(firstUse(tf, id)).toBeNull();
    expect(marked).toEqual(TERM_IDS.map(tipSeenFlag));
  });
});
