/**
 * The reachable-doors check (track TOWNLIFE-CORE, integrator request after Highbough Hall's door
 * was boxed in by its sign and a route trainer): it finds a door whose front is walled off by
 * people and signs, and a quest giver nobody can walk up to.
 */
import { describe, expect, it } from 'vitest';
import type { AreaId } from '../../../src/contracts/ids';
import { type CompiledArea, DIR_DELTA } from '../../../src/engine/world/format';
import { allCmds, blockedDoors, gameTriggers, placedAreas } from './analysis';

/** `area/npc` of every person whose talk starts a quest. */
const GIVER_IDS = new Set(
  gameTriggers()
    .filter((t) => t.on === 'interact' && allCmds(t.script).some((c) => c.cmd === 'quest'))
    .map((t) => `${t.areaId}/${t.target}`),
);

/** The areas with signs added around (x, y) on every side but `keep`. */
function boxIn(
  areas: ReadonlyMap<AreaId, CompiledArea>,
  a: CompiledArea,
  x: number,
  y: number,
  keep?: { x: number; y: number },
): Map<AreaId, CompiledArea> {
  const signs = Object.values(DIR_DELTA)
    .map((d) => ({ x: x + d.dx, y: y + d.dy }))
    .filter((p) => !(keep && p.x === keep.x && p.y === keep.y))
    .filter((p) => !a.objects.some((o) => o.x === p.x && o.y === p.y))
    .map((p, i) => ({ kind: 'sign' as const, id: `test-box-${i}`, x: p.x, y: p.y, text: 'x' }));
  const out = new Map(areas);
  out.set(a.meta.id as AreaId, { ...a, objects: [...a.objects, ...signs] });
  return out;
}

describe('reachable doors', () => {
  const areas = placedAreas();

  it('a hall door boxed in by signs and people is caught, on both sides', () => {
    const town = [...areas.values()].find(
      (a) =>
        a.meta.kind === 'town' && a.warps.some((w) => areas.get(w.to.areaId as AreaId)?.meta.kind === 'hall'),
    );
    if (!town) throw new Error('no town with a hall');
    const door = town.warps.find((w) => areas.get(w.to.areaId as AreaId)?.meta.kind === 'hall');
    if (!door) throw new Error('no hall door');
    const front = { x: door.x + DIR_DELTA[door.exit].dx, y: door.y + DIR_DELTA[door.exit].dy };
    expect(blockedDoors(areas).filter((b) => b.area === town.meta.id && b.what.endsWith(door.id))).toEqual(
      [],
    );
    const boxed = blockedDoors(boxIn(areas, town, front.x, front.y, door)).filter(
      (b) => b.area === town.meta.id,
    );
    expect(boxed.map((b) => b.what)).toEqual(
      expect.arrayContaining([`warp ${door.id}`, `arrival ${door.id}`]),
    );
  });

  it('a quest giver walled in by signs is caught', () => {
    const giver = findGiver(areas);
    if (!giver) throw new Error('no quest giver in the game');
    const boxed = blockedDoors(boxIn(areas, giver.area, giver.x, giver.y));
    expect(boxed.some((b) => b.what === `giver ${giver.id}`)).toBe(true);
  });
});

/** A quest giver standing in a town (the first one found). */
function findGiver(areas: ReadonlyMap<AreaId, CompiledArea>) {
  for (const a of areas.values()) {
    if (a.meta.kind !== 'town') continue;
    for (const o of a.objects) {
      if (o.kind !== 'npc') continue;
      if (GIVER_IDS.has(`${a.meta.id}/${o.id}`)) return { area: a, id: o.id, x: o.x, y: o.y };
    }
  }
  return undefined;
}
