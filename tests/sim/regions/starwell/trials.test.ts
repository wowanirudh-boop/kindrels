/**
 * The Starwell hall trials (track LEADERS-starwell): every hall interior has a trial keeper the
 * region loader can reach, every trial has exactly one right answer that sets the hall's trial
 * flag and gives a real item once, and every box fits the dialogue box.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { STARWELL_HALL_DEFS } from '../../../../content/regions/starwell/trainers';
import { AREA as CANYONMOUTH } from '../../../../content/regions/starwell/world/canyonmouth-hall.area';
import { AREA as EMBER } from '../../../../content/regions/starwell/world/ember-hall.area';
import { AREA as FOGWHARF } from '../../../../content/regions/starwell/world/fogwharf-hall.area';
import { AREA as GRASSREACH } from '../../../../content/regions/starwell/world/grassreach-hall.area';
import {
  STARWELL_TRIALS,
  TRIAL_KEEPER,
  trialFlag,
} from '../../../../content/regions/starwell/world/hall-trials';
import { AREA as NIGHTWATCH } from '../../../../content/regions/starwell/world/nightwatch-hall.area';
import * as SCRIPTS from '../../../../content/regions/starwell/world/scripts';
import { AREA as DOME } from '../../../../content/regions/starwell/world/starwell-hall.area';
import type { ItemId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';

const AREAS = [CANYONMOUTH, GRASSREACH, NIGHTWATCH, FOGWHARF, EMBER, DOME];
/** The dialogue box: at most two lines (the region entry checks use the same limits). */
const LINES_MAX = 2;
const CHARS_MAX = 64;
/** A choice button. */
const OPTION_MAX = 28;

function cmds(script: readonly EventCmd[]): EventCmd[] {
  const out: EventCmd[] = [];
  for (const c of script) {
    out.push(c);
    for (const k of ['then', 'else', 'win', 'lose'] as const) {
      const v = (c as Record<string, unknown>)[k];
      if (Array.isArray(v)) out.push(...cmds(v as EventCmd[]));
    }
    const b = (c as { branches?: EventCmd[][] }).branches;
    if (b) for (const br of b) out.push(...cmds(br));
  }
  return out;
}

describe('Starwell hall trials', () => {
  const triggers = (SCRIPTS as Record<string, unknown>).STARWELL_HALL_TRIALS as
    | readonly { areaId: string; target: string; script: readonly EventCmd[] }[]
    | undefined;

  it('reach the game through world/scripts.ts', () => {
    expect(triggers).toBeDefined();
    expect(triggers).toHaveLength(STARWELL_HALL_DEFS.length);
  });

  it('one trial per hall, each with a keeper standing in its hall', () => {
    expect(new Set(STARWELL_TRIALS.map((t) => t.hall)).size).toBe(STARWELL_HALL_DEFS.length);
    for (const h of STARWELL_HALL_DEFS) {
      const area = AREAS.find((a) => a.id === h.areaId);
      expect(area, h.areaId).toBeDefined();
      const keeper = area?.objects?.find((o) => o.kind === 'npc' && o.id === TRIAL_KEEPER);
      expect(keeper, `${h.areaId} keeper`).toBeDefined();
      const trigger = triggers?.find((t) => t.areaId === h.areaId && t.target === TRIAL_KEEPER);
      expect(trigger, `${h.areaId} trigger`).toBeDefined();
      // The keeper stands on open floor, clear of the master, the juniors and the door.
      if (keeper && 'x' in keeper) {
        const row = area?.ground[keeper.y] ?? '';
        expect(row[keeper.x], `${h.areaId} keeper tile`).not.toMatch(/[|2D]/);
      }
    }
  });

  it('exactly one right answer, which sets the flag and gives a real item once', () => {
    for (const t of STARWELL_TRIALS) {
      const trigger = triggers?.find((x) => x.areaId === `${t.hall}-hall`);
      const all = cmds(trigger?.script ?? []);
      const choose = all.find((c) => c.cmd === 'choose') as { branches: EventCmd[][] } | undefined;
      expect(choose, t.hall).toBeDefined();
      const gives = choose?.branches.map((b) => cmds(b).filter((c) => c.cmd === 'give').length) ?? [];
      expect(
        gives.filter((n) => n > 0),
        t.hall,
      ).toHaveLength(1);
      expect(gives[t.right], t.hall).toBe(1);
      const sets = choose?.branches[t.right]?.some(
        (c) => c.cmd === 'setFlag' && (c as { flag?: string }).flag === trialFlag(t.hall),
      );
      expect(sets, t.hall).toBe(true);
      // A passed trial only repeats the advice: no second gift.
      const iff = trigger?.script[0] as { cmd: string; when: string; then: EventCmd[] };
      expect(iff.cmd).toBe('if');
      expect(iff.when).toBe(trialFlag(t.hall));
      expect(cmds(iff.then).some((c) => c.cmd === 'give')).toBe(false);
      expect(CONTENT.items.has(t.reward.item as ItemId), t.reward.item).toBe(true);
    }
  });

  it('every box fits the dialogue box', () => {
    for (const t of STARWELL_TRIALS) {
      for (const b of [...t.lesson, t.why, t.wrong, t.after, [t.question]]) {
        expect(b.length, t.hall).toBeLessThanOrEqual(LINES_MAX);
        for (const l of b) expect([...l].length, `${t.hall}: ${l}`).toBeLessThanOrEqual(CHARS_MAX);
      }
      for (const a of t.answers) expect([...a].length, `${t.hall}: ${a}`).toBeLessThanOrEqual(OPTION_MAX);
    }
  });
});
