/**
 * Rare expedition sites (design document §4 v0.56, §23 v0.45; owner answer M4b): one site per
 * legendary slot of the catalog plan (`content/catalog/plan.json`, shape `legendary`, 5 per
 * region, 40 in all). Legendaries are captured only here, never in the story.
 *
 * Every slot names its legendary form (the family the catalog plan gives the slot; each is a
 * single-form family, so the form id is the family id), the area the expedition goes to, and,
 * for the four legendaries the story bible names as met and fought in the story (bible §1
 * rule 6: the Elder, the tomb guardian, the Loom's guardian, the Firstborn), the flag the story
 * scene sets once that battle is won (track LEGENDS).
 *
 * Site areas (track LEGENDS minor decision, planning/gap-legends/STATUS.md): existing wild
 * areas of the legendary's home region, chosen by its catalog lore; a story legendary's site is
 * the place its story battle happens. Every site area has habitats, so the approach battles meet
 * the site's own wildlife (`content/endgame/expeditions.ts`).
 *
 * Unlock pacing (a T27 minor decision, planning/DECISIONS.md): every site opens after the
 * global championship; a region's fifth site, its apex, opens once its other four are captured.
 * A story legendary's site also needs its story flag (always true by then; the condition keeps
 * the link explicit and checked).
 */
import type { ExpeditionCondition, LegendarySiteDef } from '../../src/contracts/endgame';
import {
  type AreaId,
  areaId,
  type FlagId,
  type FormId,
  flagId,
  formId,
  type RegionId,
} from '../../src/contracts/ids';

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

/**
 * The story flags of the four story-linked legendaries: each is set by the scene whose boss
 * battle is that legendary (content/regions/<region>/story/spine.ts).
 */
export const STORY_LEGENDARY_FLAGS = Object.freeze({
  /** Terrace, `terrace-elder-crystal`: the Elder is calmed. */
  elder: flagId('terrace-elder-calmed'),
  /** Starwell, `starwell-confrontation`: the tomb guardian settles under its dais. */
  tombGuardian: flagId('starwell-guardian-calmed'),
  /** Canopy, `canopy-guardian`: the Loom's guardian lies down and the Loom stops. */
  loomGuardian: flagId('canopy-loom-stopped'),
  /** First Wilds, `first-wilds-firstborn`: the Firstborn refuses the pulse. */
  firstborn: flagId('first-wilds-pulse-failed'),
});

/**
 * The story trainers that field the story legendaries (a story battle is a trainer battle, so
 * the legendary cannot be captured there; bible §1 rule 6).
 */
export const STORY_LEGENDARY_TRAINERS = Object.freeze({
  elder: 'terrace-elder',
  tombGuardian: 'starwell-tomb-guardian',
  loomGuardian: 'canopy-loom-guardian',
  firstborn: 'first-wilds-firstborn',
});

interface SlotRow {
  form: string;
  area: string;
  story?: keyof typeof STORY_LEGENDARY_FLAGS;
}

/** Slot n (1–5) of each region, in the catalog plan's order. */
const SLOTS: Readonly<Record<RegionId, readonly SlotRow[]>> = {
  tidewater: [
    { form: 'bathyseer', area: 'fogreed-maze' },
    { form: 'bolidray', area: 'eveningtide-flats' },
    { form: 'brontegale', area: 'glasswater-flats' },
    { form: 'brackhaven', area: 'rootwater-mangrove' },
    { form: 'bubomire', area: 'cinderfen' },
  ],
  terrace: [
    { form: 'dewmantle', area: 'monastery-cellars', story: 'elder' },
    { form: 'drossfount', area: 'broken-aqueduct' },
    { form: 'dirgewind', area: 'prayer-flag-ridge' },
    { form: 'dalafleece', area: 'barley-terraces' },
    { form: 'dolmenhide', area: 'dustwind-plateau' },
  ],
  starwell: [
    { form: 'gnomarch', area: 'glass-dunes' },
    { form: 'giracanth', area: 'steppe-road' },
    { form: 'gaunstrike', area: 'salt-lake-shore' },
    { form: 'gorgipede', area: 'sun-tombs', story: 'tombGuardian' },
    { form: 'gemcinder', area: 'crater-core' },
  ],
  fjord: [
    { form: 'quallveil', area: 'kelp-sound' },
    { form: 'kragtitan', area: 'harrow-strand' },
    { form: 'kaurelle', area: 'glacier-field' },
    { form: 'quillumen', area: 'cliff-walk' },
    { form: 'kystglim', area: 'sea-caves' },
  ],
  canopy: [
    { form: 'mantlegrip', area: 'caldera-rim' },
    { form: 'meandrel', area: 'river-caves' },
    { form: 'mournloom', area: 'great-sinkhole', story: 'loomGuardian' },
    { form: 'murkshroud', area: 'fernroot-trail' },
    { form: 'moonwisp', area: 'lianaway' },
  ],
  'sky-shelf': [
    { form: 'promontyr', area: 'shattered-isle' },
    { form: 'pomagrove', area: 'orchard-rise' },
    { form: 'prismoth', area: 'meadow-steps' },
    { form: 'plodavan', area: 'undershore' },
    { form: 'pewtalon', area: 'hollow-core-upper' },
  ],
  'iron-capital': [
    { form: 'stumpwarden', area: 'sawmill-trail' },
    { form: 'slushtusk', area: 'frostline-pass' },
    { form: 'squallow', area: 'tideway-cut' },
    { form: 'sheafwyrm', area: 'harvest-lane' },
    { form: 'strataclaw', area: 'deep-mines' },
  ],
  'first-wilds': [
    { form: 'yorelume', area: 'origin-tree', story: 'firstborn' },
    { form: 'vastmaul', area: 'redrock-mesa' },
    { form: 'yonderwing', area: 'dawnstep-plain' },
    { form: 'wintervault', area: 'glacier-steps' },
    { form: 'conewraith', area: 'fossil-cliffs' },
  ],
};

function site(regionId: RegionId, n: number, row: SlotRow): LegendarySiteDef {
  const apex = n === LEGENDARIES_PER_REGION;
  const storyFlag: FlagId | null = row.story ? STORY_LEGENDARY_FLAGS[row.story] : null;
  const requires: ExpeditionCondition[] = [{ kind: 'globalChampionship' }];
  if (storyFlag) requires.push({ kind: 'flag', flag: storyFlag });
  if (apex) requires.push({ kind: 'capturedInRegion', regionId, count: LEGENDARIES_PER_REGION - 1 });
  return {
    slot: `${LEGENDARY_SLOT_PREFIX[regionId]}-leg-${String(n).padStart(2, '0')}`,
    regionId,
    formId: formId(row.form) as FormId,
    siteArea: areaId(row.area) as AreaId,
    storyFlag,
    relLevel: apex ? APEX_REL_LEVEL : LEGENDARY_REL_LEVEL,
    approachBattles: apex ? APEX_APPROACH_BATTLES : LEGENDARY_APPROACH_BATTLES,
    requires,
  };
}

/** All 40 sites, region by region in the catalog plan's order. */
export const LEGENDARY_SITES: readonly LegendarySiteDef[] = Object.freeze(
  (Object.keys(LEGENDARY_SLOT_PREFIX) as RegionId[]).flatMap((r) =>
    SLOTS[r].map((row, i) => site(r, i + 1, row)),
  ),
);

/** The site of a slot. */
export function legendarySite(slot: string): LegendarySiteDef | undefined {
  return LEGENDARY_SITES.find((s) => s.slot === slot);
}
