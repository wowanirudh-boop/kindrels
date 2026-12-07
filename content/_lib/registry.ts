/**
 * The content registry. `buildContentDb` takes every content module (path → module
 * namespace, as `import.meta.glob` returns them), collects the packs they export in sorted
 * path order and builds one `ContentDb`. It reports, never throws: duplicate ids, bad id
 * formats, dangling references, missing provenance and a type chart with a mutual 2× pair
 * are all issues, and the contract tests fail on any issue.
 */
import type { FormArtModule } from '../../src/contracts/art';
import {
  CONTENT_KINDS,
  type ContentDb,
  type ContentEntryMap,
  type ContentIssue,
  type ContentKind,
  type ContentPack,
  PACK_MARK,
} from '../../src/contracts/content';
import { CONTENT_ID_PATTERN, isRegionId, isTypeId } from '../../src/contracts/ids';
import { mutualSuperEffectivePairs, type TypeChart } from '../../src/contracts/typechart';
import { provenanceProblems } from './provenance';

export interface ContentBuild {
  db: ContentDb;
  issues: ContentIssue[];
}

type AnyMap = Map<string, unknown>;

export function isContentPack(v: unknown): v is ContentPack {
  return typeof v === 'object' && v !== null && (v as Record<string, unknown>)[PACK_MARK] === 1;
}

export function isFormArtModule(v: unknown): v is FormArtModule {
  return (
    typeof v === 'object' &&
    v !== null &&
    Array.isArray((v as { arts?: unknown }).arts) &&
    'provenance' in (v as object)
  );
}

/** The packs a module exports, in export-name order. */
export function packsOf(mod: unknown): ContentPack[] {
  if (typeof mod !== 'object' || mod === null) return [];
  const names = Object.keys(mod).sort();
  return names.map((n) => (mod as Record<string, unknown>)[n]).filter(isContentPack);
}

const MATCHUPS: readonly unknown[] = [0, 0.5, 2];

