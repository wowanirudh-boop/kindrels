import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runCampaign, stubCampaignModel } from './campaign';
import {
  BudgetExceeded,
  battleStreams,
  createStepBudget,
  runOnce,
  runProperty,
  type SimEngine,
} from './harness';
import { buildReport, REPORT_FORMAT, reportJson, reportMarkdown, writeReport } from './report';
import { STUB_INVARIANTS, type StubBattle, stubBattleEngine } from './stubEngine';

const fair = stubBattleEngine({ levels: [20, 20], skills: [70, 70] });

describe('deterministic runner', () => {
  it('gives the same log hash for the same seed, 1,000 times', () => {
    const first = runOnce(fair, 4242);
    expect(first.outcome).toBe('done');
    for (let i = 0; i < 1000; i++) expect(runOnce(fair, 4242).hash).toBe(first.hash);
  });

  it('gives different runs for different seeds', () => {
    const hashes = new Set(Array.from({ length: 50 }, (_, s) => runOnce(fair, s).hash));
    expect(hashes.size).toBeGreaterThan(45);
  });

  it('keeps the rule rolls apart from AI choices', () => {
    // Two engines whose AIs draw differently must still see the same rules stream.
    const rolls = (skill: number) => {
      const e = stubBattleEngine({ levels: [20, 20], skills: [skill, skill] });
      const b = e.start(battleStreams(7));
      for (let i = 0; i < 5; i++) b.streams.ai[0].int(0, 9 + skill);
      return Array.from({ length: 20 }, () => b.streams.rules.int(0, 999));
    };
    expect(rolls(10)).toEqual(rolls(90));
  });
});

describe('property runner', () => {
  it('passes a sound engine with its invariants', () => {
    const r = runProperty(fair, { runs: 500, baseSeed: 1, invariants: STUB_INVARIANTS });
    expect(r.failures).toEqual([]);
    expect(r.passed).toBe(500);
    expect(r.steps.max).toBeLessThanOrEqual(200);
    expect(runProperty(fair, { runs: 500, baseSeed: 1 }).hash).toBe(r.hash);
  });

  it('catches a planted infinite loop across steps (a battle that never ends)', () => {
    const broken = stubBattleEngine({ levels: [20, 20], skills: [70, 70], bug: 'no-damage' });
    const r = runProperty(broken, {
      runs: 10,
      baseSeed: 1,
      limits: { maxSteps: 200, maxTicksPerStep: 1000 },
    });
    expect(r.passed).toBe(0);
    expect(r.failures).toHaveLength(10);
    expect(r.failures[0]).toMatchObject({ outcome: 'step-budget', step: 200 });
  });

  it('catches a planted infinite loop inside one step', () => {
    const spinning = stubBattleEngine({ levels: [20, 20], skills: [70, 70], bug: 'spin' });
    const r = runProperty(spinning, { runs: 3, baseSeed: 1, maxFailures: 2 });
    expect(r.runs).toBe(2);
    expect(r.failures.map((f) => f.outcome)).toEqual(['tick-budget', 'tick-budget']);
  });

  it('reports exceptions and invariant violations with their seed', () => {
    const throwing: SimEngine<{ n: number }> = {
      name: 'throws',
      start: () => ({ n: 0 }),
      step(s) {
        s.n++;
        if (s.n === 3) throw new Error('bad state');
      },
      done: (s) => s.n > 5,
      digest: (s) => String(s.n),
    };
    const r = runProperty(throwing, { runs: 1, baseSeed: 9 });
    expect(r.failures[0]).toMatchObject({ outcome: 'error', message: 'bad state', step: 2 });

    const negative = runProperty(fair, {
      runs: 1,
      baseSeed: 9,
      invariants: [{ name: 'never', check: (b: StubBattle) => (b.turn >= 2 ? 'turn 2 reached' : null) }],
    });
    expect(negative.failures[0]).toMatchObject({
      outcome: 'invariant',
      step: 2,
      message: 'never: turn 2 reached',
    });
  });

  it('budgets ticks', () => {
    const b = createStepBudget(3);
    b.tick();
    b.tick(2);
    expect(b.used).toBe(3);
    expect(() => b.tick()).toThrow(BudgetExceeded);
  });
});

describe('campaign runner and report', () => {
  const opts = { model: stubCampaignModel(), baseSeed: 2026, runsPerScenario: 6, visits: [0, 3] };

  it('is deterministic and covers every scenario', () => {
    const a = buildReport(runCampaign(opts));
    const b = buildReport(runCampaign(opts));
    expect(a.hash).toBe(b.hash);
    expect(reportJson(a)).toBe(reportJson(b));
    expect(a.rows).toHaveLength(8 * 2 * 4 * 4);
    expect(a.faults).toEqual([]);
    for (const r of a.rows) {
      expect(r.runs).toBe(6);
      expect(r.winPermille).toBeGreaterThanOrEqual(0);
      expect(r.winPermille).toBeLessThanOrEqual(1000);
    }
  });

  it('keeps a scenario stable when others are added', () => {
    const one = runCampaign({ ...opts, regions: ['terrace'], personas: ['grinder'], difficulties: ['hard'] });
    const all = runCampaign(opts);
    const match = all.rows.find(
      (r) =>
        r.regionId === 'terrace' && r.visitIndex === 0 && r.persona === 'grinder' && r.difficulty === 'hard',
    );
    expect(match).toEqual(one.rows.find((r) => r.visitIndex === 0));
  });

  it('reports faults from a broken model', () => {
    const r = buildReport(
      runCampaign({ ...opts, model: stubCampaignModel('no-damage'), regions: ['tidewater'], visits: [0] }),
    );
    expect(r.faults.length).toBe(16 * 6);
    expect(r.rows.every((row) => row.faults === 6 && row.winPermille === 0)).toBe(true);
    expect(reportMarkdown(r)).toContain('## Faults (96)');
  });

  it('writes JSON and Markdown files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'kindrels-report-'));
    try {
      const report = buildReport(runCampaign({ ...opts, regions: ['tidewater'], visits: [0] }));
      const [json, md] = writeReport(dir, 'stub', report);
      const parsed = JSON.parse(readFileSync(json, 'utf8'));
      expect(parsed.format).toBe(REPORT_FORMAT);
      expect(parsed.hash).toBe(report.hash);
      const text = readFileSync(md, 'utf8');
      expect(text).toContain('| Region | Visit | Persona |');
      expect(text.split('\n').filter((l) => l.startsWith('| tidewater'))).toHaveLength(16);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
