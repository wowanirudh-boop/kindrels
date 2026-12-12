import { addedIndexes } from './addedIndexes';
/**
 * The family data kit (track D0): turns a family brief (and, for production families, its
 * catalog slot) into one `FamilyData`. Pure and deterministic: the same brief, slot and move
 * catalog always give the same data. `emit.ts` writes it as `content/families/<id>/data.ts`.
 *
 * Every rule below is a first pass meant to be hand-checked by the batch that owns the
 * family; the constants are named so the integrator can retune them in one place.
 */

import { familyNode, statBoost, typeBoost } from '../../content/archetypes/_tree';
import { PILOT_TALENTS } from '../../content/archetypes/pilot';
import type { FamilyBrief, StageBrief } from '../../content/art/plans/types';
import type { AnatomyTag } from '../../src/contracts/art';
import type {
  BaseStats,
  EvoCondition,
  EvolutionEdge,
  FamilyData,
  FamilyHabitatBrief,
  FormDef,
  ObtainMethod,
  StatKey,
} from '../../src/contracts/form';
import { STAT_KEYS } from '../../src/contracts/form';
import { type ArchetypeId, type FormId, type RegionId, TYPE_IDS, type TypeId } from '../../src/contracts/ids';
import type { MoveDef, MoveTag } from '../../src/contracts/move';
import type { TalentNodeDef } from '../../src/contracts/talent';
import type { TypeChart } from '../../src/contracts/typechart';
import type { Climate } from '../../src/contracts/world';
import { TYPICAL_EP_STAGE_1_TO_2, TYPICAL_EP_STAGE_2_TO_3 } from '../../src/engine/progression/ep/ep';
import {
  chooseCoverageTypes,
  DEFAULT_COVERAGE_TYPES,
  generatePlan,
  HIGH_TIER,
  HIGH_TIER_BY_LEVEL,
  inTierWindow,
  layPlan,
} from '../../src/engine/progression/learnsets';
import { canUse } from '../../src/engine/progression/library/library';
import { LOADOUT_SLOTS } from '../../src/engine/progression/library/loadout';
import {
  liftFinalTotal,
  MAX_BASE_STAT,
  MAX_LEGENDARY_BASE_STAT,
  MIN_BASE_STAT,
  STAT_TOTAL_BANDS,
} from '../../src/engine/progression/validators/statTotals';
import { originalTotals } from './originalTotals';
import { FORM_OVERRIDES, seedId } from './overrides';
import { GENERATOR_PINS } from './pins';
import { WILD_EVOLVED_FORMS } from './wildEvolved';

// ---- catalog slots (content/catalog/plan.json) ----------------------------------------

export interface SlotForm {
  slot: string;
  stage: 1 | 2 | 3;
  role: 'stage1' | 'middle' | 'final' | 'single' | 'legendary';
  types: TypeId[];
  from?: string;
}
export interface FamilySlot {
  slot: string;
  kind: 'exclusive' | 'shared';
  shape: 'single' | 'two' | 'three' | 'multi' | 'legendary';
  home: RegionId;
  regions: RegionId[];
  forms: SlotForm[];
  /** The family bound to the slot (set by the creatures integrator), or null while open. */
  family?: string | null;
}
export interface CatalogPlan {
  families: FamilySlot[];
}

/** Each slot form's field index (1..800): its position in the plan's form order. */
export function slotIndexes(plan: CatalogPlan): Map<string, number> {
  const out = new Map<string, number>();
  let next = 1;
  for (const f of plan.families)
    for (const form of f.forms) out.set(form.slot, addedIndexes[form.slot] ?? next++);
  return out;
}

/**
 * The pilot families (A and B) hold no catalog slot: every one of the 360 slots is filled by a
 * production family, and no pilot matched a free slot (planning/art-review/catalog/REVIEW.md).
 * They stay in the content as extras, with field indexes after the 800 slots, in this order.
 */
export const PILOT_FAMILIES = [
  'brimbub',
  'curlguard',
  'dripseed',
  'echolet',
  'kiteray',
  'narwee',
  'nutgrub',
  'puffwick',
  'raggard',
  'sandsift',
  'slateling',
  'zapsand',
  // pilot B
  'blarecalf',
  'prongstat',
  'fernokap',
  'forgling',
  'rimestilt',
  'glacinip',
  'whirrmoth',
  'lofthop',
  'lumoris',
  'nocivet',
  'palipede',
  'pebclaw',
  'sepiro',
  'sereclaw',
  'spindot',
  'spangbask',
  'thornash',
  'thumpot',
  'whorlip',
  'zingfish',
] as const;
export const PILOT_INDEX_START = 801;

/** Brief stage → slot form, matched by stage, parent and types (order of the types ignored). */
export function matchSlot(brief: FamilyBrief, slot: FamilySlot): Map<FormId, SlotForm> | null {
  if (brief.stages.length !== slot.forms.length) return null;
  const key = (types: readonly string[]) => [...types].sort().join('/');
  const out = new Map<FormId, SlotForm>();
  const used = new Set<string>();
  for (const s of brief.stages) {
    const parent = s.from ? out.get(s.from)?.slot : undefined;
    const hit = slot.forms.find(
      (f) =>
        !used.has(f.slot) &&
        f.stage === s.stage &&
        key(f.types) === key(s.types) &&
        (f.from ?? undefined) === parent,
    );
    if (!hit) return null;
    used.add(hit.slot);
    out.set(s.formId, hit);
  }
  return out;
}

// ---- deterministic hashing -------------------------------------------------------------

/** FNV-1a 32-bit. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
const sumStats = (b: BaseStats) => Object.values(b).reduce((t, v) => t + v, 0);
/** A deterministic number in [0, 1) from a key. */
const unit = (key: string) => hash(key) / 0x1_0000_0000;

// ---- base stats ------------------------------------------------------------------------

export type LineKind = keyof typeof STAT_TOTAL_BANDS;

/** Where in its band a form's total sits (0 = band minimum, 1 = maximum), before jitter. */
export const TOTAL_BAND_POSITION = 0.5;
/** Jitter of the band position per family, ± this share of the band. */
export const TOTAL_BAND_JITTER = 0.3;

