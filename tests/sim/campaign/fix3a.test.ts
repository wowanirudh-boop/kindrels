/**
 * Track FIX3a's pure pieces: the desk's locked-region line and first-trip orb gift, and the
 * trainer challenge that says a battle is coming before it starts.
 */
import { describe, expect, it } from 'vitest';
import { bandFor } from '../../../src/contracts/bands';
import { type AreaId, type RegionId, STANDARD_REGION_IDS } from '../../../src/contracts/ids';
import type { WorldState } from '../../../src/contracts/world';
import { initialWorldState } from '../../../src/engine/world/travel/worldState';
import { lockedLine } from '../../../src/game/campaign/desk';
import {
  CHALLENGE_LINE,
  campaignSightTriggers,
  campaignTrainerTriggers,
  placedTrainers,
} from '../../../src/game/campaign/trainers';
import { withCampaignPlacements } from '../../../src/game/campaign/world';
import { currentGoal } from '../../../src/game/story/goal';
import { contentAreaSources } from '../../../src/game/world/areas';
import { AreaCache } from '../../../src/game/world/sim/areaCache';

const fresh = (): WorldState => initialWorldState({ areaId: 'campus' as AreaId, x: 0, y: 0 });

function complete(w: WorldState, ids: readonly RegionId[]): WorldState {
  const regions = { ...w.regions };
  ids.forEach((id, k) => {
    regions[id] = { status: 'complete', completedAtEntry: k, band: { ...bandFor(k) }, visitedAreas: [] };
  });
  return { ...w, regions, activeRegion: null };
}

describe('the travel desk says why regions are locked (FIX3a)', () => {
  it('on a new world: the three advanced regions wait for the five offered', () => {
    expect(lockedLine(fresh())).toBe(
      'The Sky Shelf, the Iron Capital and the First Wilds open only after you finish the 5 regions offered here (5 to go).',
    );
  });

  it('counts the regions still to go', () => {
    expect(lockedLine(complete(fresh(), ['tidewater', 'terrace']))).toMatch(/\(3 to go\)/);
  });

  it('after the five: one at a time, after the open one', () => {
    expect(lockedLine(complete(fresh(), STANDARD_REGION_IDS))).toBe(
      'The Iron Capital and the First Wilds open one at a time, after the Sky Shelf.',
    );
  });

  it('nothing locked: no line', () => {
    expect(
      lockedLine(complete(fresh(), [...STANDARD_REGION_IDS, 'sky-shelf', 'iron-capital', 'first-wilds'])),
    ).toBeNull();
  });
});

describe('a trainer says a battle is coming before it starts (FIX3a)', () => {
  type Cmd = { cmd: string; lines?: string[]; then?: Cmd[]; else?: Cmd[] };
  /** Every command list, depth first. */
  const flat = (cmds: readonly Cmd[]): Cmd[] =>
    cmds.flatMap((c) => [c, ...flat(c.then ?? []), ...flat(c.else ?? [])]);
  const firstSayBeforeBattle = (script: readonly Cmd[]): Cmd | undefined => {
    const all = flat(script);
    const b = all.findIndex((c) => c.cmd === 'battle');
    // The trainer's own last line (a narrator's line, such as PERFBAL's doubles explanation, has no speaker).
    return b < 0
      ? undefined
      : [...all.slice(0, b)]
          .reverse()
          .find((c) => c.cmd === 'say' && (c as { speaker?: string }).speaker !== undefined);
  };

  /**
   * The challenge box (BATTLE-INTRO, integrator ruling): exactly one box, the trainer's own
   * intro, or the generic battle line for a trainer with none; never both, since the battle
   * opens with its own "<Title> <Name> wants to battle.".
   */
  const defs = new Map(placedTrainers().map((p) => [String(p.def.id), p.def]));
  const expected = (id: string): string[] => {
    const def = defs.get(id);
    if (!def) throw new Error(`no trainer ${id}`);
    const own = def.intro.join(' ').trim();
    return [own || CHALLENGE_LINE];
  };

  it('every talk-to challenge says, before the battle, the trainer’s intro (or the battle line without one)', () => {
    let checked = 0;
    for (const t of campaignTrainerTriggers()) {
      const say = firstSayBeforeBattle(t.script as Cmd[]);
      if (!say) continue; // a hall master: its own command
      checked++;
      expect(say.lines, t.id).toEqual(expected(t.id.replace(/^campaign-trainer-/, '')));
    }
    expect(checked).toBeGreaterThan(50);
  });

  it('every sight challenge says, before the battle, the trainer’s intro (or the battle line without one)', () => {
    const cache = new AreaCache(withCampaignPlacements(contentAreaSources()));
    const sight = campaignSightTriggers((id) => cache.get(id));
    expect(sight.length).toBeGreaterThan(0);
    for (const t of sight)
      expect(firstSayBeforeBattle(t.script as Cmd[])?.lines, t.id).toEqual(
        expected(t.id.replace(/^campaign-sight-/, '')),
      );
    expect(placedTrainers().length).toBeGreaterThan(0);
  });
});

describe('the goal line moves on once the practice is over (FIX3a)', () => {
  const data = {
    regionName: (id: string) => id,
    gateTo: () => undefined,
    areaName: () => undefined,
    halls: () => [],
    venue: () => undefined,
    objectives: () => [],
  };
  const state = (flags: Record<string, boolean>) => ({
    flags: flags as never,
    world: fresh(),
    hasPartner: true,
    here: 'hub' as const,
  });

  it('no campus practice since v0.63: a player with a partner and no trip books one', () => {
    expect(currentGoal(state({}), data).key).toBe('first-trip');
  });
});
