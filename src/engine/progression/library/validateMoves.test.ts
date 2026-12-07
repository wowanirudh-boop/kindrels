import { describe, expect, it } from 'vitest';
import { variantId } from '../../../contracts/ids';
import type { MoveDef } from '../../../contracts/move';
import { fxCatalog, fxMove } from '../learnsets/catalog.fixture';
import { effectSpecProblems } from './effectKinds';
import { moveCatalogIssues, moveIssues } from './validateMoves';

const base = fxMove('fire', 2, 'attack');
const codes = (m: Partial<MoveDef>) => moveIssues({ ...base, ...m }).map((i) => i.code);

describe('move validation', () => {
  it('accepts a valid move and the synthetic catalog', () => {
    expect(moveIssues(base)).toEqual([]);
    expect(moveCatalogIssues(fxCatalog().values())).toEqual([]);
  });

  it('rejects schema errors', () => {
    expect(codes({ type: 'sound' as never })).toContain('move-schema');
    expect(codes({ target: 'everyone' as never })).toContain('move-schema');
    expect(codes({ learnTier: 7 as never })).toContain('move-schema');
    expect(codes({ accuracy: 101 })).toContain('move-schema');
    expect(codes({ tags: ['contact', 'contact'] })).toContain('move-schema');
    expect(codes({ requires: ['antlers' as never] })).toContain('move-schema');
  });

  it('enforces power by learn tier and tag–effect agreement', () => {
    expect(codes({ power: 120 })).toContain('move-rule');
    expect(codes({ staminaTier: 'powerful' })).toContain('move-rule');
    expect(codes({ tags: ['heal'] })).toContain('move-rule');
    expect(codes({ priority: 1 })).toContain('move-rule');
    expect(
      codes({
        category: 'status',
        power: 0,
        accuracy: null,
        target: 'self',
        masteryTrack: 'effect',
        variants: [],
      }),
    ).toEqual([]);
  });

  it('bounds variants', () => {
    expect(codes({ variants: [{ id: variantId('x'), name: 'X', staminaCostMul: 0.5 }] })).toContain(
      'move-variant',
    );
    expect(codes({ variants: [{ id: variantId('x'), name: 'X' }] })).toContain('move-variant');
    expect(
      codes({ variants: [{ id: variantId('x'), name: 'X', accuracyAdd: 5 }], accuracy: null }),
    ).toContain('move-variant');
  });

  it('rejects unknown effect kinds and bad parameters', () => {
    expect(effectSpecProblems({ kind: 'teleport' })).toEqual(['unknown effect kind "teleport"']);
    expect(effectSpecProblems({ kind: 'inflict', status: 'burn', chance: 10 })).toEqual([]);
    expect(effectSpecProblems({ kind: 'inflict', status: 'frozen' })).toHaveLength(1);
    expect(effectSpecProblems({ kind: 'stages', stat: 'atk', by: 0 })).toHaveLength(1);
    // A talent-only kind is not allowed on a move.
    expect(effectSpecProblems({ kind: 'airborne' })).toEqual([
      'effect kind "airborne" is not allowed on a move',
    ]);
    expect(codes({ effects: [{ kind: 'teleport' }] })).toContain('move-effect');
  });

  it('flags missing coverage and duplicate names', () => {
    const cat = [...fxCatalog().values()].filter((m) => !(m.type === 'ice' && m.learnTier === 5));
    expect(moveCatalogIssues(cat).map((i) => i.code)).toContain('catalog-coverage');
    const dup = [...fxCatalog().values(), { ...base, id: 'other' as MoveDef['id'], variants: [] }];
    expect(moveCatalogIssues(dup).map((i) => i.code)).toContain('catalog-duplicate');
  });
});
