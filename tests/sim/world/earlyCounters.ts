/**
 * Early counters (track WD-CORE): can each first partner find, before a region's first hall, a
 * wild Kindrel that is not walled by that hall's type? Pure: it computes the per-region table
 * and renders it as markdown; it writes no files (the test does, behind `WRITE_COUNTERS=1`).
 *
 * Definitions (the rule `early-counters.test.ts` asserts):
 *
 * - First hall: the region's hall with the lowest `storyPos`. Each region's intro pointer is
 *   cross-checked (`INTRO_FIRST_HALL`): the town it names must be the town whose door leads to
 *   that hall. A hall whose identity is not a type (no `identity`, e.g. a doubles hall) makes
 *   the region N/A, which counts as a pass, with a note.
 * - Reachable before the first hall: the region's areas reached from `hubArea`'s spawn by
 *   walking only (no capabilities), through seams, warps and gates that stay inside the region,
 *   never entering a hall area (`floodFill` with an in-region predicate that excludes every hall
 *   area). A second, informational set adds the travel items the walk itself can pick up
 *   (the same fixpoint as the region validator's `checkReachability`, item objects of any
 *   `via`, story flags not modelled). The rule uses the walking-only set.
 * - Catchable: a slot of a habitat whose zone rect contains at least one reached tile in a
 *   reached area (so a water or fishing zone off the walkable ground does not count), and whose
 *   form is a stage-1 form.
 * - Level (k = 0, the region visited first, when Kindrels know the fewest moves): a slot rolls
 *   at most `levelAt(bandFor(0), relLevel[1])`; a player then trains a catch up to the first
 *   hall master's ace level at k = 0 (the highest member level `npcMemberLevel` gives at the
 *   top of the master's `relLevel`, Normal difficulty). Moves are learned up to
 *   max(slot level, ace level); the starters likewise up to max(STARTER_LEVEL, ace level).
 * - Counter for hall type H: a catchable species with a damaging move (not status, power > 0)
 *   of one of its own types (same-type attack), learned by that level, whose effectiveness
 *   against [H] is at least 1. Grade SE (> 1) or NEUTRAL (= 1). The master's team types do not
 *   matter; only the hall's main type.
 * - Best counter per starter: SE before NEUTRAL; then a counter sharing no type with the starter;
 *   then the highest slot weight; then the higher move power; then the form id.
 * - A region passes when every starter has a counter (or the region is N/A).
 */
import { CONTENT } from '../../../content/index';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { FormDef } from '../../../src/contracts/form';
import type { AreaId, FormId, RegionId, TypeId } from '../../../src/contracts/ids';
import type { MoveDef } from '../../../src/contracts/move';
import type { HallDef } from '../../../src/contracts/trainer';
import type { Capability, HabitatDef, HabitatSlot } from '../../../src/contracts/world';
import { effectiveness } from '../../../src/engine/battle/types';
import { learnsetUpTo } from '../../../src/engine/progression/kindrel/create';
import { npcMemberLevel } from '../../../src/engine/scaling/level';
import { type CompiledArea, inRect } from '../../../src/engine/world/format';
import { floodFill, type Reached } from '../../../src/engine/world/validate/reach';
import { type RegionPack, regionPacks, regionStarters } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';

/**
 * The first partners and their level, as `src/game/slice/game.ts` sets them (`STARTER_FORMS`,
 * `STARTER_LEVEL`); the test pins these equal to the game's constants.
 */
/** A region's own three first partners (owner direction v0.63; `content/regions/<r>/starters.ts`). */
export function startersOf(region: RegionId | string): readonly FormId[] {
  return regionStarters(region).choices;
}
export const STARTER_LVL = 5;

/** The k the table is evaluated at: the region visited first. */
export const EVAL_K = 0;

/**
 * The town each region's intro (or arrival guide) points to as the first hall's, with its source,
 * to cross-check the lowest-storyPos hall. `null` town: the intro names no hall town.
 */
