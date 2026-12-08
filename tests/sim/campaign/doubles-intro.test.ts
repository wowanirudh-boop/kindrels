/**
 * The first double battle is explained once (track PERFBAL, integrator follow-up; speedrun-g:
 * Upriver Mill Hall opened with double battles and no word on how they work).
 */
import { describe, expect, it } from 'vitest';
import { regionPacks } from '../../../src/game/campaign/regions';
import {
  campaignTrainerTriggers,
  DOUBLES_EXPLAINED_FLAG,
  DOUBLES_INTRO,
} from '../../../src/game/campaign/trainers';

const text = (x: unknown) => JSON.stringify(x);

describe('the doubles intro', () => {
  const trainers = new Map(
    [...regionPacks().values()].flatMap((p) => p.trainers.map((t) => [String(t.id), t])),
  );
  const triggers = campaignTrainerTriggers();
  const formatOf = (triggerId: string) => trainers.get(triggerId.replace('campaign-trainer-', ''))?.format;

  it('every doubles trainer explains doubles once, before its battle; no singles trainer does', () => {
    let doubles = 0;
    for (const t of triggers) {
      const f = formatOf(t.id);
      if (!f) continue;
      const s = text(t.script);
      if (f === 'doubles') {
        doubles++;
        expect(s, t.id).toContain(DOUBLES_INTRO[0]);
        expect(s, t.id).toContain(`"flag":"${DOUBLES_EXPLAINED_FLAG}"`);
        // Asked behind the flag, so it plays once in a whole game.
        expect(s, t.id).toContain(`"when":"${DOUBLES_EXPLAINED_FLAG}"`);
        // Before the battle (or the hall master's sequence).
        expect(s.indexOf(DOUBLES_INTRO[0] as string), t.id).toBeLessThan(
          Math.max(s.indexOf('"cmd":"battle"'), s.indexOf('"cmd":"campaign.hall"'), s.indexOf('hall')),
        );
      } else expect(s, t.id).not.toContain(DOUBLES_INTRO[0]);
    }
    expect(doubles).toBeGreaterThan(5);
  });

  it('Upriver Mill Hall (Tidewater hall 2) is one of them', () => {
    const wick = triggers.find((t) => /upriver|hall2/.test(t.id) && formatOf(t.id) === 'doubles');
    expect(wick).toBeDefined();
    expect(text(wick?.script)).toContain(DOUBLES_INTRO[0]);
  });
});
