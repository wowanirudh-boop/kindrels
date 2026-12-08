/**
 * Evolved forms in the wild (design document §12 v0.21: "Wild evolved forms are catchable but
 * generally rarer"; track EVO).
 *
 * The regions author their wild tables with first-stage forms only. This rule adds a rare
 * evolved layer on top, derived from those tables, so it stays in step with the family data:
 *
 * - Stage 2: in a habitat where a first-stage form spawns, one of its evolutions may spawn
 *   too, rare, at the top of the parent's level range and above (an evolved form is met a
 *   little stronger). The habitat's earliest tables (parent range starting below
 *   `minStage2Rel` per mille of the band) stay free of evolved forms.
 * - Stage 3: sparse. Only habitats whose slots start at `minStage3Rel` or later, at most one
 *   per habitat, very rare, at the top of the band.
 * - Each added form must be in the region's catalog, live in the habitat's climate (its
 *   brief; underground habitats only take forms the brief has underground), not be legendary and not already spawn in that habitat. Among branches, the one
 *   whose own evolution condition fits the habitat (its climate, or underground) wins; then
 *   one without conditions; then the first.
 * - The evolved slots share at most `weightShare` of the habitat's authored weight, so the
 *   authored forms keep at least 90% of the encounters. A habitat too small to spare a whole
 *   weight point gets none.
 * - No type of an added form may end up on more than `maxTypeShare` of the region's slots.
 * - Period and weather limits of the parent's slot carry over.
 */
import type { RelLevel } from '../../../contracts/bands';
import type { FormDef } from '../../../contracts/form';
import type { FormId } from '../../../contracts/ids';
import type { Climate, HabitatDef, HabitatSlot } from '../../../contracts/world';

export interface EvolvedSpawnRules {
  /** Per mille: stage-2 forms join only parents whose range starts here or later. */
  minStage2Rel: number;
  /** Per mille: stage-3 forms join only habitats whose earliest slot starts here or later. */
  minStage3Rel: number;
  /** Stage-2 slots per habitat at most. */
  maxStage2PerHabitat: number;
  /** A stage-2 slot weighs this share of its parent's slot (at least 1). */
  stage2WeightShare: number;
  /** The evolved slots' total weight, as a share of the habitat's authored weight. */
  weightShare: number;
  /**
   * A type may sit on at most this share of the region's slots (the region validator's
   * `DIVERSITY_RULES.maxTypeShare`); a form that would push one of its types past it is skipped.
   */
  maxTypeShare: number;
}

export const EVOLVED_SPAWN_RULES: Readonly<EvolvedSpawnRules> = Object.freeze({
  minStage2Rel: 100,
  minStage3Rel: 400,
  maxStage2PerHabitat: 2,
  stage2WeightShare: 0.08,
  weightShare: 0.1,
  maxTypeShare: 0.2,
});

export interface EvolvedSpawnInput {
  habitats: readonly HabitatDef[];
  forms: ReadonlyMap<
    FormId,
    Pick<FormDef, 'id' | 'stage' | 'evolutions' | 'legendary'> & { types?: FormDef['types'] }
  >;
  /** The region's catalog (exclusive and shared forms). */
  catalog: ReadonlySet<FormId>;
  /** The climates a form's brief names; a form with none listed is never added. */
  formClimates: (id: FormId) => readonly Climate[] | undefined;
  /** Whether a form's brief has it live underground; only such forms join underground habitats. */
  formUnderground?: (id: FormId) => boolean;
  rules?: Partial<EvolvedSpawnRules>;
}

type Forms = EvolvedSpawnInput['forms'];

/** Whether an edge's conditions fit a habitat (a climate or underground condition it meets). */
function fitsHabitat(forms: Forms, from: FormId, to: FormId, h: HabitatDef): boolean {
  const edge = forms.get(from)?.evolutions.find((e) => e.to === to);
  return (
    edge?.conditions.some(
      (c) =>
        c.kind === 'habitat' &&
        (c.climate === undefined || c.climate === h.climate) &&
        (c.underground === undefined || c.underground === h.underground),
    ) ?? false
  );
}

/** The evolution of `from` to spawn in `h`, or null (see the rules above). */
function pickChild(
  input: EvolvedSpawnInput,
  from: FormId,
  h: HabitatDef,
  taken: ReadonlySet<FormId>,
  typeRoom: (id: FormId) => boolean,
): FormId | null {
  const f = input.forms.get(from);
  if (!f) return null;
  const ok = f.evolutions
    .map((e) => e.to)
    .filter((to) => {
      const c = input.forms.get(to);
      return (
        c !== undefined &&
        !(c.legendary ?? false) &&
        input.catalog.has(to) &&
        !taken.has(to) &&
        typeRoom(to) &&
        (!h.underground || (input.formUnderground?.(to) ?? false)) &&
        (input.formClimates(to) ?? []).includes(h.climate)
      );
    });
  const fit = ok.find((to) => fitsHabitat(input.forms, from, to, h));
  if (fit) return fit;
  const plain = ok.find((to) => f.evolutions.find((e) => e.to === to)?.conditions.length === 0);
  return plain ?? ok[0] ?? null;
}

