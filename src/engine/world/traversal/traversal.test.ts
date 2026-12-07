import { describe, expect, it } from 'vitest';
import type { AreaId, ItemId } from '../../../contracts/ids';
import { CAPABILITIES, type Capability } from '../../../contracts/world';
import { createRng } from '../../rng';
import {
  type AreaSource,
  compileAreaOrThrow,
  type Legend,
  stepSpeed,
  TILE_FLAGS,
  tryStep,
  WALK_TILES_PER_S,
} from '../format';
import {
  CAPABILITY_TILES,
  capabilitiesFrom,
  capabilityOfItem,
  checkLine,
  DEFAULT_DIG_WEIGHTS,
  DEFAULT_TRAVEL_ITEMS,
  DIG_REFILL_STEPS,
  type DigLedger,
  destinations,
  digSpot,
  digSpotKey,
  planRide,
  rollDigTable,
  stopAt,
  type TransportLine,
} from './index';

const LEGEND: Legend = {
  '.': { tile: 'floor' },
  '~': { tile: 'water', flags: ['WATER'] },
  c: { tile: 'cliff', flags: ['CLIMB'] },
  d: { tile: 'dark', flags: ['DARK'] },
  v: { tile: 'dive', flags: ['DIVE'] },
};

/** A corridor per gated tile: the player stands at x = 0 and steps right onto it. */
const SRC: AreaSource = {
  id: 'cap-lab',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Capability lab',
  climate: 'plains',
  legend: LEGEND,
  ground: ['.~', '.c', '.d', '.v', '..'],
};
const AREA = compileAreaOrThrow(SRC);
const ROW: Record<string, number> = { water: 0, climb: 1, light: 2, dive: 3 };

const caps = (...c: Capability[]) => new Set<Capability>(c);
const enters = (cap: Capability, held: ReadonlySet<Capability>) =>
  tryStep(AREA, 0, ROW[cap] ?? 4, 0, 'right', { caps: held }).ok;

describe('capabilities', () => {
  it('each tile-gating capability opens only its own tiles', () => {
    for (const held of ['water', 'climb', 'light', 'dive'] as const)
      for (const tile of ['water', 'climb', 'light', 'dive'] as const)
        expect(enters(tile, caps(held)), `${held} on ${tile}`).toBe(held === tile);
    for (const other of ['sand', 'dig', 'skate'] as const)
      for (const tile of ['water', 'climb', 'light', 'dive'] as const)
        expect(enters(tile, caps(other))).toBe(false);
  });

  it('sand removes only the deep-sand slowdown', () => {
    const sand = TILE_FLAGS.DEEP_SAND;
    expect(stepSpeed('run', 0, sand, caps()).tilesPerS).toBe(WALK_TILES_PER_S / 2);
    expect(stepSpeed('run', 0, sand, caps('sand')).mode).toBe('run');
    for (const other of CAPABILITIES.filter((c) => c !== 'sand'))
      expect(stepSpeed('run', 0, sand, caps(other)).tilesPerS).toBe(WALK_TILES_PER_S / 2);
  });

  it('skate only speeds up ground movement', () => {
    expect(stepSpeed('skate', 0, 0, caps()).mode).toBe('run');
    expect(stepSpeed('skate', 0, 0, caps('skate')).mode).toBe('skate');
    expect(CAPABILITY_TILES.skate).toBe(0);
  });

  it('dig opens only digging', () => {
    const ledger = memLedger();
    const rng = createRng(1);
    for (const other of CAPABILITIES.filter((c) => c !== 'dig'))
      expect(digSpot('dig-x-1', ledger, 0, DEFAULT_DIG_WEIGHTS, caps(other), rng)).toEqual({
        ok: false,
        reason: 'no-capability',
      });
    expect(digSpot('dig-x-1', ledger, 0, DEFAULT_DIG_WEIGHTS, caps('dig'), rng).ok).toBe(true);
  });

  it('comes from owned travel items', () => {
    const owned = new Set<string>(['reed-skiff', 'survey-pick', 'tide-pearl']);
    expect([...capabilitiesFrom((id) => owned.has(id))].sort()).toEqual(['dig', 'water']);
    const local = [{ capability: 'water' as const, itemId: 'raft-kit' as ItemId }];
    expect([...capabilitiesFrom((id) => id === 'raft-kit', local)]).toEqual(['water']);
    expect(capabilityOfItem('grapple-line')).toBe('climb');
    expect(capabilityOfItem('tide-pearl')).toBeNull();
    expect(Object.keys(DEFAULT_TRAVEL_ITEMS).sort()).toEqual([...CAPABILITIES].sort());
  });
});

