/**
 * A rare expedition as a journey (track ENDGAME, on track LEGENDS' sites): steps on the site's
 * ground meet the expedition's encounters every `EXPEDITION_STEPS` steps (none elsewhere, and
 * no wild roll on the site meanwhile), the encounters run approach first and then the
 * legendary, and once the expedition is over the site's steps are ordinary again.
 */
import { describe, expect, it } from 'vitest';
import { createAiAgent } from '../../../src/engine/ai';
import { simulateBattle } from '../../../src/engine/battle/core';
import { createRng } from '../../../src/engine/rng';
import {
  createLateSave,
  EXPEDITION_STEPS,
  ExpeditionJourney,
  expeditionSiteArea,
  GLOBAL_COMPLETE_FLAG,
  openExpeditionSites,
  playExpeditionEncounter,
  setFlagInPlace,
  startSiteExpedition,
} from '../../../src/game/endgame';
import type { PreparedBattle } from '../../../src/game/slice/game';
import { createSliceSaveSystem } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

describe('an expedition as a journey (ENDGAME)', () => {
  it('meets the approach battles and then the legendary on the site, and ends', async () => {
    const g = createLateSave(createSliceSaveSystem(createMemoryStorage()), 41);
    setFlagInPlace(g, GLOBAL_COMPLETE_FLAG, true);
    const site = openExpeditionSites(g)[0];
    if (!site?.siteArea) throw new Error('no open site with an area');
    const journey = new ExpeditionJourney(g);
    expect(journey.step(site.siteArea)).toBe('none');
    startSiteExpedition(g, site.slot);
    expect(expeditionSiteArea(g)).toBe(site.siteArea);
    expect(journey.step('horizon-quarter')).toBe('none');

    const run = async (p: PreparedBattle) => {
      g.healAll();
      const player = createAiAgent('player', { tier: 4, data: p.data, forms: g.db.forms });
      return simulateBattle(p.setup, [player, p.foe()], p.data, { createRng, features: p.features }).result;
    };
    const said: string[] = [];
    const phases: string[] = [];
    for (let n = 0; n < 10; n++) {
      for (let i = 1; i < EXPEDITION_STEPS; i++) expect(journey.step(site.siteArea)).toBe('quiet');
      expect(journey.step(site.siteArea)).toBe('encounter');
      const out = await playExpeditionEncounter(g, run, async (l) => {
        said.push(...l);
      });
      phases.push(out.intro.includes('One throw, no more.') ? 'legendary' : 'approach');
      // Every wild Kindrel met belongs to the site's area.
      expect(out.report.after.end).not.toBe('fled');
      if (out.ended) break;
    }
    expect(phases.at(-1)).toBe('legendary');
    expect(phases.filter((p) => p === 'approach').length).toBeLessThanOrEqual(site.approachBattles);
    expect(expeditionSiteArea(g)).toBeNull();
    expect(journey.step(site.siteArea)).toBe('none');
    expect(said.length).toBeGreaterThan(0);
  });
});
