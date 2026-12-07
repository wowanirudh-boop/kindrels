/**
 * The content database and content packs (architecture-tooling draft §3.3; REVIEW.md §5).
 *
 * Content files define packs with the helpers in `content/_lib`; `content/index.ts`
 * auto-registers every content module and builds one `ContentDb`. The engine never
 * imports content: it receives a `ContentDb` (or a subset) as a parameter, so tests
 * inject fixture content.
 */
import type { FormArtModule } from './art';
import type { CallDef } from './battle';
import type { FamilyData, FamilyDef, FormDef } from './form';
import type {
  ArchetypeId,
  AreaId,
  CallId,
  ClassId,
  ComboId,
  FamilyId,
  FormId,
  HabitatId,
  HallId,
  ItemId,
  MoveId,
  RegionId,
  SceneId,
  TrainerId,
} from './ids';
import type { ItemDef } from './item';
import type { ComboDef, MoveDef } from './move';
import type { Provenance } from './provenance';
import type { StoryScene } from './story';
import type { ArchetypeDef } from './talent';
import type { HallDef, TrainerClassDef, TrainerDef } from './trainer';
import type { TypeChart } from './typechart';
import type { AreaMeta, HabitatDef, RegionCatalog, RegionDef } from './world';

/** A renamed content id: saves holding `from` load as `to`. */
export interface IdAlias {
  kind: ContentKind;
  from: string;
  to: string;
}

/** What each kind of pack holds. */
export interface ContentEntryMap {
  family: FamilyData;
  move: MoveDef;
  combo: ComboDef;
  archetype: ArchetypeDef;
  item: ItemDef;
  call: CallDef;
  class: TrainerClassDef;
  trainer: TrainerDef;
  hall: HallDef;
  region: RegionDef;
  area: AreaMeta;
  habitat: HabitatDef;
  catalog: RegionCatalog;
  scene: StoryScene;
  typeChart: TypeChart;
  alias: IdAlias;
}
export type ContentKind = keyof ContentEntryMap;

export const CONTENT_KINDS: readonly ContentKind[] = Object.freeze([
  'family',
  'move',
  'combo',
  'archetype',
  'item',
  'call',
  'class',
  'trainer',
  'hall',
  'region',
  'area',
  'habitat',
  'catalog',
  'scene',
  'typeChart',
  'alias',
]);

/** A pack's marker field; the registry collects every export that carries it. */
export const PACK_MARK = 'kindrelsContentPack';

/** One kind of content from one module, with that module's provenance. */
export interface ContentPack<K extends ContentKind = ContentKind> {
  readonly [PACK_MARK]: 1;
  readonly kind: K;
  readonly provenance: Provenance;
  readonly entries: readonly ContentEntryMap[K][];
}

export interface ContentDb {
  families: ReadonlyMap<FamilyId, FamilyDef>;
  forms: ReadonlyMap<FormId, FormDef>;
  moves: ReadonlyMap<MoveId, MoveDef>;
  combos: ReadonlyMap<ComboId, ComboDef>;
  archetypes: ReadonlyMap<ArchetypeId, ArchetypeDef>;
  items: ReadonlyMap<ItemId, ItemDef>;
  calls: ReadonlyMap<CallId, CallDef>;
  classes: ReadonlyMap<ClassId, TrainerClassDef>;
  trainers: ReadonlyMap<TrainerId, TrainerDef>;
  halls: ReadonlyMap<HallId, HallDef>;
  regions: ReadonlyMap<RegionId, RegionDef>;
  areas: ReadonlyMap<AreaId, AreaMeta>;
  habitats: ReadonlyMap<HabitatId, HabitatDef>;
  catalogs: ReadonlyMap<RegionId, RegionCatalog>;
  scenes: ReadonlyMap<SceneId, StoryScene>;
  /** Empty until combat's chart lands (every matchup is then 1×). */
  typeChart: TypeChart;
  /** Per kind, old id → new id. */
  aliases: ReadonlyMap<ContentKind, ReadonlyMap<string, string>>;
}

/** A problem found while building the database; any issue fails the contract tests. */
export interface ContentIssue {
  code: 'duplicate-id' | 'dangling-ref' | 'missing-provenance' | 'bad-id' | 'type-chart' | 'bad-pack';
  /** The module path the problem came from. */
  source: string;
  message: string;
}

/** Art modules load lazily per family; this is their loader map, by module path. */
export type ArtModuleLoaders = Readonly<Record<string, () => Promise<FormArtModule>>>;
