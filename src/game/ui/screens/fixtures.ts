/**
 * Screen fixtures (track T20). The form catalog has no forms yet, so the Team and Kindrel
 * screens run on a fixture database: the 30 pilot forms that have art (names from the battle
 * fixtures), with fixture types, stats, learnsets, anatomy and evolution edges, over the real
 * moves, combos, talent paths, items and classes of `CONTENT`. Every number here is a fixture
 * value, not content: replace the forms with `CONTENT.forms` once the catalog lands.
 */
import { CONTENT } from '../../../../content';
import type { AnatomyTag } from '../../../contracts/art';
import type { ContentDb } from '../../../contracts/content';
import type { BaseStats, EvolutionEdge, FamilyDef, FormDef, FormStage } from '../../../contracts/form';
import {
  type ArchetypeId,
  type ClassId,
  type FamilyId,
  type FormId,
  familyId,
  formId,
  type ItemId,
  type KindrelUid,
  type MoveId,
  type RegionId,
  type TypeId,
  talentId,
  trainerId,
} from '../../../contracts/ids';
import type { Inventory } from '../../../contracts/item';
import type { Kindrel } from '../../../contracts/kindrel';
import type { MoveDef, PlayerCombo } from '../../../contracts/move';
import type { ArchetypeDef, TalentNodeDef } from '../../../contracts/talent';
import { addNotable, recordBattle, recordEvolution, visitRegion } from '../../../engine/progression/history';
import { createKindrel } from '../../../engine/progression/kindrel';
import { comboUsableProblem, pointsForRank } from '../../../engine/progression/library';
import { FORM_NAMES } from '../../battle/fixtures';

interface FormSpec {
  id: string;
  types: readonly TypeId[];
  /** hp atk def spa spd spe */
  base: readonly [number, number, number, number, number, number];
  anatomy: readonly AnatomyTag[];
  paths: readonly [string, string, string];
  evolutions?: readonly { to: string; ep: number; catalyst?: string; expertise?: [TypeId, number] }[];
}

const LEGS: AnatomyTag[] = ['legs', 'tail', 'jaws', 'claws'];