export const INTRO_FIRST_HALL: Readonly<
  Record<string, { town: string | null; types: readonly TypeId[]; source: string }>
> = {
  tidewater: {
    town: 'stiltmoor',
    types: ['water', 'grass'] as TypeId[],
    source:
      'content/regions/tidewater/story/world.ts, Wren: "The first hall is in Stiltmoor, next door east: Water and Grass types."',
  },
  terrace: {
    town: 'stepvale',
    types: ['grass', 'normal'] as TypeId[],
    source:
      'content/regions/terrace/story/intro.ts: "First goal: head east to Stepvale. Its hall tests stamina against Grass and Normal types."',
  },
  starwell: {
    town: 'canyonmouth',
    types: ['rock'] as TypeId[],
    source:
      'content/regions/starwell/story/spine.ts, Canyonmouth arrival: "The hall here trains Rock types." (a town greeting, not a first-hall pointer)',
  },
  fjord: {
    town: 'harrowhaven',
    types: [],
    source:
      'content/regions/fjord/story/spine.ts, Kett: "Try our hall across the street first. Sigrun will toughen you up." (Sigrun Vale is the Harrowhaven master)',
  },
  canopy: {
    town: 'rootfall',
    types: ['bug', 'grass'] as TypeId[],
    source:
      'content/regions/canopy/story/spine.ts: "The first hall is in Rootfall, just east. Its master uses Bug and Grass types."',
  },
  'sky-shelf': {
    town: 'anchorrest',
    types: ['astra'] as TypeId[],
    source:
      'content/regions/sky-shelf/story/intro.ts: "The first hall is Starstone Hall, in Anchorrest. Astra types."',
  },
  'iron-capital': {
    town: 'foundry-ward',
    types: ['metal'] as TypeId[],
    source:
      'content/regions/iron-capital/story/intro.ts: "The first hall is in Foundry Ward, straight east. It uses metal types."',
  },
  'first-wilds': {
    town: 'emberroot',
    types: [],
    source:
      'content/regions/first-wilds/story/hooks.ts, objective: "Head east to Emberroot and meet the Order’s Steward." (an arrival objective; no explicit first-hall pointer)',
  },
};

export type Grade = 'SE' | 'NEUTRAL';

export interface Counter {
  formId: FormId;
  formName: string;
  types: readonly TypeId[];
  moveId: string;
  moveName: string;
  moveType: TypeId;
  movePower: number;
  eff: number;
  grade: Grade;
  habitatId: string;
  areaId: AreaId;
  areaName: string;
  weight: number;
  /** The highest level the slot rolls at k = 0. */
  slotLevel: number;
  /** The level moves are counted up to: max(slot level, ace level). */
  learnLevel: number;
}

export interface StarterRow {
  formId: FormId;
  formName: string;
  types: readonly TypeId[];
  /** The starter's own best same-type damaging move vs the hall type, by the hall. */
  ownBest: { moveId: string; moveName: string; moveType: TypeId; eff: number } | null;
  best: Counter | null;
}

export interface RegionCounters {
  regionId: RegionId;
  regionName: string;
  hall: {
    id: string;
    name: string;
    areaId: AreaId;
    /** The town whose door leads into the hall, if found. */
    townId: AreaId | null;
    storyPos: number;
    identity: TypeId | null;
    masterId: string;
    aceLevel: number;
  } | null;
  /** Walking only (the rule). */
  walkAreas: AreaId[];
  /** With the travel items picked up on the way (informational). */
  itemAreas: AreaId[];
  itemCaps: Capability[];
  /** Every counter found (one entry per species: its best placement and move). */
  counters: Counter[];
  starters: StarterRow[];
  /** N/A: the first hall has no type identity. */
  na: boolean;
  pass: boolean;
  notes: string[];
}

const db = CONTENT;
const chart = db.typeChart;

const formOf = (id: FormId | string): FormDef => {
  const f = db.forms.get(id as FormId);
  if (!f) throw new Error(`unknown form ${id}`);
  return f;
};