export function buildContentDb(modules: Readonly<Record<string, unknown>>): ContentBuild {
  const issues: ContentIssue[] = [];
  const maps = {
    families: new Map(),
    forms: new Map(),
    moves: new Map(),
    combos: new Map(),
    archetypes: new Map(),
    items: new Map(),
    calls: new Map(),
    classes: new Map(),
    trainers: new Map(),
    halls: new Map(),
    regions: new Map(),
    areas: new Map(),
    habitats: new Map(),
    catalogs: new Map(),
    scenes: new Map(),
  } satisfies Record<string, AnyMap>;
  const talentIds = new Map<string, string>();
  const aliases = new Map<ContentKind, Map<string, string>>();
  const sourceOf = new Map<unknown, string>();
  let typeChart: TypeChart = {};
  let chartSource: string | null = null;

  const issue = (code: ContentIssue['code'], source: string, message: string) =>
    issues.push({ code, source, message });

  const put = (
    map: AnyMap,
    what: string,
    id: unknown,
    value: unknown,
    source: string,
    idOk = isContentId,
  ) => {
    if (typeof id !== 'string' || !idOk(id)) {
      issue('bad-id', source, `${what} id ${JSON.stringify(id)} is not a valid id`);
      return;
    }
    const prev = map.get(id);
    if (prev !== undefined) {
      issue('duplicate-id', source, `${what} "${id}" is already defined in ${sourceOf.get(prev)}`);
      return;
    }
    map.set(id, value);
    sourceOf.set(value, source);
  };

  // Family nodes are shared by the forms of one family (they keep them on evolving), so a node
  // repeated within one family is one node when every copy is identical.
  const familyNodeOwner = new Map<string, { family: string; json: string }>();
  const addTalents = (nodes: readonly { id: string }[] | undefined, source: string, family?: string) => {
    for (const n of nodes ?? []) {
      const prev = talentIds.get(n.id);
      const owner = familyNodeOwner.get(n.id);
      if (!isContentId(n.id)) issue('bad-id', source, `talent id ${JSON.stringify(n.id)} is not a valid id`);
      else if (prev && family !== undefined && owner?.family === family && owner.json === JSON.stringify(n))
        continue;
      else if (prev) issue('duplicate-id', source, `talent "${n.id}" is already defined in ${prev}`);
      else {
        talentIds.set(n.id, source);
        if (family !== undefined) familyNodeOwner.set(n.id, { family, json: JSON.stringify(n) });
      }
    }
  };

  for (const path of Object.keys(modules).sort()) {
    for (const pack of packsOf(modules[path])) {
      for (const p of provenanceProblems(pack.provenance)) issue('missing-provenance', path, p);
      if (!CONTENT_KINDS.includes(pack.kind) || !Array.isArray(pack.entries)) {
        issue('bad-pack', path, `pack of unknown kind ${JSON.stringify(pack.kind)} or without entries`);
        continue;
      }
      for (const entry of pack.entries) {
        addEntry(pack.kind, entry as ContentEntryMap[ContentKind], path);
      }
    }
  }

  function addEntry(kind: ContentKind, e: ContentEntryMap[ContentKind], src: string): void {
    switch (kind) {
      case 'family': {
        const d = e as ContentEntryMap['family'];
        put(maps.families, 'family', d.family?.id, d.family, src);
        for (const f of d.forms ?? []) {
          put(maps.forms, 'form', f.id, f, src);
          addTalents(f.talentExtras, src, d.family?.id);
        }
        return;
      }
      case 'move':
        put(maps.moves, 'move', (e as ContentEntryMap['move']).id, e, src);
        return;
      case 'combo':
        put(maps.combos, 'combo', (e as ContentEntryMap['combo']).id, e, src);
        return;
      case 'archetype': {
        const a = e as ContentEntryMap['archetype'];
        put(maps.archetypes, 'archetype', a.id, a, src);
        addTalents(a.nodes, src);
        return;
      }
      case 'item':
        put(maps.items, 'item', (e as ContentEntryMap['item']).id, e, src);
        return;
      case 'call':
        put(maps.calls, 'call', (e as ContentEntryMap['call']).id, e, src);
        return;
      case 'class':
        put(maps.classes, 'class', (e as ContentEntryMap['class']).id, e, src);
        return;
      case 'trainer':
        put(maps.trainers, 'trainer', (e as ContentEntryMap['trainer']).id, e, src);
        return;
      case 'hall':
        put(maps.halls, 'hall', (e as ContentEntryMap['hall']).id, e, src);
        return;
      case 'region':
        put(maps.regions, 'region', (e as ContentEntryMap['region']).id, e, src, isRegionId);
        return;
      case 'area':
        put(maps.areas, 'area', (e as ContentEntryMap['area']).id, e, src);
        return;
      case 'habitat':
        put(maps.habitats, 'habitat', (e as ContentEntryMap['habitat']).id, e, src);
        return;
      case 'catalog':
        put(maps.catalogs, 'catalog', (e as ContentEntryMap['catalog']).regionId, e, src, isRegionId);
        return;
      case 'scene':
        put(maps.scenes, 'scene', (e as ContentEntryMap['scene']).id, e, src);
        return;
      case 'typeChart':
        if (chartSource !== null) {
          issue('duplicate-id', src, `a second type chart; the first is in ${chartSource}`);
          return;
        }
        chartSource = src;
        typeChart = e as TypeChart;
        checkChart(typeChart, src);
        return;
      case 'alias': {
        const a = e as ContentEntryMap['alias'];
        const m = aliases.get(a.kind) ?? new Map<string, string>();
        if (m.has(a.from)) issue('duplicate-id', src, `alias for ${a.kind} "${a.from}" is defined twice`);
        m.set(a.from, a.to);
        aliases.set(a.kind, m);
        sourceOf.set(a, src);
        return;
      }
    }
  }

  function checkChart(chart: TypeChart, src: string): void {
    for (const [atk, row] of Object.entries(chart)) {
      if (!isTypeId(atk)) issue('type-chart', src, `unknown attacking type "${atk}"`);
      for (const [def, v] of Object.entries(row ?? {})) {
        if (!isTypeId(def)) issue('type-chart', src, `unknown defending type "${def}"`);
        if (!MATCHUPS.includes(v)) issue('type-chart', src, `${atk} → ${def} is ${v}; use 0, 0.5 or 2`);
      }
    }
    for (const [a, b] of mutualSuperEffectivePairs(chart))
      issue('type-chart', src, `${a} and ${b} are each 2× against the other`);
  }

  // References.
  const ref = (
    map: AnyMap | Map<string, string>,
    what: string,
    id: unknown,
    owner: unknown,
    from: string,
  ) => {
    if (typeof id !== 'string' || !map.has(id))
      issue('dangling-ref', sourceOf.get(owner) ?? '?', `${from} refers to unknown ${what} "${String(id)}"`);
  };
  const refs = (
    map: AnyMap | Map<string, string>,
    what: string,
    ids: readonly unknown[] | undefined,
    owner: unknown,
    from: string,
  ) => {
    for (const id of ids ?? []) ref(map, what, id, owner, from);
  };
  const regionOrHub = (id: string, owner: unknown, from: string) => {
    if (id !== 'hub') ref(maps.regions, 'region', id, owner, from);
  };

  for (const f of maps.families.values() as Iterable<ContentEntryMap['family']['family']>) {
    const at = `family "${f.id}"`;
    if (!isRegionId(f.homeRegion))
      issue('dangling-ref', sourceOf.get(f) ?? '?', `${at} has unknown home region "${f.homeRegion}"`);
    refs(maps.forms, 'form', [f.root, ...(f.forms ?? [])], f, at);
    if (!(f.forms ?? []).includes(f.root))
      issue('dangling-ref', sourceOf.get(f) ?? '?', `${at}: root "${f.root}" is not one of its forms`);
  }
  for (const f of maps.forms.values() as Iterable<ContentEntryMap['family']['forms'][number]>) {
    const at = `form "${f.id}"`;
    ref(maps.families, 'family', f.familyId, f, at);
    const fam = maps.families.get(f.familyId) as ContentEntryMap['family']['family'] | undefined;
    if (fam && !fam.forms.includes(f.id))
      issue('dangling-ref', sourceOf.get(f) ?? '?', `${at} is not listed by its family`);
    refs(
      maps.moves,
      'move',
      f.learnset?.map((l) => l.moveId),
      f,
      at,
    );
    refs(maps.moves, 'move', f.movePlan, f, at);
    refs(maps.moves, 'move', f.npcExtras, f, at);
    refs(maps.archetypes, 'archetype', f.talentPaths, f, at);
    for (const ev of f.evolutions ?? []) {
      ref(maps.forms, 'form', ev.to, f, at);
      for (const c of ev.conditions ?? []) {
        if (c.kind === 'catalyst') ref(maps.items, 'item', c.itemId, f, at);
        if (c.kind === 'technique') ref(maps.moves, 'move', c.moveId, f, at);
        if (c.kind === 'talent') ref(talentIds, 'talent', c.talentId, f, at);
        if (c.kind === 'habitat' && c.habitatId !== undefined)
          ref(maps.habitats, 'habitat', c.habitatId, f, at);
      }
    }
  }
  for (const c of maps.combos.values() as Iterable<ContentEntryMap['combo']>)
    refs(maps.moves, 'move', c.components, c, `combo "${c.id}"`);
  for (const i of maps.items.values() as Iterable<ContentEntryMap['item']>)
    if (i.revivesTo !== undefined) ref(maps.forms, 'form', i.revivesTo, i, `item "${i.id}"`);
  for (const c of maps.classes.values() as Iterable<ContentEntryMap['class']>) {
    refs(maps.calls, 'call', c.enhancedCalls, c, `class "${c.id}"`);
    refs(maps.calls, 'call', Object.keys(c.callMods ?? {}), c, `class "${c.id}"`);
  }
  for (const t of maps.trainers.values() as Iterable<ContentEntryMap['trainer']>) {
    const at = `trainer "${t.id}"`;
    if (t.classId !== undefined) ref(maps.classes, 'class', t.classId, t, at);
    if (t.regionId !== 'global') ref(maps.regions, 'region', t.regionId, t, at);
    for (const m of t.team?.members ?? []) {
      ref(maps.families, 'family', m.familyId, t, at);
      if (m.formOverride !== undefined) ref(maps.forms, 'form', m.formOverride, t, at);
      refs(maps.moves, 'move', m.moves, t, at);
      refs(talentIds, 'talent', m.talents, t, at);
      if (m.heldItem !== undefined) ref(maps.items, 'item', m.heldItem, t, at);
    }
  }
  for (const h of maps.halls.values() as Iterable<ContentEntryMap['hall']>) {
    const at = `hall "${h.id}"`;
    ref(maps.regions, 'region', h.regionId, h, at);
    ref(maps.areas, 'area', h.areaId, h, at);
    refs(maps.trainers, 'trainer', [h.hallMasterId, ...(h.juniorTrainerIds ?? [])], h, at);
  }
  for (const r of maps.regions.values() as Iterable<ContentEntryMap['region']>) {
    const at = `region "${r.id}"`;
    refs(maps.areas, 'area', [r.hubArea, r.venueArea, ...Object.values(r.climateMap ?? {}).flat()], r, at);
    refs(maps.halls, 'hall', r.hallIds, r, at);
    refs(
      maps.items,
      'item',
      r.travelItems?.map((t) => t.itemId),
      r,
      at,
    );
  }
  for (const a of maps.areas.values() as Iterable<ContentEntryMap['area']>)
    regionOrHub(a.regionId, a, `area "${a.id}"`);
  for (const h of maps.habitats.values() as Iterable<ContentEntryMap['habitat']>) {
    ref(maps.regions, 'region', h.regionId, h, `habitat "${h.id}"`);
    refs(
      maps.forms,
      'form',
      h.slots?.map((s) => s.formId),
      h,
      `habitat "${h.id}"`,
    );
  }
  for (const c of maps.catalogs.values() as Iterable<ContentEntryMap['catalog']>)
    refs(maps.forms, 'form', [...(c.exclusive ?? []), ...(c.shared ?? [])], c, `catalog "${c.regionId}"`);
  for (const s of maps.scenes.values() as Iterable<ContentEntryMap['scene']>) {
    regionOrHub(s.regionId, s, `scene "${s.id}"`);
    if (s.areaId !== undefined) ref(maps.areas, 'area', s.areaId, s, `scene "${s.id}"`);
  }
  const kindMaps: Partial<Record<ContentKind, AnyMap>> = {
    family: maps.families,
    move: maps.moves,
    combo: maps.combos,
    archetype: maps.archetypes,
    item: maps.items,
    call: maps.calls,
    class: maps.classes,
    trainer: maps.trainers,
    hall: maps.halls,
    area: maps.areas,
    habitat: maps.habitats,
    scene: maps.scenes,
  };
  for (const [kind, m] of aliases) {
    for (const [from, to] of m) {
      const target = kindMaps[kind];
      if (!target?.has(to)) issue('dangling-ref', '?', `alias ${kind} "${from}" → unknown "${to}"`);
    }
  }

  const db = { ...maps, typeChart, aliases } as unknown as ContentDb;
  return { db, issues };
}

