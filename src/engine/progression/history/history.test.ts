import { describe, expect, it } from 'vitest';
import {
  addNotable,
  emptyHistory,
  hasMetForm,
  MAX_NOTABLE_ENTRIES,
  meetForms,
  pinNotable,
  recordBattle,
  visitRegion,
} from './history';

const entry = (i: number) => ({ kind: 'big-ko', gameDay: i, regionId: 'tidewater' as const, text: `e${i}` });

describe('lifetime record', () => {
  it('counts battles by kind and outcome', () => {
    let h = recordBattle(emptyHistory(), 'wild', 'won');
    h = recordBattle(h, 'wild', 'lost');
    h = recordBattle(h, 'hall', 'none');
    expect(h.battles).toEqual({ wild: { fought: 2, won: 1, lost: 1 }, hall: { fought: 1, won: 0, lost: 0 } });
  });

  it('adds regions once', () => {
    const h = visitRegion(visitRegion(emptyHistory(), 'fjord'), 'fjord');
    expect(h.regionsVisited).toEqual(['fjord']);
  });

  it('caps notable entries, dropping the oldest unpinned first', () => {
    let h = emptyHistory();
    for (let i = 0; i < MAX_NOTABLE_ENTRIES; i++) h = addNotable(h, entry(i));
    h = pinNotable(h, 0, true);
    h = addNotable(h, entry(100));
    expect(h.notable).toHaveLength(MAX_NOTABLE_ENTRIES);
    expect(h.notable[0]?.gameDay).toBe(0);
    expect(h.notable[1]?.gameDay).toBe(2);
    expect(h.notable.at(-1)?.gameDay).toBe(100);
    expect(pinNotable(h, 0, false).notable[0]).toEqual(entry(0));
  });

  it('keeps a bitset of forms met', () => {
    let h = meetForms(emptyHistory(), [1, 9, 800]);
    expect([1, 9, 800].every((i) => hasMetForm(h, i))).toBe(true);
    expect(hasMetForm(h, 2)).toBe(false);
    expect(hasMetForm(h, 801)).toBe(false);
    const same = meetForms(h, [9]);
    expect(same).toBe(h);
    h = meetForms(h, [2]);
    expect(hasMetForm(h, 2)).toBe(true);
    expect(atob(h.formsMet)).toHaveLength(101);
  });
});
