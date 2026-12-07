/**
 * Rare expedition sites (design document §4 v0.56, §23 v0.45; owner answer M4b): one site per
 * legendary slot of the catalog plan (`content/catalog/plan.json`, shape `legendary`, 5 per
 * region, 40 in all). Legendaries are captured only here, never in the story.
 *
 * These are stubs that the creature catalog fills: `formId` stays null until a slot has its
 * form, `siteArea` until the region's endgame site is built, and `storyFlag` is set on the
 * slots whose legendary is met in the story (the Elder, the tomb guardian, the Loom's guardian,
 * the Firstborn) once the catalog says which slots those are.
 *
 * Unlock pacing (a T27 minor decision, planning/DECISIONS.md): every site opens after the
 * global championship; a region's fifth site, its apex, opens once its other four are captured.
 */
import type { LegendarySiteDef } from '../../src/contracts/endgame';
import type { RegionId } from '../../src/contracts/ids';

/** Catalog slot prefix per region, as the catalog plan names them. */
export const LEGENDARY_SLOT_PREFIX: Readonly<Record<RegionId, string>> = Object.freeze({
  tidewater: 'tw',
  terrace: 'te',
  starwell: 'sw',
  fjord: 'fj',
  canopy: 'ca',
  'sky-shelf': 'sk',
  'iron-capital': 'ic',
  'first-wilds': 'fw',
});

/** Legendaries per region (owner answer M4b: 40 over eight regions). */
export const LEGENDARIES_PER_REGION = 5;
/** Band position of an ordinary legendary and of a region's apex (the fifth), per mille. */
export const LEGENDARY_REL_LEVEL = 900;
export const APEX_REL_LEVEL = 1000;
/** Wild battles on the way to an ordinary legendary and to the apex. */
export const LEGENDARY_APPROACH_BATTLES = 2;
export const APEX_APPROACH_BATTLES = 3;

function site(regionId: RegionId, n: number): LegendarySiteDef {
  const apex = n === LEGENDARIES_PER_REGION;
  return {
    slot: `${LEGENDARY_SLOT_PREFIX[regionId]}-leg-${String(n).padStart(2, '0')}`,
    regionId,
    formId: null,
    siteArea: null,
    storyFlag: null,
    relLevel: apex ? APEX_REL_LEVEL : LEGENDARY_REL_LEVEL,
    approachBattles: apex ? APEX_APPROACH_BATTLES : LEGENDARY_APPROACH_BATTLES,
    requires: apex
      ? [
          { kind: 'globalChampionship' },
          { kind: 'capturedInRegion', regionId, count: LEGENDARIES_PER_REGION - 1 },
        ]
      : [{ kind: 'globalChampionship' }],
  };
}

/** All 40 sites, region by region in the catalog plan's order. */
export const LEGENDARY_SITES: readonly LegendarySiteDef[] = Object.freeze(
  (Object.keys(LEGENDARY_SLOT_PREFIX) as RegionId[]).flatMap((r) =>
    Array.from({ length: LEGENDARIES_PER_REGION }, (_, i) => site(r, i + 1)),
  ),
);