export const typeName = (t: TypeId | string): string =>
  String(t).charAt(0).toUpperCase() + String(t).slice(1);

/** Same-type damaging moves of a form learned by `level`, best first against `vs`. */
function stabMoves(form: FormDef, level: number, vs: TypeId): { move: MoveDef; eff: number }[] {
  const out: { move: MoveDef; eff: number }[] = [];
  for (const id of learnsetUpTo(form, level)) {
    const m = db.moves.get(id);
    if (!m || m.category === 'status' || m.power <= 0 || !form.types.includes(m.type)) continue;
    out.push({ move: m, eff: effectiveness(chart, m.type, [vs]) });
  }
  return out.sort((a, b) => b.eff - a.eff || b.move.power - a.move.power || (a.move.id < b.move.id ? -1 : 1));
}

/** The ace level of a hall master at k: the highest member level at the top of its relLevel. */
function aceLevel(pack: RegionPack, hall: HallDef, k: number): number {
  const master = pack.trainers.find((t) => t.id === hall.hallMasterId);
  const band = bandFor(k);
  if (!master) return levelAt(band, hall.relLevel[1]);
  const top = master.relLevel[1];
  let best = 0;
  for (const [i, m] of master.team.members.entries())
    best = Math.max(best, npcMemberLevel(band, top, i, m.offset ?? 0, 'normal'));
  return best;
}

function rectReached(
  set: Set<number> | undefined,
  a: CompiledArea,
  r: readonly [number, number, number, number],
) {
  if (!set) return false;
  for (const i of set) if (inRect(r, i % a.width, Math.floor(i / a.width))) return true;
  return false;
}

function reachedAreas(r: Reached): AreaId[] {
  return [...r.entries()]
    .filter(([, s]) => s.size > 0)
    .map(([id]) => id)
    .sort();
}

/** The fill with travel items picked up on the way (the validator's fixpoint), hall areas excluded. */
function fillWithItems(
  pack: RegionPack,
  areas: ReadonlyMap<AreaId, CompiledArea>,
  start: { areaId: AreaId; x: number; y: number },
  inRegion: (a: CompiledArea) => boolean,
): { reached: Reached; caps: Capability[] } {
  const capOf = new Map<string, Capability>(
    pack.def.travelItems.map((t) => [t.itemId as string, t.capability]),
  );
  const own = [...areas.values()].filter(inRegion);
  const items = own.flatMap((a) =>
    a.objects.flatMap((o) =>
      o.kind === 'item' && capOf.has(o.itemId) ? [{ a, o, cap: capOf.get(o.itemId) }] : [],
    ),
  );
  const caps = new Set<Capability>();
  const order: Capability[] = [];
  let reached = floodFill(start, areas, caps, inRegion);
  for (;;) {
    let grew = false;
    for (const it of items) {
      if (!it.cap || caps.has(it.cap)) continue;
      const s = reached.get(it.a.meta.id as AreaId);
      const w = it.a.width;
      const near = [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx = 0, dy = 0]) => s?.has((it.o.y + dy) * w + it.o.x + dx));
      if (near) {
        caps.add(it.cap);
        order.push(it.cap);
        grew = true;
      }
    }
    if (!grew) break;
    reached = floodFill(start, areas, caps, inRegion);
  }
  return { reached, caps: order };
}

function better(a: Counter, b: Counter, starterTypes: readonly TypeId[]): number {
  const se = (c: Counter) => (c.grade === 'SE' ? 1 : 0);
  const apart = (c: Counter) => (c.types.some((t) => starterTypes.includes(t)) ? 0 : 1);
  return (
    se(b) - se(a) ||
    apart(b) - apart(a) ||
    b.weight - a.weight ||
    b.movePower - a.movePower ||
    (a.formId < b.formId ? -1 : a.formId > b.formId ? 1 : 0)
  );
}