/** The pilot families as fixture lines (two branch: echolet and kiteray). */
const FAMILY_SPECS: readonly (readonly FormSpec[])[] = [
  [
    {
      id: 'brimbub',
      types: ['fire'],
      base: [50, 62, 44, 58, 44, 60],
      anatomy: LEGS,
      paths: ['flamekeeper', 'charger', 'tempo'],
      evolutions: [{ to: 'brimboil', ep: 100 }],
    },
    {
      id: 'brimboil',
      types: ['fire', 'poison'],
      base: [72, 84, 60, 88, 62, 74],
      anatomy: LEGS,
      paths: ['flamekeeper', 'venomist', 'tempo'],
    },
  ],
  [
    {
      id: 'curlguard',
      types: ['fighting'],
      base: [62, 70, 70, 30, 50, 40],
      anatomy: ['hands', 'legs', 'horns'],
      paths: ['ironfist', 'bulwark', 'bruiser'],
      evolutions: [{ to: 'platefist', ep: 100 }],
    },
    {
      id: 'platefist',
      types: ['fighting', 'metal'],
      base: [84, 100, 96, 40, 66, 50],
      anatomy: ['hands', 'legs', 'horns'],
      paths: ['ironfist', 'bulwark', 'bruiser'],
    },
  ],
  [
    {
      id: 'dripseed',
      types: ['grass'],
      base: [48, 44, 50, 60, 56, 42],
      anatomy: ['legs'],
      paths: ['wildgrowth', 'medic', 'siphoner'],
      evolutions: [{ to: 'stiltsprout', ep: 100 }],
    },
    {
      id: 'stiltsprout',
      types: ['grass', 'water'],
      base: [64, 56, 66, 78, 72, 52],
      anatomy: ['legs'],
      paths: ['wildgrowth', 'tidecaller', 'siphoner'],
      evolutions: [{ to: 'mangrovern', ep: 450 }],
    },
    {
      id: 'mangrovern',
      types: ['grass', 'water'],
      base: [92, 70, 94, 98, 96, 56],
      anatomy: ['legs', 'tail'],
      paths: ['wildgrowth', 'tidecaller', 'siphoner'],
    },
  ],
  [
    {
      id: 'echolet',
      types: ['normal'],
      base: [50, 46, 46, 62, 60, 66],
      anatomy: ['wings', 'beak', 'legs'],
      paths: ['chorister', 'skydancer', 'trickster'],
      evolutions: [
        { to: 'choirwing', ep: 100, catalyst: 'halo-prism' },
        { to: 'hushfang', ep: 100, expertise: ['dark', 10] },
      ],
    },
    {
      id: 'choirwing',
      types: ['psychic', 'air'],
      base: [70, 50, 60, 96, 90, 84],
      anatomy: ['wings', 'beak', 'legs'],
      paths: ['chorister', 'mindweaver', 'skydancer'],
    },
    {
      id: 'hushfang',
      types: ['dark'],
      base: [72, 96, 64, 58, 52, 92],
      anatomy: ['jaws', 'claws', 'legs', 'tail'],
      paths: ['duskstalker', 'predator', 'trickster'],
    },
  ],
  [
    {
      id: 'kiteray',
      types: ['dragon'],
      base: [56, 64, 52, 62, 52, 70],
      anatomy: ['fins', 'tail', 'claws'],
      paths: ['skydancer', 'predator', 'tempo'],
      evolutions: [
        { to: 'raydrake', ep: 100 },
        { to: 'vaultmanta', ep: 100, catalyst: 'wyrmhide-flake' },
      ],
    },
    {
      id: 'raydrake',
      types: ['dragon', 'fire'],
      base: [76, 100, 62, 92, 60, 86],
      anatomy: ['fins', 'tail', 'claws', 'jaws'],
      paths: ['flamekeeper', 'predator', 'tempo'],
    },
    {
      id: 'vaultmanta',
      types: ['dragon', 'air'],
      base: [90, 60, 92, 80, 94, 66],
      anatomy: ['fins', 'wings'],
      paths: ['skydancer', 'bulwark', 'tempo'],
    },
  ],
  [
    {
      id: 'narwee',
      types: ['water'],
      base: [58, 56, 54, 60, 54, 52],
      anatomy: ['fins', 'horns', 'tail'],
      paths: ['tidecaller', 'charger', 'marathoner'],
      evolutions: [{ to: 'spirewhal', ep: 100 }],
    },
    {
      id: 'spirewhal',
      types: ['water', 'ice'],
      base: [110, 80, 80, 86, 80, 44],
      anatomy: ['fins', 'horns', 'tail'],
      paths: ['tidecaller', 'charger', 'marathoner'],
    },
  ],
  [
    {
      id: 'nutgrub',
      types: ['bug'],
      base: [44, 50, 58, 30, 40, 36],
      anatomy: ['jaws', 'legs'],
      paths: ['bulwark', 'wildgrowth', 'skirmisher'],
      evolutions: [{ to: 'seedroller', ep: 100 }],
    },
    {
      id: 'seedroller',
      types: ['bug', 'grass'],
      base: [60, 66, 84, 40, 60, 48],
      anatomy: ['jaws', 'legs'],
      paths: ['bulwark', 'wildgrowth', 'skirmisher'],
      evolutions: [{ to: 'grovescarab', ep: 450 }],
    },
    {
      id: 'grovescarab',
      types: ['bug', 'grass'],
      base: [80, 96, 110, 50, 80, 60],
      anatomy: ['jaws', 'legs', 'horns'],
      paths: ['bulwark', 'wildgrowth', 'skirmisher'],
    },
  ],
  [
    {
      id: 'puffwick',
      types: ['light'],
      base: [52, 40, 48, 64, 60, 56],
      anatomy: ['wings', 'beak'],
      paths: ['arcanist', 'medic', 'skydancer'],
      evolutions: [{ to: 'beaconbill', ep: 100 }],
    },
    {
      id: 'beaconbill',
      types: ['light', 'air'],
      base: [74, 54, 66, 98, 84, 76],
      anatomy: ['wings', 'beak', 'legs'],
      paths: ['arcanist', 'medic', 'skydancer'],
    },
  ],
  [
    {
      id: 'raggard',
      types: ['ghost'],
      base: [46, 50, 44, 64, 58, 62],
      anatomy: ['hands'],
      paths: ['hexer', 'duskstalker', 'trickster'],
      evolutions: [{ to: 'pennantom', ep: 100 }],
    },
    {
      id: 'pennantom',
      types: ['ghost', 'air'],
      base: [66, 62, 58, 96, 82, 88],
      anatomy: ['hands', 'tail'],
      paths: ['hexer', 'skydancer', 'trickster'],
    },
  ],
  [
    {
      id: 'sandsift',
      types: ['terra'],
      base: [56, 60, 64, 40, 46, 38],
      anatomy: ['claws', 'legs', 'tail'],
      paths: ['stoneguard', 'charger', 'marathoner'],
      evolutions: [{ to: 'duneloop', ep: 100 }],
    },
    {
      id: 'duneloop',
      types: ['terra'],
      base: [72, 80, 82, 50, 60, 52],
      anatomy: ['claws', 'legs', 'tail'],
      paths: ['stoneguard', 'charger', 'marathoner'],
      evolutions: [{ to: 'starcoil', ep: 450 }],
    },
    {
      id: 'starcoil',
      types: ['terra', 'astra'],
      base: [90, 92, 96, 88, 80, 70],
      anatomy: ['claws', 'legs', 'tail', 'wings'],
      paths: ['stoneguard', 'arcanist', 'marathoner'],
    },
  ],
  [
    {
      id: 'slateling',
      types: ['normal'],
      base: [60, 52, 56, 36, 50, 40],
      anatomy: ['horns', 'legs'],
      paths: ['bruiser', 'marathoner', 'bulwark'],
      evolutions: [{ to: 'ledgehorn', ep: 100 }],
    },
    {
      id: 'ledgehorn',
      types: ['normal', 'rock'],
      base: [80, 76, 80, 40, 62, 54],
      anatomy: ['horns', 'legs'],
      paths: ['bruiser', 'stoneguard', 'bulwark'],
      evolutions: [{ to: 'tierback', ep: 450 }],
    },
    {
      id: 'tierback',
      types: ['rock'],
      base: [104, 98, 112, 44, 76, 40],
      anatomy: ['horns', 'legs', 'tail'],
      paths: ['bruiser', 'stoneguard', 'bulwark'],
    },
  ],
  [
    {
      id: 'zapsand',
      types: ['electric'],
      base: [44, 50, 46, 66, 50, 70],
      anatomy: ['legs', 'tail'],
      paths: ['stormcaller', 'skirmisher', 'marksman'],
      evolutions: [{ to: 'glasstorm', ep: 100 }],
    },
    {
      id: 'glasstorm',
      types: ['rock', 'electric'],
      base: [70, 72, 88, 92, 70, 78],
      anatomy: ['legs', 'tail'],
      paths: ['stormcaller', 'stoneguard', 'marksman'],
    },
  ],
];

