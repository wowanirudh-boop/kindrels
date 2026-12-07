import { describe, expect, it } from 'vitest';
import { type FormId, formId } from '../../../contracts/ids';
import { AtlasPool, allocKey } from './atlas';

const ids = (n: number, p = 'f') => Array.from({ length: n }, (_, i) => formId(`${p}${i}`));

/** A pool whose pages hold exactly four 98 × 98 rasters (2 × 2 with the packing gap). */
const pool = (detail = 3) => new AtlasPool({ pageSize: 200, budgets: { icon: 1, detail } });

describe('atlas pages', () => {
  it('packs rasters on shelves and opens pages as needed', () => {
    const a = pool();
    const pages = new Set(ids(8).map((id) => a.allocate(id, 'card', 98, 98).alloc.pageId));
    expect(pages.size).toBe(2);
    expect(a.pageCount('detail')).toBe(2);
  });

  it('keeps icons on their own pages', () => {
    const a = pool();
    const card = a.allocate(formId('a'), 'card', 50, 50).alloc;
    const icon = a.allocate(formId('a'), 'icon', 50, 50).alloc;
    expect(card.pageId).not.toBe(icon.pageId);
  });

  it('evicts the least recently used page when over budget', () => {
    const a = pool(2);
    const [p1, p2, p3] = [ids(4, 'a'), ids(4, 'b'), ids(4, 'c')];
    for (const id of p1 as FormId[]) a.allocate(id, 'card', 98, 98);
    for (const id of p2 as FormId[]) a.allocate(id, 'card', 98, 98);
    a.touch(allocKey((p1 as FormId[])[0] as FormId, 'card'));
    const res = a.allocate((p3 as FormId[])[0] as FormId, 'card', 98, 98);
    expect(res.evicted).toHaveLength(1);
    expect(res.evicted[0]?.allocs.map((x) => x.formId)).toEqual(p2);
    expect(a.get(allocKey((p1 as FormId[])[0] as FormId, 'card'))).toBeDefined();
    expect(a.get(allocKey((p2 as FormId[])[0] as FormId, 'card'))).toBeUndefined();
  });

  it('never evicts a page holding a pinned form', () => {
    const a = pool(2);
    const all = ids(40);
    const pinned = all[1] as FormId;
    a.allocate(all[0] as FormId, 'card', 98, 98);
    a.allocate(pinned, 'rig', 98, 98);
    a.pin(pinned);
    for (const id of all.slice(2)) {
      const res = a.allocate(id, 'card', 98, 98);
      for (const e of res.evicted) expect(e.allocs.map((x) => x.formId)).not.toContain(pinned);
      expect(a.get(allocKey(pinned, 'rig'))).toBeDefined();
    }
    // Pins are counted: two pins need two unpins.
    a.pin(pinned);
    a.unpin(pinned);
    expect(a.isPinned(pinned)).toBe(true);
    a.unpin(pinned);
    expect(a.isPinned(pinned)).toBe(false);
  });

  it('goes over budget rather than evict pinned or protected pages, and counts it', () => {
    const a = pool(1);
    const first = ids(4, 'a');
    for (const id of first) {
      a.allocate(id, 'card', 98, 98);
      a.pin(id);
    }
    const res = a.allocate(formId('x'), 'card', 98, 98);
    expect(res.evicted).toEqual([]);
    expect(a.overBudget).toBe(1);
    expect(a.pageCount('detail')).toBe(2);
    // A page in the request's protect set is not evicted either.
    const b = pool(1);
    const p = b.allocate(formId('a'), 'card', 98, 98).alloc.pageId;
    for (const id of ids(3, 'b')) b.allocate(id, 'card', 98, 98);
    expect(b.allocate(formId('z'), 'card', 98, 98, new Set([p])).evicted).toEqual([]);
  });

  it('rejects a raster larger than a page and a double bake', () => {
    const a = pool();
    expect(() => a.allocate(formId('big'), 'rig', 300, 10)).toThrow(/larger than a page/);
    a.allocate(formId('a'), 'rig', 10, 10);
    expect(() => a.allocate(formId('a'), 'rig', 10, 10)).toThrow(/already baked/);
  });

  it('randomised: pinned forms survive any sequence of allocations', () => {
    let seed = 3;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const a = new AtlasPool({ pageSize: 256, budgets: { icon: 1, detail: 3 } });
    const pinned = new Set<FormId>();
    for (let i = 0; i < 2000; i++) {
      const id = formId(`f${i}`);
      a.allocate(
        id,
        rnd() < 0.5 ? 'card' : 'rig',
        20 + Math.floor(rnd() * 100),
        20 + Math.floor(rnd() * 100),
      );
      if (rnd() < 0.05 && pinned.size < 2) {
        a.pin(id);
        pinned.add(id);
      }
      if (rnd() < 0.03 && pinned.size) {
        const drop = [...pinned][0] as FormId;
        a.unpin(drop);
        pinned.delete(drop);
      }
      for (const p of pinned)
        expect(
          a.get(allocKey(p, 'card')) ?? a.get(allocKey(p, 'rig')),
          `pinned ${p} at step ${i}`,
        ).toBeDefined();
    }
    expect(a.overBudget).toBe(0);
  });
});