/** The table for one region. */
export function regionCounters(pack: RegionPack, k = EVAL_K): RegionCounters {
  const areas = allAreas();
  const notes: string[] = [];
  const regionId = pack.id;
  const hallAreas = new Set<string>(pack.halls.map((h) => h.areaId as string));
  for (const a of areas.values())
    if (a.meta.regionId === regionId && a.meta.kind === 'hall') hallAreas.add(a.meta.id);
  const inRegion = (a: CompiledArea) => a.meta.regionId === regionId && !hallAreas.has(a.meta.id);
  const hub = areas.get(pack.def.hubArea);
  if (!hub) throw new Error(`${regionId}: hub area ${pack.def.hubArea} is not compiled`);
  const start = { areaId: hub.meta.id as AreaId, x: hub.spawn.x, y: hub.spawn.y };
  const walk = floodFill(start, areas, new Set(), inRegion);
  const withItems = fillWithItems(pack, areas, start, inRegion);

  const sortedHalls = [...pack.halls].sort((a, b) => a.storyPos - b.storyPos || (a.id < b.id ? -1 : 1));
  const first = sortedHalls[0];
  const base: RegionCounters = {
    regionId,
    regionName: pack.def.name,
    hall: null,
    walkAreas: reachedAreas(walk),
    itemAreas: reachedAreas(withItems.reached),
    itemCaps: withItems.caps,
    counters: [],
    starters: [],
    na: true,
    pass: true,
    notes,
  };
  if (!first) {
    notes.push('The region has no halls yet: N/A.');
    return base;
  }
  if (sortedHalls[1] && sortedHalls[1].storyPos === first.storyPos)
    notes.push(
      `Halls ${first.id} and ${sortedHalls[1].id} share the lowest storyPos; the first by id is used.`,
    );

  const townId =
    ([...areas.values()].find(
      (a) =>
        a.meta.regionId === regionId &&
        !hallAreas.has(a.meta.id) &&
        a.warps.some((w) => w.to.areaId === first.areaId),
    )?.meta.id as AreaId | undefined) ?? null;
  const intro = INTRO_FIRST_HALL[regionId];
  if (!intro) notes.push('No intro pointer is recorded for this region.');
  else if (intro.town && townId && intro.town !== townId)
    notes.push(
      `Disagreement: the lowest-storyPos hall (${first.id}) is entered from ${townId}, but the intro points to ${intro.town} (${intro.source}).`,
    );
  else notes.push(`Intro cross-check: agrees on ${intro.town ?? 'no town'} (${intro.source}).`);
  if (intro && first.identity && intro.types.length > 0 && !intro.types.includes(first.identity))
    notes.push(
      `Disagreement: the hall's identity is ${typeName(first.identity)}, but the intro names ${intro.types.map(typeName).join(' and ')}.`,
    );

  const ace = aceLevel(pack, first, k);
  const hallArea = areas.get(first.areaId);
  base.hall = {
    id: first.id,
    name: hallArea?.meta.name ?? first.id,
    areaId: first.areaId,
    townId,
    storyPos: first.storyPos,
    identity: first.identity ?? null,
    masterId: first.hallMasterId,
    aceLevel: ace,
  };
  const catchable = catchableSlots(pack, areas, walk, base.walkAreas, k);
  const H = first.identity;
  if (!H) {
    notes.push(
      `The first hall's identity is not a type (format ${first.format}, "${first.philosophy}"): N/A, counted as a pass.`,
    );
    for (const t of intro?.types ?? []) {
      const rows = starterRows(pack.id, countersVs(catchable, t, ace), t, ace);
      notes.push(
        `Disagreement: the intro names ${typeName(t)} types for this hall. Informational, against ${typeName(t)}: ${rows
          .map((r) => `${r.formName} → ${r.best ? `${r.best.formName} (${r.best.grade})` : 'MISSING'}`)
          .join(', ')}.`,
      );
    }
    return base;
  }
  base.na = false;
  base.counters = countersVs(catchable, H, ace);
  base.starters = starterRows(pack.id, base.counters, H, ace);
  base.pass = base.starters.every((s) => s.best !== null);
  return base;
}