/** Stat leanings by type: extra weight added to the even spread. */
export const TYPE_STAT_LEAN: Readonly<Record<TypeId, Partial<Record<StatKey, number>>>> = {
  normal: { hp: 0.3 },
  fire: { spa: 0.4, atk: 0.2 },
  water: { hp: 0.2, spd: 0.2 },
  grass: { spd: 0.3, hp: 0.1 },
  electric: { spe: 0.4, spa: 0.3 },
  ice: { spa: 0.3, spd: 0.1 },
  poison: { spd: 0.2, def: 0.1 },
  bug: { atk: 0.2, spe: 0.2 },
  fighting: { atk: 0.5 },
  psychic: { spa: 0.5 },
  dark: { atk: 0.3, spe: 0.2 },
  ghost: { spa: 0.3, spd: 0.2 },
  dragon: { atk: 0.3, spa: 0.2 },
  terra: { def: 0.3, atk: 0.2 },
  rock: { def: 0.5 },
  air: { spe: 0.5 },
  metal: { def: 0.4, atk: 0.1 },
  light: { spa: 0.3, spd: 0.2 },
  astra: { spa: 0.4, spd: 0.1 },
};

/** Stat leanings by anatomy. */
export const ANATOMY_STAT_LEAN: Readonly<Partial<Record<AnatomyTag, Partial<Record<StatKey, number>>>>> = {
  claws: { atk: 0.2 },
  jaws: { atk: 0.2 },
  horns: { atk: 0.2 },
  stinger: { atk: 0.15 },
  wings: { spe: 0.25 },
  fins: { spe: 0.1 },
  shell: { def: 0.4 },
  roots: { hp: 0.2, spe: -0.3 },
  floating: { spa: 0.15 },
  tentacles: { spd: 0.1 },
  noLegs: { spe: -0.1 },
};

/** Stat leanings from words in the brief's concept and stage text. */
export const WORD_STAT_LEAN: readonly [RegExp, Partial<Record<StatKey, number>>][] = [
  [/\b(fast|swift|quick|dart|darting|racing|sprint|glid|flier|flying|zip)/i, { spe: 0.4 }],
  [/\b(armou?r|plated?|shell|carapace|stone|slate|boulder|ward|guard|fortress)/i, { def: 0.35 }],
  [/\b(huge|giant|massive|heavy|bulky|whale|colossal|towering|pillar)/i, { hp: 0.35, spe: -0.15 }],
  [/\b(mystic|glow|spark|beam|psychic|star|charm|chant|song|choir)/i, { spa: 0.25 }],
  [/\b(fang|bite|tusk|ram|horn|claw|punch|fist|slam|charge)/i, { atk: 0.25 }],
  [/\b(calm|patient|hardy|resilient|steady|sturdy)/i, { spd: 0.2, hp: 0.1 }],
];

/** The kind of line a form belongs to, from its stage and the stages below it. */
export function lineKind(stage: number, below: number, legendary: boolean): LineKind {
  if (legendary) return 'legendary';
  return (['single', 'two-stage', 'three-stage'] as const)[stage + below - 1] ?? 'three-stage';
}

/** The family's stat shape: weights summing to 6, shared by all its forms. */
export function statWeights(brief: FamilyBrief, stage: StageBrief): Record<StatKey, number> {
  const w: Record<StatKey, number> = { hp: 1, atk: 1, def: 1, spa: 1, spd: 1, spe: 1 };
  const add = (lean: Partial<Record<StatKey, number>> | undefined, f = 1) => {
    for (const [k, v] of Object.entries(lean ?? {})) w[k as StatKey] += (v as number) * f;
  };
  stage.types.forEach((t, i) => {
    add(TYPE_STAT_LEAN[t], i === 0 ? 1 : 0.6);
  });
  for (const a of stage.anatomy) add(ANATOMY_STAT_LEAN[a]);
  const text = `${brief.concept} ${brief.hook} ${stage.change}`;
  for (const [re, lean] of WORD_STAT_LEAN) if (re.test(text)) add(lean);
  // A small per-family jitter so two families with the same types differ.
  for (const k of STAT_KEYS) w[k] += (unit(`${seedId(brief.familyId as string)}:w:${k}`) - 0.5) * 0.2;
  for (const k of STAT_KEYS) w[k] = Math.max(0.35, w[k]);
  const sum = STAT_KEYS.reduce((s, k) => s + w[k], 0);
  for (const k of STAT_KEYS) w[k] = (w[k] * 6) / sum;
  return w;
}

/** The target total for a form: a deterministic point inside its band. */
export function targetTotal(familyId: string, kind: LineKind, stage: number): number {
  const bands = STAT_TOTAL_BANDS[kind];
  const [lo, hi] = bands[kind === 'legendary' ? 0 : stage - 1] as readonly [number, number];
  const pos = TOTAL_BAND_POSITION + (unit(`${familyId}:total`) - 0.5) * 2 * TOTAL_BAND_JITTER;
  return Math.round(lo + (hi - lo) * Math.min(1, Math.max(0, pos)));
}

/** Spreads a total over the six stats by weight, within the per-stat limits, summing exactly. */
export function spreadStats(total: number, w: Record<StatKey, number>, legendary: boolean): BaseStats {
  const max = legendary ? MAX_LEGENDARY_BASE_STAT : MAX_BASE_STAT;
  const raw = STAT_KEYS.map((k) => (total * w[k]) / 6);
  const out = raw.map((v) => Math.min(max, Math.max(MIN_BASE_STAT, Math.floor(v))));
  // Hand out the remainder by largest fractional part, then fix any clamping overflow.
  let diff = total - out.reduce((s, v) => s + v, 0);
  const order = raw
    .map((v, i) => ({ i, f: v - Math.floor(v) }))
    .sort((a, b) => b.f - a.f || a.i - b.i)
    .map((x) => x.i);
  for (let guard = 0; diff !== 0 && guard < 10_000; guard++) {
    const i = order[guard % order.length] as number;
    const v = out[i] as number;
    if (diff > 0 && v < max) {
      out[i] = v + 1;
      diff--;
    } else if (diff < 0 && v > MIN_BASE_STAT) {
      out[i] = v - 1;
      diff++;
    }
  }
  return Object.fromEntries(STAT_KEYS.map((k, i) => [k, out[i] as number])) as BaseStats;
}

