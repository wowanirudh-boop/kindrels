import { describe, expect, it } from 'vitest';
import { fixtureStory } from '../../../tests/fixtures/story/fixtureStory';
import { flagId, sceneId, speakerId } from '../../contracts/ids';
import type { StoryScene } from '../../contracts/story';
import { cmd } from './commands';
import { flagRegion, lintStory, type StoryIssue } from './lint';
import type { StoryData } from './types';

const guide = speakerId('guide');
const rules = (issues: StoryIssue[]) => issues.map((i) => i.rule);

function withScenes(data: StoryData, edit: (scenes: StoryScene[]) => StoryScene[]): StoryData {
  return { ...data, scenes: edit([...data.scenes]) };
}
function replaceScene(data: StoryData, id: string, patch: Partial<StoryScene>): StoryData {
  return withScenes(data, (s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));
}

describe('story lint', () => {
  const base = fixtureStory(5);

  it('passes the fixtures', () => {
    for (const n of [1, 3, 5, 7]) expect(lintStory(fixtureStory(n))).toEqual([]);
  });

  it("reports a 'roaming' scene that is not a rival beat", () => {
    const d = replaceScene(base, 'tidewater-hall-1', { regionId: 'roaming' });
    expect(rules(lintStory(d))).toContain('roaming-scene');
  });

  it('finds namespaces by the longest region prefix', () => {
    const ids = ['sky-shelf', 'tidewater'] as never[];
    expect(flagRegion('sky-shelf-arrived', ids)).toBe('sky-shelf');
    expect(flagRegion('tidewater-clue', ids)).toBe('tidewater');
    expect(flagRegion('tidewaterish', ids)).toBeNull();
    expect(flagRegion('hub-epilogue-done', ids)).toBeNull();
  });

  it('reports a flag that is read but never set', () => {
    const d = replaceScene(base, 'tidewater-hall-1', { when: 'tidewater-arrived && tidewater-never' });
    expect(lintStory(d)).toEqual([
      expect.objectContaining({ rule: 'flag-unset', where: 'scene tidewater-hall-1' }),
    ]);
    const o = { ...base, objectives: [{ ...base.objectives[0], when: 'ghost-flag' } as never] };
    expect(rules(lintStory(o))).toEqual(['flag-unset']);
  });

  it('reports a standard region reading or setting another standard region', () => {
    const reads = replaceScene(base, 'terrace-hall-1', { when: 'terrace-arrived && tidewater-clue' });
    expect(lintStory(reads)).toEqual([
      expect.objectContaining({ rule: 'cross-region', where: 'scene terrace-hall-1' }),
    ]);
    const nested = replaceScene(base, 'fjord-arrival', {
      script: [
        cmd.if('canopy-arrived', [cmd.say(guide, 'x')]),
        cmd.rivalSlot('arrival'),
        cmd.setFlag(flagId('fjord-arrived')),
      ],
    });
    expect(rules(lintStory(nested))).toEqual(['cross-region']);
    const sets = replaceScene(base, 'fjord-hall-1', {
      script: [
        cmd.battle('hall', [cmd.setFlag(flagId('fjord-hall-1')), cmd.setFlag(flagId('starwell-hall-1'))]),
      ],
      sets: [flagId('fjord-hall-1'), flagId('starwell-hall-1')],
    });
    expect(rules(lintStory(sets))).toEqual(['cross-region']);
    const gate = {
      ...base,
      regions: base.regions.map((g) =>
        g.regionId === 'canopy' ? { ...g, coreDone: 'fjord-story-done' } : g,
      ),
    };
    expect(rules(lintStory(gate))).toEqual(['cross-region']);
  });

  it('lets the hub and the advanced regions read standard flags', () => {
    const d = replaceScene(base, 'sky-shelf-finale', { when: 'sky-shelf-arrived && tidewater-clue' });
    expect(lintStory(d)).toEqual([]);
  });

  it('keeps rival beats free of region flags', () => {
    const d = replaceScene(base, 'rival-alder-beat-2-scene', { when: 'rival-alder-met && canopy-arrived' });
    expect(rules(lintStory(d))).toEqual(['cross-region']);
  });

  it('checks declared sets against the script', () => {
    const d = replaceScene(base, 'tidewater-hall-2', {
      sets: [flagId('tidewater-hall-2'), flagId('tidewater-extra')],
    });
    expect(rules(lintStory(d))).toEqual(['sets-mismatch']);
    const e = replaceScene(base, 'tidewater-hall-2', { sets: [] });
    expect(rules(lintStory(e))).toEqual(['sets-mismatch']);
  });

  it('checks rival slots: each standard region opens each slot once', () => {
    const missing = replaceScene(base, 'starwell-finale', {
      script: [
        cmd.battle('championship', [cmd.setFlag(flagId('starwell-champion'))]),
        cmd.setFlag(flagId('starwell-story-done')),
      ],
    });
    expect(lintStory(missing)).toEqual([
      expect.objectContaining({
        rule: 'rival-slots',
        where: 'starwell',
        message: expect.stringContaining('0 times'),
      }),
    ]);
    const hub = replaceScene(base, 'hub-chapter-1', {
      script: [cmd.rivalSlot('mid'), cmd.setFlag(flagId('hub-chapter-1-done'))],
    });
    expect(rules(lintStory(hub))).toEqual(['rival-slots']);
  });

  it('checks the beat table, references, gates, namespaces and expressions', () => {
    const noBeat = {
      ...base,
      rivalBeats: base.rivalBeats.filter((b) => !(b.rivalId === 'birch' && b.beat === 2)),
    };
    expect(rules(lintStory(noBeat))).toEqual(['rival-beats', 'roaming-scene']);
    const badRef = { ...base, epilogueSceneId: sceneId('nowhere') };
    expect(rules(lintStory(badRef))).toEqual(['unknown-ref']);
    const noGate = { ...base, regions: base.regions.filter((g) => g.regionId !== 'fjord') };
    expect(rules(lintStory(noGate))).toEqual(['region-gate']);
    const badExpr = replaceScene(base, 'tidewater-hall-1', { when: 'tidewater-arrived &&' });
    expect(rules(lintStory(badExpr))).toEqual(['bad-expr']);
    const misplaced = withScenes(base, (s) => [
      ...s,
      { id: sceneId('stray-scene'), regionId: 'canopy', when: 'true', script: [], sets: [] },
    ]);
    expect(rules(lintStory(misplaced))).toEqual(['scene-namespace']);
    const dupe = withScenes(base, (s) => [...s, s[0] as StoryScene]);
    expect(rules(lintStory(dupe))).toEqual(['duplicate']);
    const badConstraint = {
      ...base,
      constraints: [{ rivalId: 'alder' as never, beat: 3 as const, before: 7 as const }],
    };
    expect(rules(lintStory(badConstraint))).toEqual(['constraint']);
  });
});
