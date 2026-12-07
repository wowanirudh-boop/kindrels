import { describe, expect, it } from 'vitest';
import { BODY_PLAN_IDS } from '../../src/contracts/art';
import { lintFormArt, silhouetteIoU } from '../../src/engine/art-render';
import { planById, plans } from './collect';

const errors = (a: Parameters<typeof lintFormArt>[0]) =>
  lintFormArt(a)
    .filter((i) => i.level === 'error')
    .map((i) => `${a.formId} ${i.rule}: ${i.msg}`);

describe('body plans', () => {
  it('has all 14 plans, each with a yardstick that passes lint', () => {
    const ps = plans();
    expect(ps.map((p) => p.id).sort()).toEqual([...BODY_PLAN_IDS].sort());
    for (const p of ps) {
      expect(p.yardstick.plan).toBe(p.id);
      expect(errors(p.yardstick)).toEqual([]);
    }
  });

  it('keeps bones within the cap and names the yardstick bones', () => {
    for (const p of plans()) {
      expect(Object.keys(p.bones).length).toBeLessThanOrEqual(10);
      for (const piece of p.yardstick.pieces) expect(Object.keys(p.bones)).toContain(piece.bone);
    }
  });

  it('IoU self-test: 1.0 for identical forms, below 0.5 for a quadruped against a serpent', () => {
    const quad = planById('quadruped')?.yardstick;
    const serp = planById('serpent')?.yardstick;
    if (!quad || !serp) throw new Error('missing yardstick');
    expect(silhouetteIoU(quad, quad)).toBe(1);
    expect(silhouetteIoU(quad, serp)).toBeLessThan(0.5);
  });
});