/** Make the off-role attack the sole minimum and keep the form's total and stat limits. */
export function specialiseBase(
  id: string,
  base: BaseStats,
  primary: 'atk' | 'spa',
  total: number,
  legendary: boolean,
): BaseStats {
  const weak = primary === 'atk' ? 'spa' : 'atk';
  const ranked = STAT_KEYS.filter((k) => k !== weak).sort((a, b) => base[b] - base[a]);
  const max = legendary ? MAX_LEGENDARY_BASE_STAT : MAX_BASE_STAT;
  const out = { ...base };
  // Preserve the dominant stat's lead while spreading the gain across the rest of the role.
  const order = [ranked[0], ...ranked];
  let next = 0;
  while (out[weak] >= Math.min(...ranked.map((k) => out[k])) && out[weak] > MIN_BASE_STAT) {
    out[weak]--;
    for (let remaining = order.length; remaining > 0; remaining--) {
      const k = order[next++ % order.length] as StatKey;
      if (out[k] >= max) continue;
      out[k]++;
      break;
    }
  }
  if (
    STAT_KEYS.some((k) => !Number.isInteger(out[k]) || out[k] < MIN_BASE_STAT || out[k] > max) ||
    ranked.some((k) => out[k] <= out[weak]) ||
    sumStats(out) !== total
  ) {
    throw new FamilyDataError(
      `${id}: specialisation needs a sole weaker attack within the stat limits and a total of ${total}`,
    );
  }
  return out;
}

/** Keep the existing family and stage leanings, but give each role a clear gap above the middle stats. */
function roleStats(base: BaseStats, root: BaseStats, primary: 'atk' | 'spa', legendary: boolean): BaseStats {
  const total = sumStats(base);
  const mean = total / 6;
  const weak = primary === 'atk' ? 'spa' : 'atk';
  const support: StatKey[] = ['hp', 'def', 'spd', 'spe'];
  const score = (k: StatKey) => base[k] / mean + (root[k] * 6) / sumStats(root);
  support.sort((a, b) => score(b) - score(a));
  const strengths = new Set([primary, ...support.slice(0, score(support[1] as StatKey) >= 2.1 ? 2 : 1)]);
  const cap = legendary ? MAX_LEGENDARY_BASE_STAT : MAX_BASE_STAT;
  const out = { ...base };
  const targets = STAT_KEYS.map((key) => {
    const strong = strengths.has(key);
    const [low, high] = key === weak ? [45, 70] : strong ? [115, 165] : [80, 108];
    const min = Math.max(MIN_BASE_STAT, Math.ceil((total * low) / 600));
    const max = Math.min(cap, Math.floor((total * high) / 600));
    const ideal = key === weak ? base[key] * 0.72 : strong ? base[key] + mean * 0.08 : base[key];
    out[key] = Math.min(max, Math.max(min, Math.round(ideal)));
    return { key, min, max, ideal };
  });
  // Give each remaining point to the stat furthest from its intended value within its band.
  const delta = total - sumStats(out);
  const step = Math.sign(delta);
  for (let i = 0; i < Math.abs(delta); i++) {
    const next = targets
      .filter(({ key, min, max }) => (step > 0 ? out[key] < max : out[key] > min))
      .sort((a, b) => step * (b.ideal - out[b.key] - a.ideal + out[a.key]))[0];
    if (!next) throw new FamilyDataError(`Cannot distribute ${total} points within the role bands`);
    out[next.key] += step;
  }
  return out;
}

// ---- talents ---------------------------------------------------------------------------

/** The element tree whose main or second type is the given type. */
export const ELEMENT_TREE: Readonly<Record<TypeId, string>> = {
  fire: 'flamekeeper',
  light: 'flamekeeper',
  water: 'tidecaller',
  ice: 'tidecaller',
  grass: 'wildgrowth',
  bug: 'wildgrowth',
  air: 'skydancer',
  dragon: 'skydancer',
  electric: 'stormcaller',
  metal: 'stormcaller',
  rock: 'stoneguard',
  terra: 'stoneguard',
  dark: 'duskstalker',
  ghost: 'duskstalker',
  psychic: 'mindweaver',
  astra: 'mindweaver',
  poison: 'venomist',
  fighting: 'ironfist',
  normal: 'ironfist',
};

/** The role tree for a form's strongest stat, then its second. */
export const ROLE_TREE: Readonly<Record<StatKey, readonly [string, string]>> = {
  hp: ['marathoner', 'medic'],
  atk: ['bruiser', 'predator'],
  def: ['bulwark', 'charger'],
  spa: ['arcanist', 'marksman'],
  spd: ['medic', 'hexer'],
  spe: ['tempo', 'skirmisher'],
};

/** Three trees: the element trees of the form's types, then role trees by its stat shape. */
export function talentPaths(types: readonly TypeId[], base: BaseStats): [string, string, string] {
  const out: string[] = [];
  for (const t of types) {
    const tree = ELEMENT_TREE[t];
    if (!out.includes(tree)) out.push(tree);
  }
  const ranked = [...STAT_KEYS].sort(
    (a, b) => base[b] - base[a] || STAT_KEYS.indexOf(a) - STAT_KEYS.indexOf(b),
  );
  for (const k of ranked) {
    for (const tree of ROLE_TREE[k]) {
      if (out.length >= 3) break;
      if (!out.includes(tree)) out.push(tree);
    }
  }
  return out.slice(0, 3) as [string, string, string];
}

/** Two family nodes shared by every form: grit on the strongest battle stat, focus on the root's type. */
export function familyNodes(brief: FamilyBrief, root: StageBrief, base: BaseStats): TalentNodeDef[] {
  const battle = (['atk', 'def', 'spa', 'spd'] as const).slice().sort((a, b) => base[b] - base[a]);
  const fam = brief.familyId as string;
  const multiStage = brief.stages.length > 1;
  const nodes = [
    familyNode(fam, 1, {
      key: 'grit',
      name: `${root.name} Grit`,
      effects: [statBoost(battle[0] as 'atk', 1.04)],
    }),
    familyNode(fam, 2, {
      key: 'focus',
      name: `${root.name} Focus`,
      effects: [typeBoost(root.types[0], 1.05)],
      ...(multiStage ? { minStage: 2 as const } : {}),
    }),
  ];
  return nodes as unknown as TalentNodeDef[];
}

// ---- teachable tags, evolution, capture, habitats --------------------------------------

const has = (anatomy: readonly AnatomyTag[], ...tags: AnatomyTag[]) => tags.some((t) => anatomy.includes(t));