const base = (b: FormSpec['base']): BaseStats => ({
  hp: b[0],
  atk: b[1],
  def: b[2],
  spa: b[3],
  spd: b[4],
  spe: b[5],
});

/** Learn levels of a form's fixture learnset, by learn tier. */
const LEARN_LEVELS = [1, 4, 9, 16, 24, 33];

function learnset(types: readonly TypeId[], moves: ReadonlyMap<MoveId, MoveDef>) {
  const pick = (t: TypeId) =>
    [...moves.values()].filter((m) => m.type === t).sort((a, b) => a.learnTier - b.learnTier);
  const [a, b] = types;
  const list: MoveDef[] = [...(a ? pick(a).slice(0, 5) : []), ...(b ? pick(b).slice(0, 3) : [])];
  for (const m of pick('normal').slice(0, 2)) if (!list.includes(m)) list.push(m);
  return list.map((m, i) => ({ level: LEARN_LEVELS[i % LEARN_LEVELS.length] as number, moveId: m.id }));
}

function familyNodes(id: string): TalentNodeDef[] {
  return [
    { id: talentId(`${id}-heart`), name: 'Steady heart', tier: 1, cost: 5, effects: [] },
    { id: talentId(`${id}-knack`), name: 'Family knack', tier: 2, cost: 15, effects: [] },
  ];
}

/** The fixture forms and families over the real move, combo, talent, item and class content. */
export function fixtureDb(): ContentDb {
  const forms = new Map<FormId, FormDef>();
  const families = new Map<FamilyId, FamilyDef>();
  let index = 0;
  for (const line of FAMILY_SPECS) {
    const root = line[0] as FormSpec;
    const fam = familyId(root.id);
    const stageOf = new Map<string, FormStage>([[root.id, 1]]);
    for (const spec of line)
      for (const e of spec.evolutions ?? [])
        stageOf.set(e.to, Math.min(3, (stageOf.get(spec.id) ?? 1) + 1) as FormStage);
    for (const spec of line) {
      const evolutions: EvolutionEdge[] = (spec.evolutions ?? []).map((e) => ({
        to: formId(e.to),
        ep: e.ep,
        conditions: [
          ...(e.catalyst ? [{ kind: 'catalyst' as const, itemId: e.catalyst as ItemId }] : []),
          ...(e.expertise
            ? [{ kind: 'expertise' as const, type: e.expertise[0], minPoints: e.expertise[1] }]
            : []),
        ],
      }));
      forms.set(formId(spec.id), {
        id: formId(spec.id),
        index: ++index,
        familyId: fam,
        stage: stageOf.get(spec.id) ?? 1,
        final: evolutions.length === 0,
        name: FORM_NAMES[spec.id] ?? spec.id,
        types: spec.types as FormDef['types'],
        base: base(spec.base),
        anatomy: [...spec.anatomy],
        captureResistance: 40,
        xpYield: 1,
        talentPaths: spec.paths as unknown as [ArchetypeId, ArchetypeId, ArchetypeId],
        talentExtras: familyNodes(spec.id),
        learnset: learnset(spec.types, CONTENT.moves),
        teachable: ['sound', 'wind', 'weather', 'contact'] as FormDef['teachable'],
        evolutions,
        obtain: ['wild'],
      });
    }
    families.set(fam, {
      id: fam,
      root: formId(root.id),
      forms: line.map((s) => formId(s.id)),
      homeRegion: 'tidewater',
      branching: line.some((s) => (s.evolutions?.length ?? 0) > 1),
    });
  }
  // The fixture forms are not the catalog's, so the regional catalogs stay out (track CATALOG).
  return { ...CONTENT, forms, families, catalogs: new Map() };
}