const GONDOLA: TransportLine = {
  id: 'cliff-gondola',
  kind: 'gondola',
  name: 'Cliff gondola',
  stops: [
    { id: 'base', areaId: 'fx-meadow' as AreaId, x: 3, y: 4, exit: 'down', name: 'Base' },
    { id: 'top', areaId: 'fx-lane' as AreaId, x: 10, y: 2, exit: 'left', name: 'Top' },
  ],
};
const LIFT: TransportLine = {
  id: 'shelf-lift',
  kind: 'wind-lift',
  name: 'Wind lift',
  stops: [
    { id: 'low', areaId: 'fx-lane' as AreaId, x: 1, y: 1, exit: 'right', name: 'Low' },
    { id: 'high', areaId: 'fx-meadow' as AreaId, x: 5, y: 5, exit: 'up', name: 'High' },
  ],
};
const METRO: TransportLine = {
  id: 'metro',
  kind: 'metro',
  name: 'Metro',
  msPerLeg: 1000,
  stops: ['a', 'b', 'c', 'd'].map((id, i) => ({
    id,
    areaId: `m-${id}` as AreaId,
    x: i,
    y: 0,
    exit: 'down' as const,
    name: id,
  })),
};

describe('fixed transport', () => {
  it('a gondola rides both ways and lands one tile past the stop', () => {
    const up = planRide(GONDOLA, 'base', 'top');
    expect(up.arrival).toEqual({ areaId: 'fx-lane', x: 9, y: 2, facing: 'left' });
    expect(up.durationMs).toBe(2400);
    expect(planRide(GONDOLA, 'top', 'base').arrival).toEqual({
      areaId: 'fx-meadow',
      x: 3,
      y: 5,
      facing: 'down',
    });
  });

  it('a wind lift rides between its stops', () => {
    const r = planRide(LIFT, 'low', 'high');
    expect(r).toMatchObject({ kind: 'wind-lift', legs: 1, durationMs: 1600 });
    expect(r.arrival).toEqual({ areaId: 'fx-meadow', x: 5, y: 4, facing: 'up' });
  });

  it('the metro charges a ride per leg and lists the other stops', () => {
    expect(planRide(METRO, 'a', 'd')).toMatchObject({ legs: 3, durationMs: 3000 });
    expect(destinations(METRO, 'b').map((s) => s.id)).toEqual(['a', 'c', 'd']);
  });

  it('finds the stop on a tile', () => {
    expect(stopAt([GONDOLA, LIFT], 'fx-lane', 1, 1)?.stop.id).toBe('low');
    expect(stopAt([GONDOLA, LIFT], 'fx-lane', 2, 1)).toBeNull();
  });

  it('checks line definitions', () => {
    expect([GONDOLA, LIFT, METRO].flatMap(checkLine)).toEqual([]);
    expect(checkLine({ ...METRO, kind: 'gondola' })).toHaveLength(1);
    expect(() => planRide(GONDOLA, 'base', 'base')).toThrow();
  });
});

function memLedger(): DigLedger & { map: Map<string, number> } {
  const map = new Map<string, number>();
  return { map, lastDug: (s) => map.get(s), record: (s, n) => void map.set(s, n) };
}

describe('excavation', () => {
  it('refills a spot after 400 steps walked, never sooner', () => {
    const ledger = memLedger();
    const rng = createRng(3);
    const spot = digSpotKey('fx-cave', 'spot-1');
    expect(spot).toBe('dig-fx-cave-spot-1');
    const first = digSpot(spot, ledger, 50, DEFAULT_DIG_WEIGHTS, caps('dig'), rng);
    expect(first).toMatchObject({ ok: true, firstDig: true });
    expect(digSpot(spot, ledger, 50 + DIG_REFILL_STEPS - 1, DEFAULT_DIG_WEIGHTS, caps('dig'), rng)).toEqual({
      ok: false,
      reason: 'not-ready',
      stepsLeft: 1,
    });
    const again = digSpot(spot, ledger, 50 + DIG_REFILL_STEPS, DEFAULT_DIG_WEIGHTS, caps('dig'), rng);
    expect(again).toMatchObject({ ok: true, firstDig: false });
    expect(ledger.map.get(spot)).toBe(450);
  });

  it('rolls the seeded table by weight (fossils 8%)', () => {
    const rng = createRng(4);
    const n = 100_000;
    let fossils = 0;
    for (let i = 0; i < n; i++) if (rollDigTable(DEFAULT_DIG_WEIGHTS, rng).kind === 'fossil') fossils++;
    expect(Math.abs(fossils / n - 0.08)).toBeLessThan(0.02);
  });

  it('picks an item of the rolled kind', () => {
    const table = [{ kind: 'mineral' as const, weight: 1, itemIds: ['iron-ore', 'blue-quartz'] as ItemId[] }];
    const r = rollDigTable(table, createRng(5));
    expect(['iron-ore', 'blue-quartz']).toContain(r.itemId);
  });
});