/** Teaching tags from anatomy, types and stat shape. Every form accepts guard manuals. */
export function teachableTags(
  anatomy: readonly AnatomyTag[],
  types: readonly TypeId[],
  base: BaseStats,
): MoveTag[] {
  const tags = new Set<MoveTag>(['guard']);
  const ty = (...ts: TypeId[]) => ts.some((t) => types.includes(t));
  if (
    has(
      anatomy,
      'hands',
      'claws',
      'jaws',
      'beak',
      'horns',
      'tail',
      'legs',
      'shell',
      'tentacles',
      'stinger',
      'fins',
    )
  )
    tags.add('contact');
  if (has(anatomy, 'jaws', 'beak')) {
    tags.add('bite');
    tags.add('sound');
  }
  if (has(anatomy, 'horns', 'legs')) tags.add('charge');
  if (has(anatomy, 'horns', 'shell')) tags.add('recoil');
  if (base.spa >= base.atk || has(anatomy, 'floating')) tags.add('beam');
  if (has(anatomy, 'wings') || ty('bug', 'grass', 'poison')) tags.add('powder');
  if (has(anatomy, 'stinger') || ty('grass', 'bug', 'ghost', 'dark', 'poison')) tags.add('drain');
  if (ty('grass', 'water', 'light', 'normal')) tags.add('heal');
  if (has(anatomy, 'wings') || ty('water', 'ice', 'air', 'fire', 'rock', 'astra')) tags.add('weather');
  if (has(anatomy, 'roots') || ty('grass', 'terra', 'electric', 'psychic')) tags.add('terrain');
  if (has(anatomy, 'stinger', 'roots') || ty('rock', 'terra', 'poison', 'metal', 'ice', 'bug'))
    tags.add('hazard');
  const top = Math.max(...STAT_KEYS.map((k) => base[k]));
  if (base.spe === top) tags.add('priority');
  if (base.spe === top || ty('dark', 'psychic')) tags.add('interrupt');
  return [...tags].sort();
}

/** EP for an edge, by the parent's stage and the line it is in (engine typical values). */
export const EP_TWO_STAGE_EDGE = 160;
export function edgeEp(parentStage: number, lineLength: number): number {
  if (parentStage >= 2) return TYPICAL_EP_STAGE_2_TO_3;
  return lineLength >= 3 ? TYPICAL_EP_STAGE_1_TO_2 : EP_TWO_STAGE_EDGE;
}

/** A branch condition per child type: the first branch is open, siblings get a climate or weather. */
export const BRANCH_CONDITION: Readonly<Record<TypeId, EvoCondition>> = {
  fire: { kind: 'habitat', climate: 'hot' },
  ice: { kind: 'habitat', climate: 'cold' },
  water: { kind: 'habitat', climate: 'coast' },
  grass: { kind: 'habitat', climate: 'forest' },
  bug: { kind: 'habitat', climate: 'forest' },
  terra: { kind: 'habitat', climate: 'arid' },
  rock: { kind: 'habitat', underground: true },
  metal: { kind: 'habitat', underground: true },
  normal: { kind: 'habitat', climate: 'plains' },
  fighting: { kind: 'habitat', climate: 'plains' },
  dark: { kind: 'weather', weather: 'fog' },
  ghost: { kind: 'weather', weather: 'fog' },
  poison: { kind: 'weather', weather: 'rain' },
  air: { kind: 'weather', weather: 'wind' },
  dragon: { kind: 'weather', weather: 'wind' },
  electric: { kind: 'weather', weather: 'storm' },
  psychic: { kind: 'weather', weather: 'starfall' },
  astra: { kind: 'weather', weather: 'starfall' },
  light: { kind: 'weather', weather: 'heat' },
};
/** Expertise points a branch asks for when its type's climate or weather is taken by a sibling. */
export const BRANCH_EXPERTISE_POINTS = 30;

/** Capture resistance by role. */
export const CAPTURE_RESISTANCE = { stage1: 30, middle: 50, final: 65, single: 55, legendary: 90 } as const;
/** XP yield by role (FormDef docs). */
export const XP_YIELD = { stage1: 0.8, middle: 1, final: 1.25, single: 1.25, legendary: 1.5 } as const;

/** Climates a family lives in, from its habitats text and types. */
export const CLIMATE_WORDS: readonly [RegExp, Climate][] = [
  [/\b(desert|dune|sand|arid|dry|badland|canyon|mesa)/i, 'arid'],
  [/\b(snow|ice|glacier|frozen|tundra|cold|frost|fjord|alpine|high pass|peak)/i, 'cold'],
  [/\b(coast|shore|beach|reef|sea|tide|harbou?r|lagoon|surf|bay|mangrove|estuar)/i, 'coast'],
  [/\b(forest|wood|grove|jungle|canopy|thicket|glade)/i, 'forest'],
  [/\b(volcan|crater|lava|hot spring|furnace|ember|scorch|heat(?!h))/i, 'hot'],
  [/\b(plain|meadow|field|grassland|pasture|steppe|terrace|valley|farm|village|town|street)/i, 'plains'],
];
export const UNDERGROUND_WORDS = /\b(cave|cavern|underground|burrow|tunnel|mine|grotto|crypt|catacomb)/i;

export function habitatsFor(brief: FamilyBrief): FamilyHabitatBrief[] {
  const text = brief.habitats.join(' ; ');
  const climates = CLIMATE_WORDS.filter(([re]) => re.test(text)).map(([, c]) => c);
  if (!climates.length) climates.push('plains');
  const underground = UNDERGROUND_WORDS.test(text);
  return brief.stages.map((s) => ({
    formId: s.formId,
    habitats: [...brief.habitats],
    climates: [...climates],
    underground,
  }));
}

// ---- catalog text ----------------------------------------------------------------------

