import { describe, expect, it } from 'vitest';
import { BODY_PLAN_IDS } from '../../src/contracts/art';
import { lintFamily, lintFormArt, silhouetteIoU } from '../../src/engine/art-render';
import { chains, families, PILOT_A, planById, plans } from './collect';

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

describe('pilot-A families', () => {
  const fams = families().filter((f) => (PILOT_A as readonly string[]).includes(f.id));

  it('has all 12 families, each with art for every brief stage', () => {
    expect(fams.map((f) => f.id)).toEqual([...PILOT_A]);
    for (const f of fams) {
      expect(f.arts.map((a) => a.formId)).toEqual(f.brief.stages.map((s) => s.formId));
      for (const a of f.arts) {
        const st = f.brief.stages.find((s) => s.formId === a.formId);
        expect(a.familyId).toBe(f.brief.familyId);
        expect(a.plan).toBe(f.brief.plan);
        expect(a.size.cls).toBe(st?.cls);
        expect([...a.anatomy].sort()).toEqual([...(st?.anatomy ?? [])].sort());
      }
    }
  });

  it('passes the art lint and the family lint along every evolution chain', () => {
    for (const f of fams) {
      for (const a of f.arts) expect(errors(a)).toEqual([]);
      expect(lintFamily(f.arts, chains(f.brief)).filter((i) => i.level === 'error')).toEqual([]);
    }
  });

  it('gives each primary type of every stage a shape cue', () => {
    for (const f of fams)
      for (const s of f.brief.stages) expect(Object.keys(f.brief.shapeCues)).toContain(s.types[0]);
  });
});
