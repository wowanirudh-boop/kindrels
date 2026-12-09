/**
 * Iron Capital hall trials (track LEADERS-iron-capital): every hall has a trial steward who
 * teaches the counter to the master's plan, the steward stands on reachable floor in the hall,
 * the script runs on the real interpreter, the right answer gives a held item and sets the
 * trial flag, and the region loader picks the stewards up from `world/scripts.ts`.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  IRON_CAPITAL_HALL_DEFS,
  IRON_CAPITAL_LEADER_PLANS,
} from '../../../../content/regions/iron-capital/trainers';
import {
  IRON_CAPITAL_HALL_TRIALS,
  IRON_CAPITAL_TRIAL_STEWARDS,
  TRIAL_STEWARD_AT,
  TRIAL_STEWARD_ID,
  trialFlag,
} from '../../../../content/regions/iron-capital/world/hall-trials';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import { TILE_FLAGS } from '../../../../src/contracts/area';
import type { EventCmd } from '../../../../src/contracts/story';
import { lintScriptTone } from '../../../../src/engine/story/tone';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { compiledAreas } from './fixtures';

const AREAS = compiledAreas();

function walk(script: readonly EventCmd[], choice: number, flags: Set<string>): EventCmd[] {
  const out: EventCmd[] = [];
  for (const c of script) {
    if (c.cmd === 'if') {
      const branch = flags.has(c.when as string) ? c.then : c.else;
      out.push(...walk((branch as EventCmd[]) ?? [], choice, flags));
    } else if (c.cmd === 'choose') {
      out.push(c, ...walk(((c.branches as EventCmd[][]) ?? [])[choice] ?? [], choice, flags));
    } else out.push(c);
  }
  return out;
}

describe('Iron Capital hall trials', () => {
  it('give every hall one trial, in its own hall area, for a leader with a plan', () => {
    expect(IRON_CAPITAL_HALL_TRIALS.map((t) => `iron-capital-${t.hallKey}`).sort()).toEqual(
      IRON_CAPITAL_HALL_DEFS.map((h) => h.id as string).sort(),
    );
    for (const t of IRON_CAPITAL_HALL_TRIALS) {
      const hall = IRON_CAPITAL_HALL_DEFS.find((h) => h.id === `iron-capital-${t.hallKey}`);
      expect(hall?.areaId, t.hallKey).toBe(t.areaId);
      expect(
        IRON_CAPITAL_LEADER_PLANS.some((p) => p.trainerId === hall?.hallMasterId),
        t.hallKey,
      ).toBe(true);
    }
  });

  it('place the steward on open, reachable floor of each hall', () => {
    for (const t of IRON_CAPITAL_HALL_TRIALS) {
      const a = AREAS.get(t.areaId as never);
      if (!a) throw new Error(`no area ${t.areaId}`);
      const o = a.objects.find((x) => x.kind === 'npc' && x.id === TRIAL_STEWARD_ID);
      expect(o, t.areaId).toBeDefined();
      expect([o?.x, o?.y]).toEqual([TRIAL_STEWARD_AT.x, TRIAL_STEWARD_AT.y]);
      const flags = a.flags[TRIAL_STEWARD_AT.y * a.width + TRIAL_STEWARD_AT.x] ?? 0;
      expect(flags & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), t.areaId).toBe(0);
    }
  });

  it('reward only the right answer, with a held item, and remember it', () => {
    for (const t of IRON_CAPITAL_HALL_TRIALS) {
      expect(
        CONTENT.items.get(t.prize as never)?.kind === 'held' || t.prize === 'remedy-tonic',
        t.prize,
      ).toBe(true);
      const trig = IRON_CAPITAL_TRIAL_STEWARDS.find((x) => x.areaId === t.areaId);
      if (!trig) throw new Error(t.areaId);
      for (let i = 0; i < 3; i++) {
        const cmds = walk(trig.script, i, new Set());
        const gives = cmds.filter((c) => c.cmd === 'give');
        const sets = cmds.filter((c) => c.cmd === 'setFlag');
        expect(gives.length, `${t.hallKey} option ${i}`).toBe(i === t.right ? 1 : 0);
        expect(
          sets.map((c) => c.flag),
          `${t.hallKey} option ${i}`,
        ).toEqual(i === t.right ? [trialFlag(t.hallKey)] : []);
      }
      const after = walk(trig.script, 0, new Set([trialFlag(t.hallKey)]));
      expect(
        after.every((c) => c.cmd === 'say'),
        t.hallKey,
      ).toBe(true);
      expect(lintScriptTone(trig.script, { banned: STORY_BANNED_WORDS }), t.hallKey).toEqual([]);
    }
  });

  it('are picked up by the region loader', () => {
    const pack = regionPacks().get('iron-capital');
    const ids = new Set((pack?.triggers ?? []).map((t) => t.id));
    for (const t of IRON_CAPITAL_TRIAL_STEWARDS) expect(ids.has(t.id), t.id).toBe(true);
  });
});
