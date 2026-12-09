/**
 * Where the team can be healed (track FIX-GUIDANCE; owner decision v0.71: a beaten player wakes
 * at the last mending house used; roadside healers, "hut menders", heal but are not wake-up
 * points, and the game signposts them so a player can find the nearer heal).
 *
 * - The heal points are read from the regions' own triggers: every person whose script runs the
 *   heal command. A mending house healer also sets the respawn point; a roadside healer does not.
 * - `nearestHeal` walks the real routes (`findRoute`) from where the player stands, within the
 *   region, to the first heal point. The "Next:" line names it while the team is hurt, and the
 *   wake-up text after a loss names a roadside healer that was nearer than the mending house.
 */
import type { AreaId } from '../../contracts/ids';
import type { Capability } from '../../contracts/world';
import type { CompiledArea, CompiledGate } from '../../engine/world/format';
import { findRoute } from '../../engine/world/traversal';
import { HEAL_COMMAND } from './world';

/** A person who heals the team. */
export interface HealPoint {
  areaId: string;
  /** The npc object's id in that area. */
  npc: string;
  /** Who heals, e.g. "Caravan medic Idris". */
  speaker: string;
  /** True for a roadside healer: it heals but is not a wake-up point. */
  roadside: boolean;
}

type Cmd = { cmd?: string; speaker?: string; then?: unknown; else?: unknown; [k: string]: unknown };
type AnyTrigger = { on?: string; areaId?: string; target?: string; script?: readonly unknown[] };

/** Every command in a script, nested branches included. */
function commands(script: readonly unknown[] | undefined, out: Cmd[] = []): Cmd[] {
  for (const c of script ?? []) {
    if (!c || typeof c !== 'object') continue;
    const cmd = c as Cmd;
    out.push(cmd);
    for (const v of Object.values(cmd)) if (Array.isArray(v)) commands(v, out);
  }
  return out;
}

/** The heal points among `triggers` (interact triggers whose script heals). */
export function healPointsOf(triggers: readonly AnyTrigger[]): HealPoint[] {
  const out: HealPoint[] = [];
  for (const t of triggers) {
    if (t.on !== 'interact' || !t.areaId || !t.target) continue;
    const cmds = commands(t.script);
    if (!cmds.some((c) => c.cmd === HEAL_COMMAND || c.cmd === 'heal')) continue;
    const speaker = cmds.find((c) => c.cmd === 'say' && typeof c.speaker === 'string')?.speaker ?? 'Healer';
    out.push({
      areaId: t.areaId,
      npc: t.target,
      speaker,
      roadside: !cmds.some((c) => c.cmd === 'setRespawn'),
    });
  }
  return out;
}

/** The roadside healers among the heal points. */
export function roadsideHealers(points: readonly HealPoint[]): HealPoint[] {
  return points.filter((p) => p.roadside);
}

export interface NearestHealDeps {
  area(id: string): CompiledArea | undefined;
  caps(): ReadonlySet<Capability>;
  gateOpen?: (gate: CompiledGate, area: CompiledArea) => boolean;
}

/** The nearest heal point by walking, and the steps to it. */
export interface NearHeal {
  point: HealPoint;
  steps: number;
  /** The heal point's area name. */
  areaName: string;
}

/**
 * The heal point nearest to `from` by walking, within the start area's region (`only` narrows the
 * points, e.g. to roadside healers); null when none is reachable.
 */
export function nearestHeal(
  from: { areaId: string; x: number; y: number },
  points: readonly HealPoint[],
  d: NearestHealDeps,
  only?: (p: HealPoint) => boolean,
): NearHeal | null {
  const start = d.area(from.areaId);
  if (!start) return null;
  const region = start.meta.regionId;
  // The tiles beside each heal point's person, by area.
  const spots = new Map<string, { p: HealPoint; x: number; y: number }[]>();
  for (const p of points) {
    if (only && !only(p)) continue;
    const a = d.area(p.areaId);
    if (!a || a.meta.regionId !== region) continue;
    const o = a.objects.find((x) => x.kind === 'npc' && x.id === p.npc);
    if (!o) continue;
    const list = spots.get(p.areaId) ?? [];
    list.push({ p, x: o.x, y: o.y });
    spots.set(p.areaId, list);
  }
  if (spots.size === 0) return null;
  let hit: { p: HealPoint } | undefined;
  const r = findRoute(
    from,
    (a, x, y) => {
      const s = spots.get(a.meta.id)?.find((q) => Math.abs(q.x - x) + Math.abs(q.y - y) <= 1);
      if (s) hit = s;
      return s !== undefined;
    },
    (id: AreaId) => d.area(id),
    {
      caps: d.caps(),
      inScope: (a) => a.meta.regionId === region,
      ...(d.gateOpen ? { gateOpen: d.gateOpen } : {}),
    },
  );
  if (!r || !hit) return null;
  const point = hit.p;
  return { point, steps: r.steps, areaName: d.area(point.areaId)?.meta.name ?? point.areaId };
}

/** True when some party Kindrel has fainted or is under half its HP. */
export function teamHurt(party: readonly { hp: number }[], maxHp: (k: { hp: number }) => number): boolean {
  return party.some((k) => k.hp <= 0 || k.hp < maxHp(k) / 2);
}

/** The "Next:" line's heal hint while the team is hurt. */
export function healHintLine(h: NearHeal): string {
  const where = h.point.roadside ? `${h.areaName} (heals, but you wake at mending houses)` : h.areaName;
  return `Team hurt? Nearest heal: ${h.point.speaker}, ${where}, about ${h.steps} steps.`;
}

/** The wake-up line after a loss: where the player woke, and a nearer roadside heal if there was one. */
export function wakeLines(wokeIn: string, nearer: NearHeal | null): string[] {
  const lines = [`You woke in ${wokeIn}, the last mending house you used.`];
  if (nearer?.point.roadside)
    lines.push(
      `Nearer heal for next time: ${nearer.point.speaker} in ${nearer.areaName}. They rest your team, though you still wake at a mending house.`,
    );
  return lines;
}
