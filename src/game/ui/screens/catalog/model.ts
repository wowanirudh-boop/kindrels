/**
 * The Catalog's data (track T26; ui-ux §3.5 Catalog, UI-5): which forms the player has seen and
 * caught, per-region counts (families x/45 and forms x/200 in the full game; the denominators
 * come from the data, so a partial catalog shows partial totals), filters and the detail facts.
 * Pure: no DOM, so it is unit-tested in node.
 *
 * Seen and caught come from the `catalog` save slice when the game has one (`CatalogState`
 * bitsets by form index). Until then they are derived from the Kindrels the player owns:
 * caught = each Kindrel's current form, its form at capture and the forms it evolved through;
 * seen = caught plus every form in the Kindrels' lifetime records (`History.formsMet`).
 */

import type { ContentDb } from '../../../../contracts/content';
import type { EvoCondition, FormDef, FormStage } from '../../../../contracts/form';
import type { AreaId, FamilyId, FormId, RegionId, TypeId } from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import type { CatalogState } from '../../../../contracts/save';
import type { HabitatDef, HabitatMethod, RegionCatalog } from '../../../../contracts/world';
import { hasBit } from '../../../../engine/progression/history';

/** What the Catalog reads from the content database. */
export type CatalogDb = Pick<ContentDb, 'forms' | 'families' | 'items' | 'moves'> & {
  catalogs: ReadonlyMap<RegionId, RegionCatalog>;
};

/** Where a form was caught first. */
export interface CaughtAt {
  regionId: RegionId;
  areaId?: AreaId;
  gameDay: number;
}

export interface CatalogSource {
  db: CatalogDb;
  seen: ReadonlySet<FormId>;
  caught: ReadonlySet<FormId>;
  caughtAt: ReadonlyMap<FormId, CaughtAt>;
  /** Habitats by id (region data), for "where it lives". */
  habitats: ReadonlyMap<string, HabitatDef>;
  /** Areas that place each habitat, with the area's name and region. */
  habitatAreas: ReadonlyMap<string, readonly { id: string; name: string; regionId: string }[]>;
  /** Region ids in display order. */
  regions: readonly RegionId[];
}