// ---- Kindrels --------------------------------------------------------------------------------

const captureOf = (form: string, level: number, regionId: RegionId, day: number): Kindrel['capture'] => ({
  method: 'beam',
  regionId,
  gameDay: day,
  realTime: 0,
  level,
  formId: formId(form),
  originalTrainer: trainerId('player'),
});

interface KindrelSpec {
  form: string;
  level: number;
  region: RegionId;
  nickname?: string;
  ep?: number;
  hpFraction?: number;
  status?: Kindrel['status'];
  expertise?: Partial<Record<TypeId, number>>;
  /** Mastery ranks by library position (0-based). */
  mastery?: number[];
  /** Extra library moves (beyond the learnset), e.g. one the next form cannot use. */
  extra?: string[];
  talents?: number;
}

const PARTY: KindrelSpec[] = [
  {
    form: 'kiteray',
    level: 24,
    region: 'tidewater',
    nickname: 'Skerry',
    ep: 140,
    expertise: { fire: 48, water: 20, grass: 6 },
    mastery: [4, 3, 2, 1],
    extra: ['flare-lash'],
    talents: 2,
  },
  {
    form: 'echolet',
    level: 18,
    region: 'tidewater',
    ep: 120,
    expertise: { dark: 12, ghost: 30 },
    mastery: [2, 1],
  },
  { form: 'stiltsprout', level: 21, region: 'tidewater', ep: 80, hpFraction: 0.4, status: 'poison' },
  { form: 'glasstorm', level: 26, region: 'starwell', hpFraction: 0.15 },
  { form: 'brimbub', level: 9, region: 'tidewater', ep: 30 },
  { form: 'narwee', level: 14, region: 'tidewater', hpFraction: 0 },
  { form: 'slateling', level: 11, region: 'terrace' },
  { form: 'raggard', level: 16, region: 'tidewater', nickname: 'Tatters' },
];

const STORAGE_FORMS = [
  'nutgrub',
  'sandsift',
  'puffwick',
  'zapsand',
  'curlguard',
  'dripseed',
  'seedroller',
  'duneloop',
  'beaconbill',
  'pennantom',
  'ledgehorn',
  'platefist',
];
const STORAGE_REGIONS: RegionId[] = ['tidewater', 'tidewater', 'starwell', 'terrace', 'fjord'];

let uidCounter = 0;
const nextUid = (): KindrelUid => `k${String(++uidCounter).padStart(14, '0')}` as KindrelUid;

