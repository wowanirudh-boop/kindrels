/**
 * Interiors (track E1c): the art's table of hall types matches the halls' declared identities,
 * so each hall's accent and motif follow its real type.
 */
import { describe, expect, it } from 'vitest';
import { HALL_AREA_TYPES, HALL_TYPES } from '../../../../content/art/environment';
import { ALL_HALLS } from './actors/trainerIndex';

describe('hall types for the art', () => {
  it('match each hall’s declared identity', () => {
    const want = Object.fromEntries(ALL_HALLS.map((h) => [h.areaId, h.identity ?? 'normal']));
    expect(HALL_AREA_TYPES).toEqual(want);
  });

  it('have an accent for every type a hall declares', () => {
    for (const h of ALL_HALLS) expect(HALL_TYPES[h.identity ?? 'normal'], h.areaId).toBeDefined();
  });
});
