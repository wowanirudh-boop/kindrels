import { describe, expect, it } from 'vitest';
import { BODY_PLAN_IDS } from '../../src/contracts/art';
import {
  familyColour,
  hookSilhouetteShare,
  lintFamily,
  lintFormArt,
  lintPaletteSpread,
  lintPlanShare,
  lintSamePlanLookalikes,
  silhouetteIoU,
} from '../../src/engine/art-render';
import { chains, families, PILOT_A, PILOT_B, planById, plans } from './collect';
import { finalOffenders, stageOffenders } from './stage-report';
import { STAGE_LINT, stageFeatures, stageScore } from './stages';

const errors = (a: Parameters<typeof lintFormArt>[0]) =>
  lintFormArt(a)
    .filter((i) => i.level === 'error')
    .map((i) => `${a.formId} ${i.rule}: ${i.msg}`);

describe('body plans', () => {
  it('has all 32 plans, each with a yardstick that passes lint', () => {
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

const PILOTS: [string, readonly string[]][] = [
  ['pilot-A', PILOT_A],
  ['pilot-B', PILOT_B],
];

describe.each(PILOTS)('%s families', (_name, ids) => {
  const fams = families().filter((f) => ids.includes(f.id));

  it('has every family, each with art for every brief stage', () => {
    expect(fams.map((f) => f.id)).toEqual([...ids]);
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

  it('declares a hook on every form, visible in solid black', () => {
    for (const f of fams)
      for (const a of f.arts) {
        expect(a.pieces.some((p) => p.role === 'hook')).toBe(true);
        expect(hookSilhouetteShare(a)).toBeGreaterThan(0.02);
      }
  });
});

describe('batch checks on the content', () => {
  const fams = families();

  it('spreads the family palettes (no brown/tan sameness)', () => {
    const cols = fams.map((f) => familyColour(f.arts)).filter((c) => c !== null);
    expect(lintPaletteSpread(cols)).toEqual([]);
  });

  it('keeps every body plan under its share cap', () => {
    const issues = lintPlanShare(fams.map((f) => ({ family: f.id, plan: f.brief.plan })));
    expect(issues.filter((i) => i.level === 'error')).toEqual([]);
  });

  it('has no same-plan look-alikes among stage-1 forms', () => {
    const first = fams.map((f) => f.arts[0]).filter((a) => a !== undefined);
    expect(lintSamePlanLookalikes(first)).toEqual([]);
  }, 60_000); // Walks the whole catalog; over 5 s on a loaded CI runner.
});

describe('stage distinctness (warning only, track T23c-stages)', () => {
  it('scores a form against itself as flat and a quadruped against a serpent as distinct', () => {
    const quad = planById('quadruped')?.yardstick;
    const serp = planById('serpent')?.yardstick;
    if (!quad || !serp) throw new Error('missing yardstick');
    expect(stageScore(stageFeatures(quad, quad))).toBeGreaterThan(STAGE_LINT.threshold);
    expect(stageScore(stageFeatures(quad, serp))).toBeLessThan(STAGE_LINT.threshold);
  });

  it('lists the families whose stages read as one drawing scaled up', () => {
    const flat = stageOffenders();
    if (flat.length)
      console.warn(
        `stage lint: ${flat.length} families with flat stages (mean score > ${STAGE_LINT.threshold}): ` +
          flat.map((x) => `${x.family} ${x.score.toFixed(2)}`).join(', '),
      );
    expect(Array.isArray(flat)).toBe(true);
  }, 120_000); // Walks the whole catalog.
});

describe('final-form consistency (warning only, track T23c-stages)', () => {
  it('lists the lines whose final breaks from stage 1 (base colour or body plan)', () => {
    const broken = finalOffenders();
    if (broken.length)
      console.warn(
        `final lint: ${broken.length} lines whose final breaks from stage 1: ${broken.join(', ')}`,
      );
    expect(Array.isArray(broken)).toBe(true);
  }, 120_000); // Walks the whole catalog.
});
