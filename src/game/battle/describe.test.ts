import { describe, expect, it } from 'vitest';
import type { BattleEvent } from '../../contracts/battle';
import type { ItemId, KindrelUid, MoveId } from '../../contracts/ids';
import { type DescribeContext, describeEvent } from './describe';

const ctx: DescribeContext = {
  nameOf: (uid) => ({ a: 'Puffwick', b: 'Clodskip' })[uid as string] ?? '?',
  moveName: (id) => ({ 'mud-fling': 'Mud Fling', tackle: 'Tackle' })[id as string] ?? id,
  movesOf: (uid) => (uid === ('b' as KindrelUid) ? (['mud-fling', 'tackle'] as MoveId[]) : []),
  comboName: (id) => id,
  callName: (id) => id,
  itemName: (id) => (id === ('mending-salve' as ItemId) ? 'Mending Salve' : id),
  wild: false,
  trainerName: 'Mudlark Hob',
};
const ev = (e: Record<string, unknown>) => e as unknown as BattleEvent;

describe('battle log lines (track FIX1)', () => {
  it('names the Kindrel an item was used on', () => {
    const line = describeEvent(
      ev({ kind: 'item', side: 0, itemId: 'mending-salve', target: { side: 0, slot: 0, uid: 'a' } }),
      ctx,
    );
    expect(line).toEqual(['You used Mending Salve on Puffwick.']);
  });

  it('names the revealed Moves', () => {
    const line = describeEvent(
      ev({ kind: 'reveal', who: { side: 1, slot: 0, uid: 'b' }, moves: true, talents: false }),
      ctx,
    );
    expect(line).toEqual(['Clodskip’s Moves were revealed: Mud Fling, Tackle.']);
  });

  it('keeps the plain reveal line when no Moves are known', () => {
    const { movesOf: _, ...bare } = ctx;
    const line = describeEvent(
      ev({ kind: 'reveal', who: { side: 1, slot: 0, uid: 'b' }, moves: true, talents: false }),
      bare,
    );
    expect(line).toEqual(['Clodskip’s Moves were revealed.']);
  });
});
