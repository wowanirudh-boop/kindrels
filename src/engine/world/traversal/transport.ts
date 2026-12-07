/**
 * Fixed transport (world-regions draft §3.5): gondolas, wind lifts and the Iron Capital metro.
 * They are not items and not creatures: a line is a list of stops, and riding it is a warp
 * from one stop to another that takes a ride's time. Arrival puts the player one tile past the
 * stop on its exit side, as a warp does. There is no glide item (v0.55).
 */
import type { AreaId } from '../../../contracts/ids';
import { DIR_DELTA, type Direction } from '../format';

export const TRANSPORT_KINDS = ['gondola', 'wind-lift', 'metro'] as const;
export type TransportKind = (typeof TRANSPORT_KINDS)[number];

/** Ride time per leg (between neighbouring stops), by kind. Presentation only; tunable. */
export const RIDE_MS_PER_LEG: Readonly<Record<TransportKind, number>> = Object.freeze({
  gondola: 2400,
  'wind-lift': 1600,
  metro: 1200,
});

export interface TransportStop {
  id: string;
  areaId: AreaId;
  /** The stop's tile (a kiosk or the car door): the player faces it and confirms. */
  x: number;
  y: number;
  /** The side an arriving player steps out to. */
  exit: Direction;
  name: string;
}

export interface TransportLine {
  id: string;
  kind: TransportKind;
  name: string;
  /** In line order; a two-stop line is a gondola or lift, a longer one a metro. */
  stops: readonly TransportStop[];
  /** Overrides `RIDE_MS_PER_LEG[kind]`. */
  msPerLeg?: number;
}

export interface Ride {
  lineId: string;
  kind: TransportKind;
  from: TransportStop;
  to: TransportStop;
  legs: number;
  durationMs: number;
  arrival: { areaId: AreaId; x: number; y: number; facing: Direction };
}

/** The stop on a tile, if any. */
export function stopAt(
  lines: readonly TransportLine[],
  areaId: string,
  x: number,
  y: number,
): { line: TransportLine; stop: TransportStop } | null {
  for (const line of lines)
    for (const stop of line.stops)
      if (stop.areaId === areaId && stop.x === x && stop.y === y) return { line, stop };
  return null;
}

/** Where a ride from `fromId` can go: every other stop of the line, in line order. */
export function destinations(line: TransportLine, fromId: string): TransportStop[] {
  return line.stops.filter((s) => s.id !== fromId);
}

export function planRide(line: TransportLine, fromId: string, toId: string): Ride {
  const fi = line.stops.findIndex((s) => s.id === fromId);
  const ti = line.stops.findIndex((s) => s.id === toId);
  const from = line.stops[fi];
  const to = line.stops[ti];
  if (!from || !to) throw new Error(`line "${line.id}" has no stop "${!from ? fromId : toId}"`);
  if (fi === ti) throw new Error(`a ride on "${line.id}" needs two different stops`);
  const legs = Math.abs(ti - fi);
  const { dx, dy } = DIR_DELTA[to.exit];
  return {
    lineId: line.id,
    kind: line.kind,
    from,
    to,
    legs,
    durationMs: legs * (line.msPerLeg ?? RIDE_MS_PER_LEG[line.kind]),
    arrival: { areaId: to.areaId, x: to.x + dx, y: to.y + dy, facing: to.exit },
  };
}

/** Problems with a line definition (for the validators and the content tests). */
export function checkLine(line: TransportLine): string[] {
  const out: string[] = [];
  if (line.stops.length < 2) out.push(`line "${line.id}" needs at least two stops`);
  if (line.kind !== 'metro' && line.stops.length !== 2)
    out.push(`a ${line.kind} has exactly two stops; "${line.id}" has ${line.stops.length}`);
  const ids = new Set<string>();
  for (const s of line.stops) {
    if (ids.has(s.id)) out.push(`line "${line.id}" repeats stop "${s.id}"`);
    ids.add(s.id);
  }
  return out;
}