const clampRel = (lo: number, hi: number, top: number): RelLevel => {
  const a = Math.min(top, Math.max(0, Math.round(lo)));
  const b = Math.min(top, Math.max(a, Math.round(hi)));
  return [a, b] as RelLevel;
};

/** The slot's period and weather limits, to carry over. */
const limits = (s: HabitatSlot): Pick<HabitatSlot, 'periods' | 'weather'> => ({
  ...(s.periods ? { periods: [...s.periods] } : {}),
  ...(s.weather ? { weather: [...s.weather] } : {}),
});

/** The evolved slots each habitat gains, by habitat id (empty habitats omitted). */
export function evolvedSlots(input: EvolvedSpawnInput): Map<HabitatDef['id'], HabitatSlot[]> {
  const rules: EvolvedSpawnRules = { ...EVOLVED_SPAWN_RULES, ...input.rules };
  const top = Math.max(0, ...input.habitats.flatMap((h) => h.slots.map((s) => s.relLevel[1])));
  const out = new Map<HabitatDef['id'], HabitatSlot[]>();
  // The region's slots per type, as the diversity validator counts them.
  const perType = new Map<string, number>();
  let slotCount = 0;
  const count = (id: FormId) => {
    const types = input.forms.get(id)?.types;
    if (!types) return;
    slotCount++;
    for (const t of new Set(types)) perType.set(t, (perType.get(t) ?? 0) + 1);
  };
  for (const h of input.habitats) for (const s of h.slots) count(s.formId);
  const typeRoom = (id: FormId) =>
    [...new Set(input.forms.get(id)?.types ?? [])].every(
      (t) => (perType.get(t) ?? 0) + 1 <= rules.maxTypeShare * (slotCount + 1),
    );
  for (const h of input.habitats) {
    const total = h.slots.reduce((n, s) => n + s.weight, 0);
    let budget = Math.floor(total * rules.weightShare);
    if (budget < 1) continue;
    const taken = new Set<FormId>(h.slots.map((s) => s.formId));
    const added: HabitatSlot[] = [];
    // Heavier parents first; ties keep the authored order.
    const parents = h.slots
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => input.forms.get(s.formId)?.stage === 1 && s.relLevel[0] >= rules.minStage2Rel)
      .sort((a, b) => b.s.weight - a.s.weight || a.i - b.i)
      .map(({ s }) => s);
    const stage2: { parent: HabitatSlot; formId: FormId }[] = [];
    for (const s of parents) {
      if (stage2.length >= rules.maxStage2PerHabitat) break;
      const child = pickChild(input, s.formId, h, taken, typeRoom);
      if (!child) continue;
      const weight = Math.max(1, Math.round(s.weight * rules.stage2WeightShare));
      if (weight > budget) continue;
      budget -= weight;
      taken.add(child);
      count(child);
      stage2.push({ parent: s, formId: child });
      const span = s.relLevel[1] - s.relLevel[0];
      added.push({
        formId: child,
        weight,
        relLevel: clampRel(s.relLevel[1] - span / 2, s.relLevel[1] + span, top),
        rarity: 'rare',
        ...limits(s),
      });
    }
    const earliest = Math.min(...h.slots.map((s) => s.relLevel[0]));
    if (earliest >= rules.minStage3Rel && budget >= 1)
      for (const { parent, formId } of stage2) {
        const grand = pickChild(input, formId, h, taken, typeRoom);
        if (!grand) continue;
        count(grand);
        const span = parent.relLevel[1] - parent.relLevel[0];
        added.push({
          formId: grand,
          weight: 1,
          relLevel: clampRel(parent.relLevel[1] + span, top, top),
          rarity: 'very-rare',
          ...limits(parent),
        });
        break;
      }
    if (added.length > 0) out.set(h.id, added);
  }
  return out;
}

/** The habitats with their evolved slots appended (the authored slots unchanged and first). */
export function withEvolvedSlots(input: EvolvedSpawnInput): HabitatDef[] {
  const extra = evolvedSlots(input);
  return input.habitats.map((h) => {
    const more = extra.get(h.id);
    return more ? { ...h, slots: [...h.slots, ...more] } : h;
  });
}