function isContentId(id: string): boolean {
  return CONTENT_ID_PATTERN.test(id);
}

/** Checks lazily loaded art modules against the database: provenance, form references, duplicates. */
export function checkArtModules(db: ContentDb, modules: Readonly<Record<string, unknown>>): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const seen = new Map<string, string>();
  for (const path of Object.keys(modules).sort()) {
    const mod = artModuleOf(modules[path]);
    if (!mod) {
      issues.push({ code: 'bad-pack', source: path, message: 'no art module exported' });
      continue;
    }
    for (const p of provenanceProblems(mod.provenance))
      issues.push({ code: 'missing-provenance', source: path, message: p });
    for (const art of mod.arts) {
      for (const p of provenanceProblems(art.provenance))
        issues.push({ code: 'missing-provenance', source: path, message: `art "${art.formId}": ${p}` });
      const form = db.forms.get(art.formId);
      if (!form)
        issues.push({ code: 'dangling-ref', source: path, message: `art for unknown form "${art.formId}"` });
      else if (form.familyId !== art.familyId)
        issues.push({
          code: 'dangling-ref',
          source: path,
          message: `art "${art.formId}" names family "${art.familyId}", the form says "${form.familyId}"`,
        });
      const prev = seen.get(art.formId);
      if (prev)
        issues.push({
          code: 'duplicate-id',
          source: path,
          message: `art for "${art.formId}" is already in ${prev}`,
        });
      else seen.set(art.formId, path);
    }
  }
  return issues;
}

/** The art module a module namespace exports (any export name), or null. */
export function artModuleOf(mod: unknown): FormArtModule | null {
  if (isFormArtModule(mod)) return mod;
  if (typeof mod !== 'object' || mod === null) return null;
  for (const n of Object.keys(mod).sort()) {
    const v = (mod as Record<string, unknown>)[n];
    if (isFormArtModule(v)) return v;
  }
  return null;
}
