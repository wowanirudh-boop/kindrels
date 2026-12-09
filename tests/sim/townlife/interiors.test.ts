/**
 * Service-room plans (track TOWNLIFE-CORE, owner direction v0.69 ruling 3): every ready plan
 * builds, compiles and keeps the counter readable; the classic rooms are what they were; and the
 * plan check refuses rooms that break the counter rules.
 */
import { describe, expect, it } from 'vitest';
import {
  CARE_PLANS,
  checkInteriorPlan,
  FURNISHING,
  type InteriorPlan,
  STORE_PLANS,
} from '../../../content/_lib/interiors';
import { mendingHouseArea, SERVICE_NPCS, storeArea } from '../../../content/_lib/services';
import { materialOf } from '../../../content/art/environment/materials';
import type { Legend } from '../../../src/contracts/area';
import { compileArea } from '../../../src/engine/world/format';
import { roomFingerprint } from './analysis';

const HINTS = { water: false, encounter: false, solid: true, sand: false, climb: false, stairs: false };
const opts = { town: 'testtown', regionId: 'tidewater' as never, name: 'Testtown' };

describe('ready plans', () => {
  for (const [name] of Object.entries(CARE_PLANS)) {
    it(`mending house "${name}" compiles with the healer at the counter`, () => {
      const a = mendingHouseArea({ ...opts, style: { plan: name as keyof typeof CARE_PLANS } });
      const { area, issues } = compileArea(a);
      expect(issues).toEqual([]);
      expect(area?.objects.find((o) => o.id === SERVICE_NPCS.healer)).toBeDefined();
      expect(area?.objects.find((o) => o.id === SERVICE_NPCS.coach)).toBeDefined();
    });
  }
  for (const [name] of Object.entries(STORE_PLANS)) {
    it(`store "${name}" compiles with the clerk at the counter`, () => {
      const a = storeArea({ ...opts, style: { plan: name as keyof typeof STORE_PLANS } });
      const { area, issues } = compileArea(a);
      expect(issues).toEqual([]);
      expect(area?.objects.find((o) => o.id === SERVICE_NPCS.clerk)).toBeDefined();
    });
  }

  it('no two ready plans are the same room', () => {
    const care = Object.keys(CARE_PLANS).map((p) =>
      roomFingerprint(mendingHouseArea({ ...opts, style: { plan: p as keyof typeof CARE_PLANS } })),
    );
    const store = Object.keys(STORE_PLANS).map((p) =>
      roomFingerprint(storeArea({ ...opts, style: { plan: p as keyof typeof STORE_PLANS } })),
    );
    expect(new Set(care).size).toBe(care.length);
    expect(new Set(store).size).toBe(store.length);
  });

  it('tiles, props and signs make a classic room its own', () => {
    const plain = roomFingerprint(mendingHouseArea(opts));
    const dressed = mendingHouseArea({
      ...opts,
      style: { floor: 'interior-planks', props: [{ id: 'net-crate', x: 1, y: 8 }], notice: 'Nets mended.' },
    });
    expect(roomFingerprint(dressed)).not.toBe(plain);
    expect(compileArea(dressed).issues).toEqual([]);
  });

  it('every furnishing tile has a material of its own', () => {
    for (const e of Object.values(FURNISHING)) expect(materialOf(e.tile, HINTS).fallback, e.tile).toBe(false);
  });
});

describe('the classic rooms are unchanged', () => {
  it('mending house', () => {
    const a = mendingHouseArea(opts);
    expect(a.ground[4]).toBe('WkkkkkfkkkkkW');
    expect(a.ground.length).toBe(10);
    expect(Object.keys(a.legend).sort()).toEqual(['D', 'P', 'Q', 'S', 'W', 'f', 'k', 'm']);
    expect(a.objects?.map((o) => `${o.id}@${o.x},${o.y}`)).toEqual([
      'healer@6,4',
      'visitor@2,7',
      'resident@10,5',
      'coach@10,7',
      'notice@1,5',
    ]);
    expect(a.spawn).toEqual({ x: 6, y: 8, facing: 'up' });
  });

  it('store', () => {
    const a = storeArea(opts);
    expect(a.objects?.map((o) => `${o.id}@${o.x},${o.y}`)).toEqual([
      'shop-clerk@6,4',
      'shopper@9,7',
      'notice@1,5',
    ]);
  });
});

