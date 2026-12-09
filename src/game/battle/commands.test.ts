import { describe, expect, it } from 'vitest';
import { bagButtonReason } from './commands';
import { bt } from './strings';

describe('the battle Bag button says why it is off (FIX-MENUS)', () => {
  it('items not allowed in this battle', () => {
    expect(bagButtonReason('none', [{ count: 3 }])).toBe(bt('why.noItems'));
    expect(bt('why.noItems')).toMatch(/not allowed in this battle/);
  });
  it('no healing items owned: not "None left"', () => {
    expect(bagButtonReason('unlimited', [])).toBe(bt('why.noBattleItems'));
    expect(bagButtonReason('unlimited', [{ count: 0, disabledReason: bt('why.noneLeft') }])).toBe(
      bt('why.noBattleItems'),
    );
    expect(bt('why.noBattleItems')).toMatch(/You have no/);
  });
  it('the item limit or no one to help comes from the items; usable items enable it', () => {
    const cap = bt('why.itemCap', { max: 2 });
    expect(bagButtonReason('perBattle', [{ count: 2, disabledReason: cap }])).toBe(cap);
    expect(bagButtonReason('unlimited', [{ count: 2 }])).toBeUndefined();
  });
});
