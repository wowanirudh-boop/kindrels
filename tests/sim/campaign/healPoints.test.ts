/**
 * Owner decision v0.71 (track FIX-GUIDANCE): a beaten player wakes at the last mending house;
 * roadside healers heal but are not wake-up points, and the game signposts them.
 *
 * - Every roadside healer in the regions' triggers is a heal point the guidance knows, stands in
 *   its area, never sets the respawn point, and is found by `nearestHeal` (the "Next:" heal hint
 *   while the team is hurt, and the wake-up line after a loss) from its own area's entrance.
 * - The wake-up line names the mending house, and the roadside healer when it was nearer.
 */
import { describe, expect, it } from 'vitest';
import { CAPABILITIES, type Capability } from '../../../src/contracts/world';
import { type CompiledArea, compileAreaOrThrow } from '../../../src/engine/world/format';
import { allRegionTriggers, withCampaignPlacements } from '../../../src/game/campaign/world';
import {
  healHintLine,
  healPointsOf,
  nearestHeal,
  roadsideHealers,
  teamHurt,
  wakeLines,
} from '../../../src/game/slice/healPoints';
import { contentAreaSources } from '../../../src/game/world/areas';

const triggers = allRegionTriggers() as unknown as { id: string; areaId?: string; script?: unknown[] }[];
const points = healPointsOf(triggers as never);
const areas = new Map<string, CompiledArea>();
for (const [id, src] of withCampaignPlacements(contentAreaSources())) areas.set(id, compileAreaOrThrow(src));
const deps = { area: (id: string) => areas.get(id), caps: () => new Set<Capability>(CAPABILITIES) };

describe('roadside healers are signposted', () => {
  const roadside = roadsideHealers(points);

  it('knows every roadside healer in the content (people who heal outside a mending house)', () => {
    expect(roadside.length).toBeGreaterThan(0);
    // Every heal outside a mending-house interior is a roadside healer, and none sets the respawn.
    for (const p of points) expect(p.roadside, p.areaId).toBe(!/-mending-house$/.test(p.areaId));
    expect(roadside.map((p) => `${p.areaId}/${p.npc}`)).toContain('glass-dunes/dune-medic');
  });

  it('each roadside healer stands in its area and is what the heal hint finds from that area', () => {
    for (const p of roadside) {
      const a = areas.get(p.areaId);
      expect(a, p.areaId).toBeDefined();
      expect(
        a?.objects.some((o) => o.kind === 'npc' && o.id === p.npc),
        `${p.areaId}/${p.npc}`,
      ).toBe(true);
      const from = { areaId: p.areaId, x: a?.spawn.x ?? 0, y: a?.spawn.y ?? 0 };
      const near = nearestHeal(from, points, deps);
      expect(near, `${p.areaId}: a heal is found`).not.toBeNull();
      // From its own area, the roadside healer is the nearest heal, and the hint names it.
      expect(near?.point.npc, p.areaId).toBe(p.npc);
      expect(healHintLine(near as never)).toContain(p.speaker);
      expect(healHintLine(near as never)).toContain('you wake at mending houses');
    }
  });

  it('a route next to a roadside healer gets the wake-up line naming it as the nearer heal', () => {
    const p = roadside[0];
    if (!p) throw new Error('no roadside healer');
    const a = areas.get(p.areaId) as CompiledArea;
    const near = nearestHeal({ areaId: p.areaId, x: a.spawn.x, y: a.spawn.y }, points, deps);
    const lines = wakeLines('Oasis Rest mending house', near);
    expect(lines[0]).toBe('You woke in Oasis Rest mending house, the last mending house you used.');
    expect(lines[1]).toContain(`Nearer heal for next time: ${p.speaker}`);
    // Next to a mending house, only the wake line.
    expect(wakeLines('X', { steps: 1, areaName: 'A', point: { ...p, roadside: false } })).toHaveLength(1);
  });

  it('the heal hint shows only while the team is hurt', () => {
    const max = () => 100;
    expect(teamHurt([{ hp: 100 }, { hp: 60 }], max)).toBe(false);
    expect(teamHurt([{ hp: 100 }, { hp: 40 }], max)).toBe(true);
    expect(teamHurt([{ hp: 0 }], max)).toBe(true);
  });
});
