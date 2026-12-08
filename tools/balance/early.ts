/**
 * Early-route check (track T25c, integrator addendum to P6): each starter against every species
 * of a region's first two walking habitats, one on one, at the level the player meets them.
 *
 * - Habitats: the region's first two `walk` habitats in authored order (`regionPacks`).
 * - Level: each slot's middle band position at the region's k; the starter at that level too,
 *   never below the starting level 5 (`STARTER_LEVEL`).
 * - Standard regions are checked as an opening region (k = 0, stage-1 starters), since any
 *   standard region can offer the starters; advanced regions at their own k with the starter
 *   families' final forms.
 * - Both Kindrels come from `createKindrel`, as the game builds the starter and wild Kindrels
 *   (the latest learned moves). The player is the casual persona (AI tier 1) with one heal
 *   item and no Calls; the wild Kindrel plays the Wild tier (0). A wild battle's rules.
 */
import { CONTENT } from '../../content/index';
import { bandFor, levelAt } from '../../src/contracts/bands';
import type { BattleKindrel, BattleSetup } from '../../src/contracts/battle';
import {
  ADVANCED_REGION_IDS,
  type FormId,
  type KindrelUid,
  type RegionId,
  type TrainerId,
} from '../../src/contracts/ids';
import type { HabitatDef } from '../../src/contracts/world';
import { presetIdFor, rulesFor } from '../../src/engine/battle/features';
import { createKindrel, toBattleKindrel } from '../../src/engine/progression/kindrel/create';
import { combine32, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { regionPacks, regionStarters } from '../../src/game/campaign/regions';
import { REGION_BY_K } from './difficulty';
import { outcome, play, Tally } from './sims';
import { agent, bag } from './teams';

/** The level a starter is given (`STARTER_LEVEL` in the slice game). */
export const STARTER_LEVEL = 5;
/**
 * The old campus trio (`STARTER_FORMS` in the slice game). Since owner direction v0.63 a first
 * trip starts with the region's own three (`starterTrio`); the advanced regions' early check
 * still uses this trio's final forms as a stand-in for a veteran's team.
 */
export const STARTERS: readonly FormId[] = ['brimbub', 'dripseed', 'puffwick'] as FormId[];

/** A region's own three first partners (`content/regions/<r>/starters.ts`, track STARTERS-CORE). */
export function starterTrio(regionId: RegionId): readonly FormId[] {
  return regionStarters(regionId).choices;
}

export interface EarlyRow {
  regionId: RegionId;
  k: number;
  habitatId: string;
  starter: FormId;
  wild: FormId;
  /** The wild Kindrel's level, and the starter's: the same, but never below `STARTER_LEVEL`. */
  level: number;
  starterLevel: number;
  /** The species' share of the habitat's encounter weight (all its slots). */
  weightShare: number;
  result: Tally;
}

/** The final form of a form's family (the advanced-region stand-in for an evolved starter). */
function finalForm(id: FormId): FormId {
  const fam = CONTENT.families.get(CONTENT.forms.get(id)?.familyId as never);
  const forms = (fam?.forms ?? [id]).map((f) => CONTENT.forms.get(f)).filter((f) => f !== undefined);
  return (forms.find((f) => f.final)?.id ?? id) as FormId;
}

function kindrel(formId: FormId, level: number, uid: string, regionId: RegionId): BattleKindrel {
  const k = createKindrel(
    {
      uid: uid as KindrelUid,
      formId,
      level,
      capture: {
        method: 'starter',
        regionId,
        gameDay: 0,
        realTime: 0,
        level,
        formId,
        originalTrainer: 'balance' as TrainerId,
      },
    },
    CONTENT,
  );
  return toBattleKindrel(k, CONTENT);
}

function wildSetup(player: BattleKindrel, wild: BattleKindrel, seed: number, side: 0 | 1): BattleSetup {
  const p = { trainerId: 'p' as never, roster: [player], controllers: ['a'], callIds: [], items: bag() };
  const w = { trainerId: 'w' as never, roster: [wild], controllers: ['a'], callIds: [] };
  return {
    kind: 'wild',
    format: 'singles',
    seed,
    sides: side === 0 ? [p, w] : [w, p],
    environment: { weather: 'clear' },
    rules: rulesFor(presetIdFor('wild')),
  } as BattleSetup;
}

/** The region's first two walking habitats, in authored order. */
export function firstHabitats(regionId: RegionId): HabitatDef[] {
  const pack = regionPacks().get(regionId);
  return (pack?.habitats ?? []).filter((h) => h.method === 'walk').slice(0, 2);
}

export function earlyRouteCheck(runs: number, seed: number): { rows: EarlyRow[]; errors: string[] } {
  const rows: EarlyRow[] = [];
  const errors: string[] = [];
  const base = combine32(seed >>> 0, fnv1a32('early'));
  REGION_BY_K.forEach((regionId, regionK) => {
    const advanced = (ADVANCED_REGION_IDS as readonly string[]).includes(regionId);
    const k = advanced ? regionK : 0;
    const starters = advanced ? STARTERS.map(finalForm) : starterTrio(regionId);
    for (const h of firstHabitats(regionId)) {
      const seen = new Set<string>();
      const total = h.slots.reduce((n, x) => n + x.weight, 0);
      for (const slot of h.slots) {
        if (seen.has(slot.formId)) continue;
        seen.add(slot.formId);
        const level = levelAt(bandFor(k), Math.round((slot.relLevel[0] + slot.relLevel[1]) / 2));
        for (const starter of starters) {
          const row: EarlyRow = {
            regionId,
            k,
            habitatId: h.id,
            starter,
            wild: slot.formId,
            level,
            starterLevel: advanced ? level : Math.max(STARTER_LEVEL, level),
            weightShare:
              h.slots.filter((x) => x.formId === slot.formId).reduce((n, x) => n + x.weight, 0) /
              Math.max(1, total),
            result: new Tally(),
          };
          for (let r = 0; r < runs; r++) {
            const s = deriveSeed(base, fnv1a32(`${h.id}:${slot.formId}:${starter}`) + r);
            const side = (r % 2) as 0 | 1;
            const p = kindrel(starter, row.starterLevel, `p${r}`, regionId);
            const w = kindrel(slot.formId, level, `w${r}`, regionId);
            const agents = [agent(1, 'player', s + 1), agent(0, 'wild', s + 2)] as const;
            const sim = play(
              wildSetup(p, w, s, side),
              side === 0 ? [agents[0], agents[1]] : [agents[1], agents[0]],
              errors,
            );
            if (sim) row.result.add(outcome(sim.result, side));
          }
          rows.push(row);
        }
      }
    }
  });
  return { rows, errors };
}