function build(spec: KindrelSpec, db: ContentDb): Kindrel {
  let k = createKindrel(
    {
      uid: nextUid(),
      formId: formId(spec.form),
      level: spec.level,
      capture: captureOf(spec.form, Math.max(1, spec.level - 4), spec.region, 3),
      ...(spec.nickname ? { nickname: spec.nickname } : {}),
    },
    db,
  );
  const extra = (spec.extra ?? []).map((m) => ({ moveId: m as MoveId, masteryPts: 0 }));
  const library = [...k.library, ...extra].map((e, i) => ({
    ...e,
    masteryPts: pointsForRank((spec.mastery?.[i] ?? 0) as 0 | 1 | 2 | 3 | 4 | 5),
  }));
  const form = db.forms.get(k.formId) as FormDef;
  const maxHp = k.hp;
  const hp = spec.hpFraction === undefined ? maxHp : Math.round(maxHp * spec.hpFraction);
  // Fixture combos: the catalog's basic combos whose two moves are in the library.
  const ids = new Set(library.map((e) => e.moveId));
  const combos: PlayerCombo[] = [...db.combos.values()]
    .filter((c) => ids.has(c.components[0]) && ids.has(c.components[1]))
    .slice(0, 3)
    .map((c) => ({ comboId: c.id, name: c.name, components: c.components, tier: 1, masteryPts: 0 }));
  const offered = [...form.talentExtras.map((n) => n.id)];
  const firstPath = db.archetypes.get(form.talentPaths[0]);
  const pathTier1 = (firstPath?.nodes ?? []).filter((n) => n.tier === 1).map((n) => n.id);
  const talents = [...pathTier1, ...offered].slice(0, spec.talents ?? 0);
  let history = visitRegion(k.history, spec.region);
  for (let i = 0; i < spec.level % 7; i++) history = recordBattle(history, 'trainer', i % 3 ? 'won' : 'lost');
  for (let i = 0; i < spec.level; i++) history = recordBattle(history, 'wild', 'won');
  if (spec.level > 20) {
    history = recordEvolution(history, {
      from: formId(spec.form),
      to: formId(spec.form),
      level: spec.level - 6,
      regionId: spec.region,
      gameDay: 9,
    });
    history = addNotable(history, {
      kind: 'hall-win',
      gameDay: 11,
      regionId: spec.region,
      text: 'Won the deciding round at the first hall.',
    });
  }
  history = { ...history, kosDealt: spec.level * 2, kosTaken: Math.floor(spec.level / 3) };
  k = {
    ...k,
    library,
    hp,
    status: spec.status ?? null,
    ep: spec.ep ?? 0,
    xpInLevel: spec.level * 7,
    expertise: { ...(spec.expertise ?? {}) },
    combos,
    talents,
    history,
  };
  // Equip only combos the engine accepts (component ranks, form anatomy).
  const kk = k;
  const usable = combos.filter((c) => comboUsableProblem(kk, c.comboId, db) === null);
  k = { ...k, loadout: { ...k.loadout, combos: k.loadout.combos.map((_, i) => usable[i]?.comboId ?? null) } };
  return k;
}

export interface FixtureState {
  db: ContentDb;
  party: Kindrel[];
  storage: Kindrel[];
  inventory: Inventory;
}

/** The fixture party of eight, a stored collection and a bag with a little of everything. */
export function fixtureState(): FixtureState {
  uidCounter = 0;
  const db = fixtureDb();
  const party = PARTY.map((s) => build(s, db));
  const storage = STORAGE_FORMS.map((form, i) =>
    build(
      {
        form,
        level: 5 + ((i * 7) % 30),
        region: STORAGE_REGIONS[i % STORAGE_REGIONS.length] as RegionId,
      },
      db,
    ),
  );
  const inventory: Inventory = {};
  const counts: Record<string, number> = {
    'field-orb': 12,
    'keen-orb': 3,
    'mending-salve': 5,
    'deep-salve': 2,
    'rekindle-spark': 1,
    'halo-prism': 1,
    'brine-pearl': 2,
    'fire-charm': 1,
    'focus-prism': 1,
    'manual-hold-fast': 1,
    'manual-rain-chant': 1,
    'reed-skiff': 1,
    'raw-quartz': 4,
    'fernspine-fossil': 1,
  };
  for (const [id, n] of Object.entries(counts)) if (db.items.has(id as ItemId)) inventory[id as ItemId] = n;
  return { db, party, storage, inventory };
}

/** The six trainer classes, in content order. */
export const fixtureClasses = (db: ContentDb): ClassId[] => [...db.classes.keys()];

/**
 * A synthetic talent graph of `paths` paths with `perPath` nodes each, for the D-pad reachability
 * check (ui-ux UI-3: every node of a 60-node fixture). Tiers follow the engine's path shape
 * (3, 3, 2, 2, 1), repeated when a path is longer.
 */
export function syntheticArchetypes(paths = 5, perPath = 12): ArchetypeDef[] {
  const shape = [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5];
  return Array.from({ length: paths }, (_, p) => ({
    id: `fx-path-${p + 1}` as ArchetypeId,
    name: `Path ${p + 1}`,
    nodes: Array.from({ length: perPath }, (_, i) => {
      const tier = (shape[i] ?? 5) as TalentNodeDef['tier'];
      return {
        id: talentId(`fx-${p + 1}-${i + 1}`),
        name: `Node ${p + 1}.${i + 1}`,
        tier,
        cost: [0, 5, 15, 30, 60, 100][tier] as number,
        effects: [],
      };
    }),
  }));
}
