/**
 * The playable slice's stand-in form catalog (track I4).
 *
 * STAND-IN: the content catalog has no families or forms yet (batch 1, track T23, follows the
 * art approval), but the world's habitats already name the twelve pilot families. This module
 * builds a `FamilyDef` and `FormDef` for every stage of every pilot family brief
 * (`content/families/<id>/brief.ts`: names, stages, types and anatomy are the brief's), and
 * fills what the briefs do not say with plain, labelled placeholder values:
 * - base stats: an even spread per stage total, tilted physical or special by family;
 * - learnsets: T9's learnset generator (`generatePlan`) over the real move catalog;
 * - talent paths: three archetypes from the real catalog, picked by family;
 * - evolution: one edge per stage at a flat EP cost, no conditions.
 *
 * When real family data lands in `CONTENT.forms`, `sliceDb()` prefers it form by form, so this
 * file shrinks to nothing without touching the loop.
 */
import { CONTENT } from '../../../content';
import type { FamilyBrief } from '../../../content/art/plans/types';
import type { ContentDb } from '../../contracts/content';
import type {
  BaseStats,
  EvolutionEdge,
  FamilyDef,
  FormDef,
  FormStage,
  LearnEntry,
} from '../../contracts/form';
import type { ArchetypeId, FamilyId, FormId, MoveId, RegionId, TrainerId } from '../../contracts/ids';
import type { TrainerDef } from '../../contracts/trainer';
import { generatePlan } from '../../engine/progression/learnsets';
import { fnv1a32 } from '../../engine/rng';

/** Base stat totals per stage (placeholder values). */
export const STANDIN_STAGE_TOTAL: Readonly<Record<FormStage, number>> = { 1: 300, 2: 405, 3: 500 };
/** EP an evolution edge costs (placeholder). */
export const STANDIN_EVO_EP = 120;
/** Capture resistance per stage (1..100, higher is harder; placeholder). */
export const STANDIN_RESISTANCE: Readonly<Record<FormStage, number>> = { 1: 30, 2: 50, 3: 70 };
const XP_YIELD: Readonly<Record<FormStage, number>> = { 1: 0.8, 2: 1, 3: 1.25 };

function briefs(): FamilyBrief[] {
  const mods = import.meta.glob('../../../content/families/*/brief.ts', { eager: true }) as Record<
    string,
    { brief?: FamilyBrief }
  >;
  return Object.keys(mods)
    .sort()
    .flatMap((p) => (mods[p]?.brief ? [mods[p].brief as FamilyBrief] : []));
}

/** Stats summing to `total`, tilted toward attack or special attack. */
function standinBase(total: number, physical: boolean): BaseStats {
  const q = Math.floor(total / 6);
  const hi = Math.round(q * 1.2);
  const lo = Math.round(q * 0.8);
  const base = { hp: q, atk: physical ? hi : lo, def: q, spa: physical ? lo : hi, spd: q, spe: q };
  const rest = total - Object.values(base).reduce((a, b) => a + b, 0);
  return { ...base, spe: base.spe + rest };
}

function standinLearnset(form: Pick<FormDef, 'id' | 'types' | 'anatomy' | 'base'>): LearnEntry[] {
  try {
    return generatePlan(form, CONTENT.moves.values(), { chart: CONTENT.typeChart }).learnset;
  } catch {
    // The generator could not fill every slot: learn the form's usable attacks of its types.
    const own = [...CONTENT.moves.values()]
      .filter((m) => form.types.includes(m.type) || m.type === 'normal')
      .filter((m) => m.requires.every((r) => form.anatomy.includes(r)))
      .sort((a, b) => a.learnTier - b.learnTier || a.id.localeCompare(b.id))
      .slice(0, 12);
    return own.map((m, i) => ({ level: 1 + i * 4, moveId: m.id as MoveId }));
  }
}

export interface StandinCatalog {
  families: Map<FamilyId, FamilyDef>;
  forms: Map<FormId, FormDef>;
}

let cached: StandinCatalog | null = null;

/** Every pilot family as `FamilyDef` and `FormDef`s (built once). */
export function standinCatalog(): StandinCatalog {
  if (cached) return cached;
  const families = new Map<FamilyId, FamilyDef>();
  const forms = new Map<FormId, FormDef>();
  const archetypes = [...CONTENT.archetypes.keys()].sort() as ArchetypeId[];
  let index = 1;
  for (const b of briefs()) {
    const h = fnv1a32(b.familyId);
    const physical = h % 2 === 0;
    const paths = [0, 1, 2].map((i) => archetypes[(h + i * 7) % Math.max(1, archetypes.length)]);
    const children = (id: FormId) => b.stages.filter((s) => s.from === id);
    for (const s of b.stages) {
      const base = standinBase(STANDIN_STAGE_TOTAL[s.stage], physical);
      const shape = { id: s.formId, types: s.types, anatomy: [...s.anatomy], base };
      const evolutions: EvolutionEdge[] = children(s.formId).map((c) => ({
        to: c.formId,
        ep: STANDIN_EVO_EP,
        conditions: [],
      }));
      forms.set(s.formId, {
        ...shape,
        index: index++,
        familyId: b.familyId,
        stage: s.stage,
        final: evolutions.length === 0,
        name: s.name,
        captureResistance: STANDIN_RESISTANCE[s.stage],
        xpYield: XP_YIELD[s.stage],
        talentPaths: paths as unknown as FormDef['talentPaths'],
        talentExtras: [],
        learnset: standinLearnset(shape),
        teachable: [],
        evolutions,
        obtain: s.stage === 1 ? ['wild', 'starter'] : ['wild', 'evolution'],
      });
    }
    const root = b.stages.find((s) => s.stage === 1) ?? b.stages[0];
    if (!root) continue;
    families.set(b.familyId, {
      id: b.familyId,
      root: root.formId,
      forms: b.stages.map((s) => s.formId),
      homeRegion: b.catalog.home as RegionId,
      branching: b.stages.some((s) => children(s.formId).length > 1),
    });
  }
  cached = { families, forms };
  return cached;
}

/** The content database the slice plays on: the real catalog, with the stand-ins where it is empty. */
export function sliceDb(trainers: readonly TrainerDef[] = []): ContentDb {
  const s = standinCatalog();
  const forms = new Map<FormId, FormDef>(s.forms);
  for (const [id, f] of CONTENT.forms) forms.set(id, f);
  const families = new Map<FamilyId, FamilyDef>(s.families);
  for (const [id, f] of CONTENT.families) families.set(id, f);
  const allTrainers = new Map<TrainerId, TrainerDef>(CONTENT.trainers);
  for (const t of trainers) if (!allTrainers.has(t.id)) allTrainers.set(t.id, t);
  return { ...CONTENT, forms, families, trainers: allTrainers };
}

/** A form's display name (the catalog's, else the id). */
export function formName(db: Pick<ContentDb, 'forms'>, id: FormId | string): string {
  return db.forms.get(id as FormId)?.name ?? String(id);
}