interface Catchable {
  form: FormDef;
  slot: HabitatSlot;
  habitatId: string;
  areaId: AreaId;
  areaName: string;
  slotLevel: number;
}

/** Stage-1 slots of habitat zones the walk touches. */
function catchableSlots(
  pack: RegionPack,
  areas: ReadonlyMap<AreaId, CompiledArea>,
  walk: Reached,
  walkAreas: readonly AreaId[],
  k: number,
): Catchable[] {
  const habitats = new Map<string, HabitatDef>(pack.habitats.map((h) => [h.id as string, h]));
  const band = bandFor(k);
  const out: Catchable[] = [];
  for (const areaId of walkAreas) {
    const a = areas.get(areaId);
    if (!a) continue;
    const set = walk.get(areaId);
    for (const z of a.habitats) {
      const h = habitats.get(z.habitatId as string);
      if (!h || !rectReached(set, a, z.rect)) continue;
      for (const slot of h.slots) {
        const form = db.forms.get(slot.formId);
        if (form?.stage !== 1) continue;
        out.push({
          form,
          slot,
          habitatId: h.id,
          areaId,
          areaName: a.meta.name,
          slotLevel: levelAt(band, slot.relLevel[1]),
        });
      }
    }
  }
  return out;
}

/** Every counter to type H, one per species (its best placement and move), best first. */
function countersVs(catchable: readonly Catchable[], H: TypeId, ace: number): Counter[] {
  const best = new Map<FormId, Counter>();
  for (const c of catchable) {
    const learnLevel = Math.max(c.slotLevel, ace);
    const top = stabMoves(c.form, learnLevel, H)[0];
    if (!top || top.eff < 1) continue;
    const counter: Counter = {
      formId: c.form.id,
      formName: c.form.name,
      types: c.form.types,
      moveId: top.move.id,
      moveName: top.move.name,
      moveType: top.move.type,
      movePower: top.move.power,
      eff: top.eff,
      grade: top.eff > 1 ? 'SE' : 'NEUTRAL',
      habitatId: c.habitatId,
      areaId: c.areaId,
      areaName: c.areaName,
      weight: c.slot.weight,
      slotLevel: c.slotLevel,
      learnLevel,
    };
    const prev = best.get(c.form.id);
    if (!prev || better(counter, prev, []) < 0) best.set(c.form.id, counter);
  }
  return [...best.values()].sort((x, y) => better(x, y, []));
}

function starterRows(region: RegionId, counters: readonly Counter[], H: TypeId, ace: number): StarterRow[] {
  return startersOf(region).map((id) => {
    const f = formOf(id);
    const own = stabMoves(f, Math.max(STARTER_LVL, ace), H)[0];
    const pick = [...counters].sort((x, y) => better(x, y, f.types))[0] ?? null;
    return {
      formId: f.id,
      formName: f.name,
      types: f.types,
      ownBest: own
        ? { moveId: own.move.id, moveName: own.move.name, moveType: own.move.type, eff: own.eff }
        : null,
      best: pick,
    };
  });
}

/** The table for every region, in canonical region order. */
export function earlyCounters(k = EVAL_K): RegionCounters[] {
  return [...regionPacks().values()].map((p) => regionCounters(p, k));
}

// --- Markdown ---

const effText = (e: number): string => (e === 0 ? '0×' : e === 0.25 ? '¼×' : e === 0.5 ? '½×' : `${e}×`);
const types = (ts: readonly TypeId[]) => ts.map(typeName).join('/');
const areaName = (id: string) => allAreas().get(id as AreaId)?.meta.name ?? id;

function counterCell(c: Counter | null): string {
  if (!c) return '**MISSING**';
  return `${c.formName} (${types(c.types)}), ${c.moveName} (${typeName(c.moveType)} ${c.movePower}), ${c.grade} ${effText(c.eff)}; ${c.habitatId} in ${c.areaName}, Lv ${c.slotLevel} wild (learns by ${c.learnLevel})`;
}