describe('the plan check refuses rooms that break the counter rules', () => {
  const legend: Legend = {
    W: { tile: 'inner-wall', flags: ['SOLID'] },
    f: { tile: 'floor' },
    m: { tile: 'mat' },
    k: { tile: 'desk', flags: ['SOLID'] },
    D: { tile: 'service-door' },
    ...FURNISHING,
  };
  const good: InteriorPlan = {
    ground: ['WWWWWWW', 'WfffffW', 'WkkfkkW', 'WfffffW', 'WfffffW', 'WWWDWWW'],
    keeper: { x: 3, y: 2 },
    folk: [{ x: 1, y: 4 }],
    notice: { x: 5, y: 3 },
  };
  const bad = (p: Partial<InteriorPlan>) => () => checkInteriorPlan({ ...good, ...p }, legend, 'test');

  it('accepts a good plan', () => {
    expect(checkInteriorPlan(good, legend, 'test').door).toEqual({ x: 3, y: 5 });
  });
  it('no door', () => {
    expect(bad({ ground: ['WWWWWWW', 'WfffffW', 'WkkfkkW', 'WfffffW', 'WfffffW', 'WWWWWWW'] })).toThrow(
      /door/,
    );
  });
  it('keeper not in a counter gap', () => {
    expect(bad({ keeper: { x: 1, y: 3 } })).toThrow(/gap/);
  });
  it('a counter of two tiles', () => {
    expect(bad({ ground: ['WWWWWWW', 'WfffffW', 'WfkfkfW', 'WfffffW', 'WfffffW', 'WWWDWWW'] })).toThrow(
      /two tiles on a side/,
    );
  });
  it('the counter front walled off', () => {
    expect(
      bad({
        ground: ['WWWWWWWWW', 'WfffffffW', 'WkkkfkkkW', 'WffcfcffW', 'WfffcfffW', 'WDWWWWWWW'],
        keeper: { x: 4, y: 2 },
        folk: [{ x: 2, y: 4 }],
        notice: { x: 1, y: 3 },
      }),
    ).toThrow(/cannot be reached/);
  });
  it('a way round the counter', () => {
    expect(
      bad({
        ground: ['WWWWWWWWW', 'WfffffffW', 'WfkkfkkfW', 'WfffffffW', 'WfffffffW', 'WWWWDWWWW'],
        keeper: { x: 4, y: 2 },
      }),
    ).toThrow(/wall or a solid fitting/);
  });
  it('a visitor on the counter front', () => {
    expect(bad({ folk: [{ x: 3, y: 3 }] })).toThrow(/front of the counter/);
  });
  it('a visitor in the doorway', () => {
    expect(bad({ folk: [{ x: 3, y: 4 }] })).toThrow(/blocks the door/);
  });
});

describe('more of a town in its rooms', () => {
  it('a plan with more visitor spots gets visitor-3…, and the townsfolk builder speaks for them', async () => {
    const { serviceFolkIds } = await import('../../../content/_lib/services');
    const { townsfolkFor } = await import('../../../content/_lib/townsfolk');
    expect(serviceFolkIds('care', 4)).toEqual(['visitor', 'resident', 'visitor-3', 'visitor-4']);
    expect(serviceFolkIds('store', 2)).toEqual(['shopper', 'shopper-2']);
    const plan = {
      ...CARE_PLANS.classic,
      folk: [...CARE_PLANS.classic.folk, { x: 3, y: 8, facing: 'up' as const }],
    };
    const a = mendingHouseArea({ ...opts, style: { plan } });
    expect(a.objects?.some((o) => o.id === 'visitor-3')).toBe(true);
    const lines = [['Hi.']] as const;
    const ts = townsfolkFor('tidewater').mendingHouse('testtown', {
      greeting: ['a'],
      farewell: ['b'],
      folk: [1, 2, 3].map((i) => ({ speaker: `P${i}`, lines })),
    });
    expect(ts.map((t) => t.target)).toContain('visitor-3');
  });
});

describe('service buildings of other sizes', () => {
  it('stamps a 7 × 3 building with its door in the middle of the front row', async () => {
    const { withServices } = await import('../../../content/_lib/services');
    const town = {
      id: 'tt',
      regionId: 'tidewater' as never,
      kind: 'town' as const,
      name: 'T',
      climate: 'coast' as const,
      legend: { '.': { tile: 'grass' } },
      ground: Array.from({ length: 8 }, () => '.'.repeat(12)),
    };
    const out = withServices(town, { care: { x: 1, y: 1, w: 7, h: 3 } });
    expect(out.warps?.find((w) => w.id === 'mending-door')).toMatchObject({ x: 4, y: 3 });
    expect(() => withServices(town, { care: { x: 1, y: 1, w: 2, h: 3 } })).toThrow(/3 × 2/);
  });
});