export type CatalogStatus = 'unseen' | 'seen' | 'caught';
/** `known`: seen or caught (the in-world menu's default, UX-W1: unseen rows read as an empty list). */
export const STATUS_FILTERS = ['all', 'known', 'caught', 'seen', 'unseen'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export interface CatalogFilter {
  region: RegionId | 'all';
  /**
   * One evolution family (ui-ux §3.5 "Family"; track CATALOG). A family shows whole, across
   * regions: with a family chosen, the region scope does not narrow the list.
   */
  family: FamilyId | 'all';
  type: TypeId | 'all';
  stage: FormStage | 'all';
  status: StatusFilter;
}

export const NO_FILTER: CatalogFilter = Object.freeze({
  region: 'all',
  family: 'all',
  type: 'all',
  stage: 'all',
  status: 'all',
}) as CatalogFilter;

/** All forms in field-index order. */
export function formsInOrder(db: Pick<ContentDb, 'forms'>): FormDef[] {
  return [...db.forms.values()].sort((a, b) => a.index - b.index || a.id.localeCompare(b.id));
}

export function statusOf(src: Pick<CatalogSource, 'seen' | 'caught'>, id: FormId): CatalogStatus {
  return src.caught.has(id) ? 'caught' : src.seen.has(id) ? 'seen' : 'unseen';
}

/**
 * A region's forms: its `RegionCatalog` (exclusive and shared) when content has one; otherwise
 * the forms of the families whose home is the region, plus the forms its habitats place.
 */
export function regionForms(src: Pick<CatalogSource, 'db' | 'habitats'>, regionId: RegionId): Set<FormId> {
  const { db } = src;
  const cat = db.catalogs.get(regionId);
  const out = new Set<FormId>();
  if (cat) {
    for (const id of [...cat.exclusive, ...cat.shared]) if (db.forms.has(id)) out.add(id);
    return out;
  }
  for (const f of db.families.values()) if (f.homeRegion === regionId) for (const id of f.forms) out.add(id);
  for (const h of src.habitats.values())
    if (h.regionId === regionId) for (const s of h.slots) if (db.forms.has(s.formId)) out.add(s.formId);
  return out;
}

export interface Tally {
  seen: number;
  caught: number;
  total: number;
}

export interface RegionTally {
  regionId: RegionId;
  forms: Tally;
  /** Home families of the region; caught = families with any caught form. */
  families: { caught: number; total: number };
}

export function tallyForms(src: Pick<CatalogSource, 'seen' | 'caught'>, ids: Iterable<FormId>): Tally {
  let seen = 0;
  let caught = 0;
  let total = 0;
  for (const id of ids) {
    total++;
    if (src.caught.has(id)) {
      caught++;
      seen++;
    } else if (src.seen.has(id)) seen++;
  }
  return { seen, caught, total };
}

export function regionTally(src: CatalogSource, regionId: RegionId): RegionTally {
  const ids = regionForms(src, regionId);
  // Families: those whose home is the region, legendaries aside; a family counts as caught when
  // any of its forms is. With regional catalogs, a family none of them lists (a pilot extra outside
  // the catalog) is left out: the forms count leaves its forms out too, and it cannot be caught.
  const listed = catalogedForms(src.db);
  let total = 0;
  let caught = 0;
  for (const fam of src.db.families.values()) {
    if (fam.homeRegion !== regionId || src.db.forms.get(fam.root)?.legendary) continue;
    if (listed && !fam.forms.some((f) => listed.has(f))) continue;
    total++;
    if (fam.forms.some((f) => src.caught.has(f))) caught++;
  }
  return { regionId, forms: tallyForms(src, ids), families: { caught, total } };
}

/**
 * The national catalog (track CATALOG): every form some regional catalog lists (800 in the full
 * game), plus any form outside the catalogs the player has seen or caught (a pilot extra such as
 * the old campus partners), so nothing the player owns is hidden. With no regional catalogs in the
 * database, every form.
 */
export function nationalForms(src: Pick<CatalogSource, 'db' | 'seen' | 'caught'>): Set<FormId> {
  const { db } = src;
  const out = catalogedForms(db);
  if (!out) return new Set(db.forms.keys());
  for (const id of [...src.seen, ...src.caught]) if (db.forms.has(id)) out.add(id);
  return out;
}

/**
 * Every form some regional catalog lists (800 in the full game), or null when the database has no
 * regional catalogs.
 */
export function catalogedForms(db: Pick<CatalogDb, 'catalogs' | 'forms'>): Set<FormId> | null {
  if (db.catalogs.size === 0) return null;
  const out = new Set<FormId>();
  for (const c of db.catalogs.values())
    for (const id of [...c.exclusive, ...c.shared]) if (db.forms.has(id)) out.add(id);
  return out;
}

/**
 * Totals over the national catalog (x/800 in the full game). A form outside the catalogs counts
 * only once caught: the national view also lists one that was only seen (a pilot extra on a rival's
 * team), but no wild table, gift or starter offers it, so counting it would put a total out of reach.
 */
export function overallTally(src: CatalogSource): Tally {
  const listed = catalogedForms(src.db);
  if (!listed) return tallyForms(src, src.db.forms.keys());
  for (const id of src.caught) if (src.db.forms.has(id)) listed.add(id);
  return tallyForms(src, listed);
}

/** The forms that pass the filter, in index order. */
export function filterForms(src: CatalogSource, f: CatalogFilter, all = formsInOrder(src.db)): FormDef[] {
  const inRegion = f.region === 'all' || f.family !== 'all' ? nationalForms(src) : regionForms(src, f.region);
  return all.filter((form) => {
    if (!inRegion.has(form.id)) return false;
    if (f.family !== 'all' && form.familyId !== f.family) return false;
    if (f.stage !== 'all' && form.stage !== f.stage) return false;
    const st = statusOf(src, form.id);
    if (f.status === 'known' ? st === 'unseen' : f.status !== 'all' && st !== f.status) return false;
    // Types are only known once caught (ui-ux §3.5): filtering by type never reveals the unknown.
    if (f.type !== 'all' && (st !== 'caught' || !form.types.includes(f.type))) return false;
    return true;
  });
}

/** A family the Family filter offers: named by its first known form, never by an unseen one. */
export interface KnownFamily {
  familyId: FamilyId;
  /** The name of the family's first seen or caught form, in field-index order. */
  name: string;
  /** Forms of the family the player has seen or caught. */
  known: number;
  /** Forms of the family in the national catalog. */
  total: number;
}

/**
 * The families the Family filter offers (track CATALOG): those with a seen or caught form among
 * `within` (the current scope), so the filter never names a family the player has not met.
 * Sorted by the first known form's field index.
 */
export function knownFamilies(
  src: Pick<CatalogSource, 'db' | 'seen' | 'caught'>,
  within: Iterable<FormId>,
): KnownFamily[] {
  const national = nationalForms(src);
  const first = new Map<FamilyId, FormDef>();
  for (const id of within) {
    const f = src.db.forms.get(id);
    if (!f || !(src.seen.has(id) || src.caught.has(id))) continue;
    const prev = first.get(f.familyId);
    if (!prev || f.index < prev.index) first.set(f.familyId, f);
  }
  const out: KnownFamily[] = [];
  for (const [familyId, f] of first) {
    const ids = (src.db.families.get(familyId)?.forms ?? [f.id]).filter((id) => national.has(id));
    const known = ids.filter((id) => src.seen.has(id) || src.caught.has(id)).length;
    out.push({ familyId, name: f.name, known, total: ids.length });
  }
  const idx = (k: KnownFamily) => first.get(k.familyId)?.index ?? 0;
  return out.sort((a, b) => idx(a) - idx(b) || a.familyId.localeCompare(b.familyId));
}

/** One step of a family's evolution line. */
export interface LineStep {
  form: FormDef;
  /** The edge that leads here from its parent, or null for the root. */
  from: { parent: FormId; ep: number; conditions: readonly EvoCondition[] } | null;
  depth: number;
}

/** The family's forms as a tree walk from the root (branches in edge order). */
export function evolutionLine(db: Pick<ContentDb, 'forms' | 'families'>, id: FormId): LineStep[] {
  const form = db.forms.get(id);
  if (!form) return [];
  const fam = db.families.get(form.familyId);
  const root = fam ? db.forms.get(fam.root) : undefined;
  const out: LineStep[] = [];
  const seen = new Set<FormId>();
  const walk = (f: FormDef, from: LineStep['from'], depth: number) => {
    if (seen.has(f.id)) return;
    seen.add(f.id);
    out.push({ form: f, from, depth });
    for (const e of f.evolutions) {
      const to = db.forms.get(e.to);
      if (to) walk(to, { parent: f.id, ep: e.ep, conditions: e.conditions }, depth + 1);
    }
  };
  walk(root ?? form, null, 0);
  if (!seen.has(form.id)) out.push({ form, from: null, depth: 0 });
  return out;
}

/** Where a form lives: each habitat that places it, with its areas. */
export interface HabitatFact {
  habitatId: string;
  regionId: RegionId;
  biome: string;
  method: HabitatMethod;
  underground: boolean;
  rarity: string;
  areas: readonly { id: string; name: string; regionId: string }[];
}

export function habitatsOf(src: Pick<CatalogSource, 'habitats' | 'habitatAreas'>, id: FormId): HabitatFact[] {
  const out: HabitatFact[] = [];
  for (const h of src.habitats.values()) {
    const slot = h.slots.find((s) => s.formId === id);
    if (!slot) continue;
    out.push({
      habitatId: h.id,
      regionId: h.regionId,
      biome: h.biome,
      method: h.method,
      underground: h.underground,
      rarity: slot.rarity,
      areas: src.habitatAreas.get(h.id) ?? [],
    });
  }
  return out;
}

/** Decodes a `CatalogState` bitset into the forms it marks. */
export function formsInBits(db: Pick<ContentDb, 'forms'>, bits: string): Set<FormId> {
  const out = new Set<FormId>();
  if (!bits) return out;
  for (const f of db.forms.values()) if (hasBit(bits, f.index)) out.add(f.id);
  return out;
}

/** Seen and caught from the save slice, or from the owned Kindrels (see the file comment). */
export function seenAndCaught(
  db: Pick<ContentDb, 'forms'>,
  kindrels: readonly Kindrel[],
  state?: CatalogState | null,
): { seen: Set<FormId>; caught: Set<FormId>; caughtAt: Map<FormId, CaughtAt> } {
  const caught = state ? formsInBits(db, state.caught) : new Set<FormId>();
  const seen = state ? formsInBits(db, state.seen) : new Set<FormId>();
  const caughtAt = new Map<FormId, CaughtAt>();
  const mark = (id: FormId, k: Kindrel) => {
    if (!db.forms.has(id)) return;
    if (!state) caught.add(id);
    const prev = caughtAt.get(id);
    if (!prev || k.capture.gameDay < prev.gameDay)
      caughtAt.set(id, {
        regionId: k.capture.regionId,
        ...(k.capture.areaId ? { areaId: k.capture.areaId } : {}),
        gameDay: k.capture.gameDay,
      });
  };
  for (const k of kindrels) {
    mark(k.capture.formId, k);
    for (const e of k.history.evolutions) {
      mark(e.from, k);
      mark(e.to, k);
    }
    mark(k.formId, k);
    if (!state && k.history.formsMet) for (const id of formsInBits(db, k.history.formsMet)) seen.add(id);
  }
  for (const id of caught) seen.add(id);
  return { seen, caught, caughtAt };
}