/** The report (planning/wd-core/COUNTERS.md). */
export function renderCountersMarkdown(rows: readonly RegionCounters[], command: string): string {
  const out: string[] = [];
  out.push('# Early counters per region');
  out.push('');
  out.push(`Generated by \`${command}\` from \`tests/sim/world/earlyCounters.ts\`; do not edit by hand.`);
  out.push('');
  out.push(
    'Rule: for each region, the wild species catchable in the areas reachable before its first hall must give each of the three first partners at least one counter: a stage-1 species with a damaging same-type attack, learned by the hall master’s ace level at k = 0, that hits the hall’s main type at least neutrally (SE: super-effective). Reach is walking only from the region’s gate village, never entering a hall. The definitions are in the header of `tests/sim/world/earlyCounters.ts`.',
  );
  out.push('');
  out.push('## Summary');
  out.push('');
  out.push('| Region | First hall type | Partner 1 | Partner 2 | Partner 3 | Result |');
  out.push('|---|---|---|---|---|---|');
  for (const r of rows) {
    const t = r.hall?.identity ? typeName(r.hall.identity) : 'none (N/A)';
    const cells = r.na
      ? startersOf(r.regionId).map((id) => `${formOf(id).name}: N/A`)
      : r.starters.map(
          (s) => `${s.formName}: ${s.best ? `${s.best.formName} (${s.best.grade})` : '**MISSING**'}`,
        );
    out.push(
      `| ${r.regionName} | ${t} | ${cells.join(' | ')} | ${r.na ? 'N/A (pass)' : r.pass ? 'pass' : '**fail**'} |`,
    );
  }
  out.push('');
  for (const r of rows) {
    out.push(`## ${r.regionName}`);
    out.push('');
    if (r.hall) {
      out.push(
        `First hall: **${r.hall.name}** (\`${r.hall.areaId}\`, door in ${r.hall.townId ? areaName(r.hall.townId) : 'unknown'}), storyPos ${r.hall.storyPos}, main type ${r.hall.identity ? typeName(r.hall.identity) : 'none'}, master \`${r.hall.masterId}\` with ace Lv ${r.hall.aceLevel} at k = 0.`,
      );
      out.push('');
    }
    out.push(
      `Reachable on foot before the hall (${r.walkAreas.length}): ${r.walkAreas.map(areaName).join(', ') || 'none'}.`,
    );
    out.push('');
    const extra = r.itemAreas.filter((a) => !r.walkAreas.includes(a));
    out.push(
      `With travel items found on the way (${r.itemCaps.length > 0 ? r.itemCaps.join(', ') : 'none'}): ${extra.length > 0 ? `adds ${extra.map(areaName).join(', ')}` : 'no more areas'} (informational; the rule uses the walking set).`,
    );
    out.push('');
    if (!r.na && r.hall) {
      out.push(
        '| Region | First hall (name, area, main type) | Starter | Starter’s own STAB vs hall | Best counter (species, type, move, effectiveness, habitat/area, level) |',
      );
      out.push('|---|---|---|---|---|');
      for (const s of r.starters) {
        const own = s.ownBest
          ? `${s.ownBest.moveName} (${typeName(s.ownBest.moveType)}) ${effText(s.ownBest.eff)}`
          : 'no same-type attack';
        out.push(
          `| ${r.regionName} | ${r.hall.name}, ${r.hall.areaId}, ${typeName(r.hall.identity ?? '')} | ${s.formName} (${types(s.types)}) | ${own} | ${counterCell(s.best)} |`,
        );
      }
      out.push('');
      out.push(
        `All counters (${r.counters.length}): ${r.counters.map((c) => `${c.formName} ${c.grade}`).join(', ') || 'none'}.`,
      );
      out.push('');
    }
    for (const n of r.notes) out.push(`- ${n}`);
    if (r.notes.length > 0) out.push('');
  }
  return `${out.join('\n').trimEnd()}\n`;
}
