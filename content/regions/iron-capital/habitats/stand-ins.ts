/**
 * STAND-INS: the Iron Capital's real families do not exist yet (batch 3's catalog is
 * creature-design's). Every form below is a placeholder slot for one future form, carrying only
 * the types a real catalog entry would have, so the region's diversity rules (14 wild types, 8
 * early types, at most 20% per type) can be checked now. Ids start with `standin-iron-`; a real
 * form replaces a stand-in one for one, with the same types, in `habitats.ts`.
 *
 * The type mix per habitat is listed in `shots/NOTES.md`.
 */
import type { FormId, TypeId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';

export const IRON_STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R7.md (stand-in forms; the real families come with the catalog track)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

/** Short name → types. The form id is `standin-iron-<name>`. */
export const STAND_IN_TYPES = {
  tallymouse: ['normal'],
  haulmule: ['normal', 'fighting'],
  kilnpup: ['fire'],
  emberrivet: ['fire', 'metal'],
  ashmoth: ['fire', 'bug'],
  slagmole: ['fire', 'terra'],
  canalnewt: ['water'],
  dockeel: ['water', 'electric'],
  tidepipe: ['water', 'poison'],
  tarnotter: ['water', 'ice'],
  mudgill: ['water', 'terra'],
  loamsprig: ['grass'],
  cornwren: ['grass', 'air'],
  fernbat: ['grass', 'dark'],
  mossgrub: ['grass', 'bug'],
  voltmite: ['electric', 'bug'],
  cablefinch: ['electric', 'air'],
  dynamole: ['electric', 'metal'],
  rimehare: ['ice'],
  snowjack: ['ice', 'fighting'],
  gasbloom: ['poison', 'grass'],
  slimecoil: ['poison'],
  fumebat: ['poison', 'dark'],
  rivetbeetle: ['bug', 'metal'],
  threshgnat: ['bug'],
  hoistcub: ['fighting'],
  knucklehen: ['fighting', 'normal'],
  clockowl: ['psychic', 'air'],
  ledgerseer: ['psychic'],
  sootcat: ['dark'],
  gallowrat: ['dark', 'normal'],
  chimneywisp: ['ghost'],
  gearmask: ['ghost', 'metal'],
  slagwyrm: ['dragon', 'fire'],
  boilerdrake: ['dragon', 'metal'],
  pitmole: ['terra'],
  dustweevil: ['terra', 'bug'],
  shaleback: ['rock'],
  flintram: ['rock', 'fighting'],
  geodeling: ['rock', 'psychic'],
  soothawk: ['air'],
  smokekite: ['air', 'fire'],
  ironrat: ['metal'],
  boltsnail: ['metal', 'bug'],
  anvilbear: ['metal', 'fighting'],
  lampfly: ['light', 'bug'],
  beaconmoth: ['light'],
  shardling: ['astra', 'rock'],
} as const satisfies Record<string, readonly TypeId[]>;

export type StandInName = keyof typeof STAND_IN_TYPES;

export const standInId = (name: StandInName): FormId => `standin-iron-${name}` as FormId;

/** Form facts for the validators: every stand-in's types, by form id. */
export const IRON_STAND_IN_FORMS: ReadonlyMap<FormId, { types: readonly TypeId[] }> = new Map(
  (Object.keys(STAND_IN_TYPES) as StandInName[]).map((n) => [standInId(n), { types: STAND_IN_TYPES[n] }]),
);
