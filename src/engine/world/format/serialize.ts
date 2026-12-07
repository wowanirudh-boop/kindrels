/**
 * JSON form of a compiled area, written by `tools/compile-areas`. Typed arrays are stored
 * run-length encoded as [value, count, value, count, …], which keeps large uniform maps small
 * and the output diffable.
 */
import type { CompiledArea } from './compiled';

export const AREA_JSON_FORMAT = 'kindrels-area';
export const AREA_JSON_VERSION = 1;

export interface AreaJson extends Omit<CompiledArea, 'ground' | 'overhead' | 'flags' | 'elevation'> {
  format: typeof AREA_JSON_FORMAT;
  version: number;
  ground: number[];
  overhead: number[];
  flags: number[];
  elevation: number[];
}

export function rleEncode(a: ArrayLike<number>): number[] {
  const out: number[] = [];
  let i = 0;
  while (i < a.length) {
    const v = a[i] ?? 0;
    let n = 1;
    while (i + n < a.length && a[i + n] === v) n++;
    out.push(v, n);
    i += n;
  }
  return out;
}

export function rleDecode<T extends Uint8Array | Uint16Array>(runs: readonly number[], into: T): T {
  let o = 0;
  for (let i = 0; i + 1 < runs.length; i += 2) {
    const v = runs[i] ?? 0;
    const n = runs[i + 1] ?? 0;
    if (o + n > into.length) throw new Error('run-length data is longer than the area');
    into.fill(v, o, o + n);
    o += n;
  }
  if (o !== into.length) throw new Error(`run-length data covers ${o} of ${into.length} tiles`);
  return into;
}

export function areaToJson(a: CompiledArea): AreaJson {
  return {
    ...a,
    format: AREA_JSON_FORMAT,
    version: AREA_JSON_VERSION,
    ground: rleEncode(a.ground),
    overhead: rleEncode(a.overhead),
    flags: rleEncode(a.flags),
    elevation: rleEncode(a.elevation),
  };
}

export function areaFromJson(j: AreaJson): CompiledArea {
  if (j.format !== AREA_JSON_FORMAT || j.version !== AREA_JSON_VERSION)
    throw new Error(`not a version ${AREA_JSON_VERSION} area file`);
  const n = j.width * j.height;
  const { format: _f, version: _v, ...rest } = j;
  return {
    ...rest,
    ground: rleDecode(j.ground, new Uint16Array(n)),
    overhead: rleDecode(j.overhead, new Uint16Array(n)),
    flags: rleDecode(j.flags, new Uint16Array(n)),
    elevation: rleDecode(j.elevation, new Uint8Array(n)),
  };
}
