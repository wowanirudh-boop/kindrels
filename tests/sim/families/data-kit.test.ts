/** The family data kit's slot matching and batch parsing (tools/family-data). */
import { describe, expect, it } from 'vitest';
import { type FamilySlot, matchSlot } from '../../../tools/family-data/build';
import { loadBriefs, parseBatch } from '../../../tools/family-data/main';

const slot = (types: string[][], parentless = false): FamilySlot =>
  ({
    slot: 'zz-x3-01',
    kind: 'exclusive',
    shape: 'three',
    home: 'terrace',
    regions: ['terrace'],
    forms: types.map((t, i) => ({
      slot: `zz-x3-01-${'abc'[i]}`,
      stage: i + 1,
      role: i === 0 ? 'stage1' : i === types.length - 1 ? 'final' : 'middle',
      types: t,
      ...(i > 0 && !parentless ? { from: `zz-x3-01-${'abc'[i - 1]}` } : {}),
    })),
  }) as FamilySlot;

describe('family data kit', () => {
  const shag = loadBriefs().get('slateling');

  it('matches a brief to a slot by stage, parent and types (type order ignored)', () => {
    expect(shag).toBeDefined();
    const hit = matchSlot(shag as never, slot([['normal'], ['rock', 'normal'], ['normal', 'rock']]));
    expect([...(hit?.values() ?? [])].map((f) => f.slot)).toEqual(['zz-x3-01-a', 'zz-x3-01-b', 'zz-x3-01-c']);
  });

  it('rejects a slot with other types or parents', () => {
    expect(matchSlot(shag as never, slot([['normal'], ['rock'], ['normal', 'rock']]))).toBeNull();
    expect(
      matchSlot(shag as never, slot([['normal'], ['normal', 'rock'], ['normal', 'rock']], true)),
    ).toBeNull();
  });

  it('reads slots and reserved letters from a batch file', () => {
    const text = [
      'Name initial letters reserved for this batch: **f i** (every new family …).',
      '| Family slot | Kind | Shape | Regions | Forms |',
      '|---|---|---|---|---|',
      '| sw-leg-01 | exclusive | legendary | starwell | sw-leg-01: 1, legendary, dark |',
      '| sh-m-01 | shared | multi | terrace | … |',
    ].join('\n');
    expect(parseBatch(text)).toEqual({ slots: ['sw-leg-01', 'sh-m-01'], letters: ['f', 'i'] });
  });
});

describe('family data kit with a slot', () => {
  it('takes the field index, home region and regions from the slot', async () => {
    const { buildFamily } = await import('../../../tools/family-data/build');
    const { CONTENT } = await import('../../../content/index');
    const s = slot([['normal'], ['normal', 'rock'], ['normal', 'rock']]);
    s.home = 'fjord';
    const built = buildFamily({
      brief: loadBriefs().get('slateling') as never,
      slot: s,
      indexes: new Map([
        ['zz-x3-01-a', 11],
        ['zz-x3-01-b', 12],
        ['zz-x3-01-c', 13],
      ]),
      moves: CONTENT.moves.values(),
      chart: CONTENT.typeChart,
    });
    expect(built.data.forms.map((f) => f.index)).toEqual([11, 12, 13]);
    expect(built.data.family.homeRegion).toBe('fjord');
    expect(built.data.forms.map((f) => f.evolutions.map((e) => e.ep))).toEqual([[100], [450], []]);
  });
});