const sentence = (s: string) => {
  const t = s
    .trim()
    .replace(/^(base|adds?)\s*:\s*/i, '')
    .replace(/[.;\s]+$/, '');
  return t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}.` : '';
};

/** One-to-two sentences per form, from the brief: the concept for the root, the change otherwise. */
export function catalogText(brief: FamilyBrief, s: StageBrief): string {
  const isFinal = !brief.stages.some((o) => o.from === s.formId);
  // The change's first clause, or the whole change when that clause alone is a bare "Bigger.".
  const clause = (s.change.split(';')[0] ?? s.change).trim();
  const first = s.stage === 1 ? sentence(brief.concept) : sentence(clause.length >= 30 ? clause : s.change);
  const second = isFinal && brief.stages.length > 1 ? sentence(brief.lore) : '';
  return [first, second].filter(Boolean).join(' ');
}

// ---- learnsets -------------------------------------------------------------------------

/** The most coverage types tried when the default count cannot fill the schedule. */
export const MAX_COVERAGE_TYPES = 8;

/** Words in a brief that tie a family to a coverage type (tightened to avoid false positives). */
export const TYPE_WORDS: Readonly<Record<TypeId, RegExp>> = {
  normal: /$^/,
  fire: /\b(fire|flame|ember|ash|lava|magma|kiln|forge|smoulder|smolder|scorch|burn|volcan|cinder|blaze|furnace|soot)/i,
  water:
    /\b(water|river|sea|ocean|tide|tidal|lake|pond|marsh|swamp|wave|rain|kelp|reef|brine|stream|delta|estuar|lagoon|puffer|whale|narwhal|otter|fish|squid|cuttlefish|salamander|heron|egret|tern|seal)/i,
  grass:
    /\b(leaf|leaves|moss|grass|fern|flower|bloom|petal|vine|root|seed|sprout|bud|sapling|tree|bark|reed|lichen|kelp)/i,
  electric: /\b(electric|lightning|thunder|static|volt|magnet|storm\s*cloud|storm\s*egret|thunderhead)/i,
  ice: /\b(ice|icy|frost|snow|glacier|cold|rime|hail|frozen|winter|sleet|fjord|floe|tundra)/i,
  poison: /\b(poison|venom|toxic|toxin|sting|stinger|spore|ooze|sludge|bile|nettle|rot|puffer)/i,
  bug: /\b(beetle|insect|bug|larva|grub|moth|mantis|ant|silk|chitin|hive|swarm|weevil|cricket|spider|wasp)/i,
  fighting: /\b(fight|fighter|brawl|box|boxer|wrestl|punch|kick|martial|duel|spar|grappl|pummel|knuckle)/i,
  psychic: /\b(psychic|mind|dream|trance|hypno|thought|oracle|seer|eye-?spot|telepath|omen)/i,
  dark: /\b(shadow|dusk|gloom|moonless|ambush|thief|sly|cunning|nocturnal|night\s+raider|lurk|prowl|ink|hooded|alley)/i,
  ghost: /\b(ghost|spirit|haunt|wisp|phantom|grave|tomb|shroud|lost soul|wraith|spectral)/i,
  dragon: /\b(dragon|drake|wyrm|wyvern|serpent king|ancient scale)/i,
  terra: /\b(earth|mud|soil|burrow|dig|dune|sand|clay|loam|tunnel|peat|wallow|silt|mire)/i,
  rock: /\b(rock|stone|boulder|pebble|crag|cliff|slate|granite|basalt|mineral|crystal|cairn|geode|gravel)/i,
  air: /\b(air|wind|gale|sky|cloud|breeze|glid|soar|flight|flying|wing|feather|kite|gust|updraft|thermal|bird|hawk|owl|tern)/i,
  metal:
    /\b(metal|iron|steel|copper|bronze|chrome|rivet|blade|foundry|alloy|forge|tongs|cog|gear|clockwork|anvil|wire|cable)/i,
  light:
    /\b(lantern|beacon|radiant|radiance|lumin|halo|gleam|prism|sunbeam|dawnlight|sunlit|shimmer|luminous)/i,
  astra: /\b(star|astral|comet|meteor|cosmic|constellation|orbit|moon|nebula|celestial|void)/i,
};

/** Thematic natural-neighbor coverage types for each primary/secondary type. */
const TYPE_NATURAL_NEIGHBORS: Readonly<Record<TypeId, readonly TypeId[]>> = {
  normal: ['fighting', 'dark', 'terra', 'air'],
  fire: ['terra', 'rock', 'dark', 'dragon'],
  water: ['ice', 'dark', 'air', 'poison'],
  grass: ['terra', 'poison', 'bug', 'light'],
  electric: ['air', 'metal', 'light', 'fire'],
  ice: ['water', 'air', 'rock', 'dark'],
  poison: ['dark', 'bug', 'terra', 'water'],
  bug: ['poison', 'grass', 'air', 'dark'],
  fighting: ['rock', 'terra', 'dark', 'metal'],
  psychic: ['light', 'ghost', 'astra', 'dark'],
  dark: ['poison', 'ghost', 'fighting', 'psychic'],
  ghost: ['dark', 'psychic', 'poison', 'astra'],
  dragon: ['fire', 'air', 'electric', 'astra'],
  terra: ['rock', 'fighting', 'dark', 'poison'],
  rock: ['terra', 'metal', 'fighting', 'dark'],
  air: ['water', 'electric', 'light', 'dragon'],
  metal: ['rock', 'terra', 'electric', 'fighting'],
  light: ['psychic', 'air', 'astra', 'grass'],
  astra: ['psychic', 'light', 'dragon', 'ghost'],
};

/** Coverage pairs that contradict a creature's type (only allowed if another stage in the line has that type). */
const COVERAGE_CLASH: Partial<Record<TypeId, readonly TypeId[]>> = {
  fire: ['ice', 'water', 'grass', 'bug', 'light'],
  ice: ['fire', 'grass', 'bug', 'terra'],
  water: ['fire', 'metal', 'terra', 'fighting', 'bug'],
  grass: ['fire', 'ice', 'metal', 'electric', 'fighting'],
  bug: ['ice', 'metal', 'rock', 'dragon', 'fighting'],
  air: ['terra', 'rock', 'metal', 'fighting'],
  rock: ['water', 'ice', 'air', 'grass', 'light'],
  terra: ['air', 'ice', 'water', 'light', 'astra'],
  light: ['dark', 'poison', 'terra', 'rock', 'bug'],
  dark: ['light', 'water', 'grass', 'astra'],
  normal: ['astra', 'ghost', 'dragon', 'metal', 'ice'],
  poison: ['metal', 'ice', 'light', 'astra', 'rock'],
  ghost: ['rock', 'terra', 'metal', 'fighting', 'water'],
  fighting: ['water', 'ice', 'light', 'astra', 'ghost', 'air'],
  electric: ['terra', 'rock', 'water', 'grass', 'ice', 'fighting'],
  psychic: ['fighting', 'rock', 'terra', 'metal', 'bug'],
  metal: ['grass', 'water', 'bug', 'poison', 'ice'],
  astra: ['fighting', 'bug', 'poison', 'terra', 'grass'],
};

/** Anatomy-based thematic type pull (species-connected coverage). */
function anatomyAffinity(anatomy: readonly AnatomyTag[], t: TypeId): number {
  if (t === 'water' && has(anatomy, 'fins', 'tentacles')) return 5;
  if (t === 'air' && has(anatomy, 'wings', 'beak')) return 5;
  if (t === 'grass' && has(anatomy, 'roots')) return 5;
  if ((t === 'bug' || t === 'poison') && has(anatomy, 'stinger')) return 4;
  if (t === 'rock' && has(anatomy, 'shell')) return 4;
  if (
    (t === 'dark' || t === 'fighting') &&
    has(anatomy, 'claws', 'jaws', 'horns') &&
    !has(anatomy, 'floating', 'fins')
  )
    return 2;
  if ((t === 'psychic' || t === 'ghost' || t === 'astra') && has(anatomy, 'floating')) return 3;
  return 0;
}

/** Anatomy-based contradictions (e.g., floating moths/fish shouldn't learn Dig In or Granite Set). */
function anatomyClashes(anatomy: readonly AnatomyTag[], t: TypeId): boolean {
  if ((t === 'terra' || t === 'rock') && has(anatomy, 'floating', 'wings', 'fins')) return true;
  if (t === 'fighting' && has(anatomy, 'fins', 'tentacles', 'noLegs')) return true;
  return false;
}

/**
 * Coverage types for a form: strongly prioritizes species brief words, evolution-line types,
 * anatomy fit, and natural thematic neighbors over raw type-chart reach, while blocking
 * nonsensical contradictions (unless explicitly named in the brief).
 */
export function briefCoverageTypes(
  own: readonly TypeId[],
  chart: TypeChart,
  n: number,
  text: string,
  lineTypes: readonly TypeId[],
  key: string,
  anatomy: readonly AnatomyTag[] = [],
): TypeId[] {
  const hitsHard = (t: TypeId) => new Set(TYPE_IDS.filter((d) => chart?.[t]?.[d] === 2));
  const covered = new Set<TypeId>();
  for (const t of own) for (const d of hitsHard(t)) covered.add(d);
  const explicitWord = (t: TypeId) => TYPE_WORDS[t].test(text);
  const isLineType = (t: TypeId) => lineTypes.includes(t) && !own.includes(t);
  const hardBanned = new Set<TypeId>();
  for (const t of own) {
    for (const c of COVERAGE_CLASH[t] ?? []) {
      if (!isLineType(c)) hardBanned.add(c);
    }
  }
  const naturalSet = new Set(own.flatMap((t) => TYPE_NATURAL_NEIGHBORS[t] ?? []));
  const affinity = (t: TypeId) =>
    (isLineType(t) ? 12 : 0) +
    (explicitWord(t) ? 8 : 0) +
    anatomyAffinity(anatomy, t) +
    (naturalSet.has(t) ? 4 : 0) -
    (anatomyClashes(anatomy, t) && !explicitWord(t) && !isLineType(t) ? 10 : 0);

  const preferredCandidates = TYPE_IDS.filter(
    (t) => !own.includes(t) && t !== 'normal' && !hardBanned.has(t),
  );
  const fallbackCandidates = TYPE_IDS.filter((t) => !own.includes(t) && t !== 'normal');
  const out: TypeId[] = [];
  while (out.length < n) {
    const pool = preferredCandidates.some((t) => !out.includes(t)) ? preferredCandidates : fallbackCandidates;
    let best: TypeId | null = null;
    let bestScore = -999;
    for (const t of pool) {
      if (out.includes(t)) continue;
      const gain = [...hitsHard(t)].filter((d) => !covered.has(d)).length;
      const score = affinity(t) + 0.5 * gain + 0.4 * unit(`${key}:${t}`);
      if (score > bestScore) {
        best = t;
        bestScore = score;
      }
    }
    if (best === null) break;
    out.push(best);
    for (const d of hitsHard(best)) covered.add(d);
  }
  return out;
}

/**
 * The engine's plan for a form; when the catalog cannot fill the schedule from the default
 * coverage types, more coverage types are added (best first) until it can. With `brief`, the
 * coverage types come from `briefCoverageTypes`; without it (pilot A, whose learnsets the slice
 * tests pin), from the engine's chart-only choice.
 */
export function learnPlan(
  form: Parameters<typeof generatePlan>[0],
  moves: readonly MoveDef[],
  chart: TypeChart,
  notes: string[],
  brief?: FamilyBrief,
): ReturnType<typeof generatePlan> {
  const own = [...form.types] as TypeId[];
  const first = DEFAULT_COVERAGE_TYPES + (own.includes('normal') ? 1 : 0);
  const text = brief ? [brief.concept, brief.hook, ...Object.values(brief.shapeCues ?? {})].join(' ') : '';
  const lineTypes = brief ? [...new Set(brief.stages.flatMap((s) => s.types))] : [];
  const coverage = (n: number) =>
    brief
      ? briefCoverageTypes(own, chart, n, text, lineTypes, seedId(brief.familyId as string), form.anatomy)
      : chooseCoverageTypes(own, chart, n);
  let last: Error | null = null;
  for (let n = first; n <= MAX_COVERAGE_TYPES; n++) {
    try {
      const plan = generatePlan(form, moves, { chart, coverage: coverage(n) });
      if (n > first) notes.push(`${form.id}: learnset needed ${n} coverage types (catalog gap)`);
      return plan;
    } catch (e) {
      last = e as Error;
    }
  }
  throw new FamilyDataError(`${form.id}: learnset: ${last?.message}`);
}

/** Preserve utility moves and give each new catch a matching attack in its default loadout. */
function alignLearnPlan(
  form: Parameters<typeof generatePlan>[0],
  generated: ReturnType<typeof generatePlan>,
  moves: ReadonlyMap<string, MoveDef>,
  primary: 'atk' | 'spa',
): ReturnType<typeof generatePlan> {
  const preferred = primary === 'atk' ? 'physical' : 'special';
  const plan = generated.learnset.map(({ moveId }) => moves.get(moveId) as MoveDef);
  const coverage = [...form.types, 'normal', ...generated.coverage];
  const affinity = (m: MoveDef) => {
    const index = coverage.indexOf(m.type);
    return index === -1 ? coverage.length : index;
  };
  const candidates = [...moves.values()]
    .filter((m) => m.category === preferred && canUse(form, m))
    .sort((a, b) => affinity(a) - affinity(b) || a.id.localeCompare(b.id));
  const schedule = generated.learnset.map(({ level }) => level);
  const fits = (m: MoveDef, i: number) => inTierWindow(schedule[i] as number, m.learnTier);
  const authored = FORM_OVERRIDES[form.id]?.learnAt;
  if (authored) {
    const [level, moveId] = authored;
    const move = moves.get(moveId);
    const slot = schedule.indexOf(level);
    const previous = plan[slot];
    const later = plan.findIndex((m) => m.id === moveId);
    if (
      !move ||
      (move.category !== preferred && move.category !== 'status') ||
      !canUse(form, move) ||
      !previous ||
      previous.category === 'status' ||
      !fits(move, slot) ||
      (later !== -1 && !fits(previous, later))
    )
      throw new FamilyDataError(`${form.id}: ${moveId} cannot take the attack slot at level ${level}`);
    plan[slot] = move;
    if (later !== -1 && later !== slot) plan[later] = previous;
  }
  for (const [end, level] of schedule.entries()) {
    if (schedule[end + 1] === level) continue;
    const start = Math.max(0, end + 1 - LOADOUT_SLOTS.moves);
    const equipped = plan.slice(start, end + 1);
    if (equipped.some((m) => m.category === preferred)) continue;
    const slots = equipped.map((_, i) => start + i).reverse();
    slots.sort((a, b) => Number(plan[a]?.category === 'status') - Number(plan[b]?.category === 'status'));
    for (const i of slots) {
      const previous = plan[i] as MoveDef;
      const keepsEarlyTier = (m: MoveDef) =>
        (schedule[i] as number) > HIGH_TIER_BY_LEVEL ||
        previous.learnTier < HIGH_TIER ||
        m.learnTier >= HIGH_TIER;
      const later = plan.findIndex(
        (m, j) => j > end && m.category === preferred && fits(m, i) && fits(previous, j) && keepsEarlyTier(m),
      );
      if (later !== -1) {
        plan[i] = plan[later] as MoveDef;
        plan[later] = previous;
        break;
      }
      const replacement = candidates.find((m) => fits(m, i) && keepsEarlyTier(m) && !plan.includes(m));
      const relocateUtility =
        previous.category === 'status'
          ? plan.findIndex(
              (m, j) =>
                j > end &&
                m.category !== 'status' &&
                fits(previous, j) &&
                ((schedule[j] as number) > HIGH_TIER_BY_LEVEL ||
                  m.learnTier < HIGH_TIER ||
                  previous.learnTier >= HIGH_TIER),
            )
          : -1;
      if (replacement && (previous.category !== 'status' || relocateUtility !== -1)) {
        plan[i] = replacement;
        if (relocateUtility !== -1) plan[relocateUtility] = previous;
        break;
      }
    }
    if (!plan.slice(start, end + 1).some((m) => m.category === preferred))
      throw new FamilyDataError(`${form.id}: no matching ${preferred} attack in its level ${level} loadout`);
  }
  const ids = plan.map((m) => m.id);
  return { ...generated, plan: ids, learnset: layPlan(ids, schedule) };
}

// ---- assembly --------------------------------------------------------------------------

export interface BuildInput {
  brief: FamilyBrief;
  /** The family's catalog slot; null for pilot families (types and stages from the brief). */
  slot: FamilySlot | null;
  /** Field index per form id. */
  indexes: ReadonlyMap<string, number>;
  moves: Iterable<MoveDef>;
  chart: TypeChart;
}

export interface BuiltFamily {
  data: FamilyData;
  /** One-to-two sentence catalog entries per form. */
  catalogText: Record<string, string>;
  /** Notes for the reviewer (slot mapping, fallbacks taken). */
  notes: string[];
}

export class FamilyDataError extends Error {}

/**
 * The brief as the stat and move generator reads it: a family in `GENERATOR_PINS` keeps the text
 * and stage anatomy it was generated from, so an art redesign that rewrites the brief changes no
 * stats or learnsets. Catalog text still comes from the brief itself. Anatomy tags stay pinned
 * too: moves check `requires` against `FormDef.anatomy`, so they gate what a form can use.
 */
export function generatorBrief(brief: FamilyBrief): FamilyBrief {
  const pin = GENERATOR_PINS[brief.familyId as string];
  if (!pin) return brief;
  return {
    ...brief,
    concept: pin.concept,
    hook: pin.hook,
    inspiration: [...pin.inspiration],
    habitats: [...pin.habitats],
    lore: pin.lore,
    stages: brief.stages.map((s) => {
      const p = pin.stages[s.formId as string];
      return p ? { ...s, change: p.change, anatomy: [...p.anatomy] as AnatomyTag[] } : s;
    }),
  };
}

export function buildFamily(input: BuildInput): BuiltFamily {
  const { brief, slot } = input;
  const gen = generatorBrief(brief);
  const genStage = (s: StageBrief): StageBrief => gen.stages.find((g) => g.formId === s.formId) ?? s;
  const moves = [...input.moves];
  const movesById = new Map(moves.map((move) => [move.id as string, move]));
  const notes: string[] = [];
  const famId = brief.familyId as string;
  const stages = brief.stages;
  const root = stages.find((s) => s.stage === 1 && !s.from);
  if (!root) throw new FamilyDataError(`${famId}: the brief has no stage-1 root`);
  const children = (id: FormId) => stages.filter((s) => s.from === id);
  const below = (id: FormId): number => Math.max(0, ...children(id).map((c) => 1 + below(c.formId)));
  const lineLength = 1 + below(root.formId);

  const slotForms = slot ? matchSlot(brief, slot) : null;
  if (slot && !slotForms)
    throw new FamilyDataError(`${famId}: the brief's stages and types do not match slot ${slot.slot}`);
  const legendary = slot?.shape === 'legendary';
  if (slot) notes.push(`slot ${slot.slot} (${slot.shape}, ${slot.regions.join(', ')})`);
  else notes.push('pilot family: no catalog slot yet; types and stages from the brief, provisional index');

  // Stats: one weight shape per family (from the root), totals rising by stage within the bands.
  const weights = statWeights(gen, genStage(root));
  const spreads = new Map<FormId, BaseStats>();
  const bases = new Map<FormId, BaseStats>();
  const primaries = new Map<FormId, 'atk' | 'spa'>();
  for (const s of stages) {
    const kind = lineKind(s.stage, below(s.formId), legendary);
    const own = statWeights(gen, genStage(s));
    // Blend the family shape with this stage's own leanings, so a stage that adds horns hits harder.
    const w = Object.fromEntries(STAT_KEYS.map((k) => [k, weights[k] * 0.6 + own[k] * 0.4])) as Record<
      StatKey,
      number
    >;
    const generated = targetTotal(seedId(famId), kind, s.stage);
    // v0.77: a final form other than a legendary totals 500–549.
    const total =
      originalTotals[s.formId] ??
      (legendary && s.stage < 3
        ? s.stage === 1
          ? 320 + (hash(famId) % 41)
          : 440 + (hash(famId) % 51)
        : s.stage === 2 && children(s.formId).length
          ? Math.min(
              generated,
              ...children(s.formId).map((child) => (originalTotals[child.formId] ?? 520) - 60),
            )
          : !legendary && below(s.formId) === 0
            ? liftFinalTotal(generated)
            : generated);
    const spread = spreadStats(total, w, legendary);
    const hand = FORM_OVERRIDES[s.formId as string]?.base;
    if (hand && sumStats(hand) !== sumStats(spread))
      throw new FamilyDataError(`${s.formId}: override total ${sumStats(hand)} is not ${sumStats(spread)}`);
    const base = hand ?? spread;
    const primary = FORM_OVERRIDES[s.formId]?.primary ?? (base.atk >= base.spa ? 'atk' : 'spa');
    spreads.set(s.formId, base);
    primaries.set(s.formId, primary);
    bases.set(s.formId, specialiseBase(s.formId, base, primary, total, legendary));
  }
  const rootBase = bases.get(root.formId) as BaseStats;
  const extras = familyNodes(gen, genStage(root), rootBase);

  const forms: FormDef[] = stages.map((s) => {
    const base = bases.get(s.formId) as BaseStats;
    const kids = children(s.formId);
    const role: keyof typeof XP_YIELD =
      legendary && !kids.length
        ? 'legendary'
        : lineLength === 1
          ? 'single'
          : kids.length === 0
            ? 'final'
            : s.stage === 1
              ? 'stage1'
              : 'middle';

    // Evolutions: the first branch is open; siblings need their type's climate or weather.
    const taken = new Set<string>();
    const evolutions: EvolutionEdge[] = kids.map((k, i) => {
      const conditions: EvoCondition[] = [];
      if (i > 0) {
        const c = BRANCH_CONDITION[k.types[0]];
        const key = JSON.stringify(c);
        if (!taken.has(key)) {
          conditions.push(c);
          taken.add(key);
        } else {
          conditions.push({ kind: 'expertise', type: k.types[0], minPoints: BRANCH_EXPERTISE_POINTS });
        }
      }
      const hand = FORM_OVERRIDES[k.formId as string]?.conditions;
      return {
        to: k.formId,
        ep: Math.round(edgeEp(s.stage, lineLength) * (legendary ? 1.25 : 1)),
        conditions: hand ? [...hand] : conditions,
      };
    });

    const pilot = PILOT_TALENTS[s.formId as string];
    const primary = primaries.get(s.formId) as 'atk' | 'spa';
    const paths = pilot
      ? [...pilot.talentPaths]
      : (FORM_OVERRIDES[s.formId as string]?.talentPaths ?? talentPaths(s.types, base));
    const talentExtras = pilot ? (pilot.talentExtras as unknown as TalentNodeDef[]) : extras;

    const sketch = {
      id: s.formId,
      familyId: brief.familyId,
      types: s.types,
      anatomy: genStage(s).anatomy,
      base: spreads.get(s.formId) as BaseStats,
    };
    const plan = alignLearnPlan(
      sketch,
      learnPlan(sketch, moves, input.chart, notes, pilot ? undefined : gen),
      movesById,
      primary,
    );

    const obtain: ObtainMethod[] =
      legendary && !kids.length
        ? ['legendary', 'evolution']
        : s.stage === 1
          ? ['wild']
          : legendary || WILD_EVOLVED_FORMS.has(s.formId as string)
            ? ['evolution', 'wild']
            : ['evolution'];
    const index = input.indexes.get(slotForms?.get(s.formId)?.slot ?? (s.formId as string));
    if (index === undefined) throw new FamilyDataError(`${s.formId}: no field index`);

    const form: FormDef = {
      id: s.formId,
      index,
      familyId: brief.familyId,
      stage: s.stage,
      final: kids.length === 0,
      name: s.name,
      types: (s.types.length === 1 ? [s.types[0]] : [s.types[0], s.types[1]]) as FormDef['types'],
      base: FORM_OVERRIDES[s.formId]?.roleStats ?? roleStats(base, rootBase, primary, legendary),
      anatomy: [...genStage(s).anatomy],
      captureResistance: CAPTURE_RESISTANCE[role],
      xpYield: XP_YIELD[role],
      talentPaths: paths as unknown as readonly [ArchetypeId, ArchetypeId, ArchetypeId],
      talentExtras,
      learnset: plan.learnset,
      movePlan: plan.plan,
      teachable: teachableTags(genStage(s).anatomy, s.types, base),
      evolutions,
      obtain,
      ...(legendary ? { legendary: true } : {}),
    };
    return form;
  });

  const data: FamilyData = {
    family: {
      id: brief.familyId,
      root: root.formId,
      forms: stages.map((s) => s.formId),
      homeRegion: slot?.home ?? brief.catalog.home,
      branching: stages.some((s) => children(s.formId).length > 1),
    },
    forms,
    habitats: habitatsFor(gen),
  };
  const text = Object.fromEntries(
    stages.map((s) => [
      s.formId as string,
      FORM_OVERRIDES[s.formId as string]?.catalogText ?? catalogText(brief, s),
    ]),
  );
  return { data, catalogText: text, notes };
}
