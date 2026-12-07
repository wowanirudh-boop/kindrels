/**
 * The bible (content/story/bible.md) and its data agree: every hall theme, clue, handoff,
 * cast member and faction in the data appears in the prose, hall counts are 6 per standard
 * region and 5/7/5 in the advanced ones (owner answer M4 a), and the chapter ladder is whole.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CHAPTERS,
  HALLS_PER_ADVANCED_REGION,
  HALLS_PER_STANDARD_REGION,
  REGION_OUTLINES,
} from '../../../content/story/arc';
import { CAST } from '../../../content/story/cast';
import { FACTIONS } from '../../../content/story/factions';
import { ADVANCED_REGION_IDS, REGION_IDS, STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import { loadDenylist, scanText } from '../../../tools/namescan/scan.mjs';

const bible = readFileSync(new URL('../../../content/story/bible.md', import.meta.url), 'utf8');

describe('the story bible', () => {
  it('opens with the owner summary', () => {
    expect(bible.indexOf('## Owner summary')).toBeGreaterThan(0);
    expect(bible.indexOf('## Owner summary')).toBeLessThan(bible.indexOf('## 1.'));
  });

  it('outlines every region once, with 47 halls in all', () => {
    expect(REGION_OUTLINES.map((r) => r.regionId)).toEqual([...REGION_IDS]);
    for (const r of STANDARD_REGION_IDS) {
      const o = REGION_OUTLINES.find((x) => x.regionId === r);
      expect(o?.halls, r).toHaveLength(HALLS_PER_STANDARD_REGION);
      expect(o?.clue, r).toBeDefined();
    }
    for (const r of ADVANCED_REGION_IDS) {
      const o = REGION_OUTLINES.find((x) => x.regionId === r);
      expect(o?.halls, r).toHaveLength(HALLS_PER_ADVANCED_REGION[r] ?? -1);
      expect(o?.handoff, r).toBeDefined();
    }
    expect(REGION_OUTLINES.flatMap((r) => r.halls)).toHaveLength(47);
  });

  it('carries every hall theme, clue and handoff verbatim', () => {
    for (const o of REGION_OUTLINES) {
      for (const h of o.halls) expect(bible, h).toContain(`- ${h}`);
      if (o.clue) expect(bible).toContain(`\`${o.clue}\``);
      if (o.handoff) expect(bible).toContain(`\`${o.handoff}\``);
      expect(bible).toContain(`"${o.title}"`);
    }
  });

  it('names every cast member and faction', () => {
    for (const c of CAST) expect(bible, c.id).toContain(c.name.split(' ').slice(-1)[0] as string);
    for (const f of FACTIONS)
      expect(bible.toLowerCase(), f.id).toContain(f.name.replace(/^the /, '').toLowerCase());
  });

  it('has chapters 0–9 in order, hub chapters keyed to counts 0–5 and the finale to 8', () => {
    expect(CHAPTERS.map((c) => c.chapter)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const c of CHAPTERS.slice(0, 6)) expect(c.atCount).toBe(c.chapter);
    expect(CHAPTERS.find((c) => c.chapter === 9)?.atCount).toBe(REGION_IDS.length);
    for (const c of CHAPTERS) expect(bible, c.title).toContain(c.title);
  });

  it('uses no denylisted name', () => {
    expect(scanText(bible, loadDenylist())).toEqual([]);
  });
});
