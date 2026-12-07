/**
 * Shared identifiers (REVIEW.md C1, C2). Every layer imports ids from here.
 *
 * Closed sets (types, regions) are string-literal unions with a runtime list.
 * Open sets (forms, moves, trainers, ...) are branded strings, made with the
 * constructors below so a FormId can never be passed where a MoveId is expected.
 */

declare const brand: unique symbol;
/** A string that the type checker keeps apart from other strings. */
export type Brand<B extends string> = string & { readonly [brand]: B };

/** The nineteen types (design document §16, final at v0.53). Order is the type chart's row order. */
export const TYPE_IDS = [
  'normal',
  'fire',
  'water',
  'grass',
  'electric',
  'ice',
  'poison',
  'bug',
  'fighting',
  'psychic',
  'dark',
  'ghost',
  'dragon',
  'terra',
  'rock',
  'air',
  'metal',
  'light',
  'astra',
] as const;
export type TypeId = (typeof TYPE_IDS)[number];

/** The eight regions (C1): five standard, then the three advanced regions in play order. */
export const STANDARD_REGION_IDS = ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy'] as const;
export const ADVANCED_REGION_IDS = ['sky-shelf', 'iron-capital', 'first-wilds'] as const;
export const REGION_IDS = [...STANDARD_REGION_IDS, ...ADVANCED_REGION_IDS] as const;
export type StandardRegionId = (typeof STANDARD_REGION_IDS)[number];
export type AdvancedRegionId = (typeof ADVANCED_REGION_IDS)[number];
export type RegionId = (typeof REGION_IDS)[number];

export type FamilyId = Brand<'FamilyId'>;
export type FormId = Brand<'FormId'>;
export type MoveId = Brand<'MoveId'>;
export type ComboId = Brand<'ComboId'>;
export type TalentId = Brand<'TalentId'>;
export type ItemId = Brand<'ItemId'>;
export type TrainerId = Brand<'TrainerId'>;
export type ClassId = Brand<'ClassId'>;
export type CallId = Brand<'CallId'>;
export type ArchetypeId = Brand<'ArchetypeId'>;
export type HallId = Brand<'HallId'>;
export type AreaId = Brand<'AreaId'>;
/** A persistent Kindrel's unique id; minted by the save layer, never written by hand. */
export type KindrelUid = Brand<'KindrelUid'>;

/** Hand-written content ids: lower-case kebab case, starting with a letter. */
export const CONTENT_ID_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function idMaker<B extends string>(kind: string) {
  return (raw: string): Brand<B> => {
    if (!CONTENT_ID_PATTERN.test(raw))
      throw new Error(`invalid ${kind} id "${raw}": use lower-case kebab case`);
    return raw as Brand<B>;
  };
}

export const familyId = idMaker<'FamilyId'>('family');
export const formId = idMaker<'FormId'>('form');
export const moveId = idMaker<'MoveId'>('move');
export const comboId = idMaker<'ComboId'>('combo');
export const talentId = idMaker<'TalentId'>('talent');
export const itemId = idMaker<'ItemId'>('item');
export const trainerId = idMaker<'TrainerId'>('trainer');
export const classId = idMaker<'ClassId'>('class');
export const callId = idMaker<'CallId'>('call');
export const archetypeId = idMaker<'ArchetypeId'>('archetype');
export const hallId = idMaker<'HallId'>('hall');
export const areaId = idMaker<'AreaId'>('area');

export function isTypeId(s: string): s is TypeId {
  return (TYPE_IDS as readonly string[]).includes(s);
}

export function isRegionId(s: string): s is RegionId {
  return (REGION_IDS as readonly string[]).includes(s);
}

// Added in I1 part 2 (additive only).
export type HabitatId = Brand<'HabitatId'>;
export type VariantId = Brand<'VariantId'>;
export type CrestId = Brand<'CrestId'>;
export type SceneId = Brand<'SceneId'>;
export type QuestId = Brand<'QuestId'>;
/** Script and story flags (the `flags` save slice). */
export type FlagId = Brand<'FlagId'>;
/** Rivals and factions are open sets until the story bible is approved (owner question M3). */
export type RivalId = Brand<'RivalId'>;
export type FactionId = Brand<'FactionId'>;
export type ClueId = Brand<'ClueId'>;
export type SpeakerId = Brand<'SpeakerId'>;
/** A named set of battle rules (`BattleRules`), chosen by a `BattleRequest`. */
export type RulesPresetId = Brand<'RulesPresetId'>;

export const habitatId = idMaker<'HabitatId'>('habitat');
export const variantId = idMaker<'VariantId'>('variant');
export const crestId = idMaker<'CrestId'>('crest');
export const sceneId = idMaker<'SceneId'>('scene');
export const questId = idMaker<'QuestId'>('quest');
export const flagId = idMaker<'FlagId'>('flag');
export const rivalId = idMaker<'RivalId'>('rival');
export const factionId = idMaker<'FactionId'>('faction');
export const clueId = idMaker<'ClueId'>('clue');
export const speakerId = idMaker<'SpeakerId'>('speaker');
export const rulesPresetId = idMaker<'RulesPresetId'>('rules preset');
