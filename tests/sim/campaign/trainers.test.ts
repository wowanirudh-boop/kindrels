/**
 * The region trainers in the live campaign (track I6): per region, every T24 trainer stands on
 * a real tile (in the area, not in a wall, not on a warp, alone) and its sight line lies
 * inside the area; a sight line challenges the player to a battle with that trainer, only with a
 * partner, once: the defeated state survives a save and load and no rematch follows.
 */
import { describe, expect, test } from 'vitest';
import { REGION_IDS } from '../../../src/contracts/ids';
import type { FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine } from '../../../src/engine/script';
import { flagsAt, inBounds, TILE_FLAGS } from '../../../src/engine/world/format';
import { trainerDefeatedFlag } from '../../../src/engine/world/travel';
import { hallOfTrainer } from '../../../src/game/campaign/regions';
import {
  campaignSightTriggers,
  npcOf,
  placedTrainers,
  SIGHT_RANGE,
  sightLine,
} from '../../../src/game/campaign/trainers';
import { withCampaignPlacements } from '../../../src/game/campaign/world';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { contentAreaSources } from '../../../src/game/world/areas';
import { AreaCache } from '../../../src/game/world/sim/areaCache';
import { createMemoryStorage } from '../../../src/platform/storage';

const cache = new AreaCache(withCampaignPlacements(contentAreaSources()));
const lookup = (id: string) => cache.get(id);
const sight = campaignSightTriggers(lookup);

describe.each([...REGION_IDS])('%s: trainer placements', (region) => {
  const placed = placedTrainers().filter((t) => t.region === region);

  test('every trainer stands on a free tile inside its area', () => {
    expect(placed.length).toBeGreaterThan(0);
    const bad: string[] = [];
    for (const { def, placement } of placed) {
      const area = lookup(placement.areaId);
      const id = npcOf(def.id, placement);
      const o = area?.objects.find((x) => x.kind === 'npc' && x.id === id);
      if (!area || o?.kind !== 'npc') {
        bad.push(`${def.id}: not laid in ${placement.areaId}`);
        continue;
      }
      const f = flagsAt(area, o.x, o.y);
      if (!inBounds(area, o.x, o.y)) bad.push(`${def.id}: outside ${placement.areaId}`);
      else if (f & TILE_FLAGS.SOLID) bad.push(`${def.id}: in a wall at ${o.x},${o.y}`);
      if (area.warps.some((w) => w.x === o.x && w.y === o.y)) bad.push(`${def.id}: on a warp`);
      const twins = area.objects.filter((x) => x.x === o.x && x.y === o.y);
      if (twins.length > 1)
        bad.push(`${def.id}: shares ${o.x},${o.y} with ${twins.map((x) => x.id).join(', ')}`);
    }
    expect(bad).toEqual([]);
  });

  test('every sight line lies inside the area and stops at walls', () => {
    const mine = sight.filter((t) => t.region === region);
    // Every placed trainer but a hall master challenges on sight, unless it faces a wall.
    const challengers = placed.filter((t) => hallOfTrainer(t.def.id)?.hallMasterId !== t.def.id);
    expect(mine.length).toBeGreaterThan(challengers.length * 0.8);
    for (const t of mine) {
      const area = lookup(t.areaId);
      const o = area?.objects.find((x) => x.kind === 'npc' && x.id === t.actor);
      if (!area || o?.kind !== 'npc') throw new Error(`${t.actor} not laid`);
      const line = sightLine(area, { x: o.x, y: o.y, facing: o.facing ?? 'down' });
      expect(t.range).toBe(line.length);
      expect(t.range).toBeGreaterThan(0);
      expect(t.range).toBeLessThanOrEqual(SIGHT_RANGE);
      for (const p of line) {
        expect(inBounds(area, p.x, p.y), `${t.actor} sees ${p.x},${p.y}`).toBe(true);
        expect(flagsAt(area, p.x, p.y) & TILE_FLAGS.SOLID).toBe(0);
      }
    }
  });
});

describe('sight-line challenges', () => {
  const none = async () => {};
  function engine(flags: FlagState, battles: string[]): ScriptEngine {
    const runtime: EventRuntime = {
      say: none,
      choose: async () => 0,
      // As the world's `trainerBattle` does: a win marks the trainer beaten.
      battle: async (r) => {
        battles.push(r.trainerId);
        (flags as Record<string, boolean>)[trainerDefeatedFlag(r.trainerId)] = true;
        return 'won';
      },
      wildBattle: async () => 'won',
      give: () => {},
      take: () => true,
      moveActor: none,
      face: () => {},
      camera: none,
      fade: none,
      wait: none,
      emote: none,
      music: () => {},
      sfx: () => {},
      warp: none,
      setRespawn: () => {},
      heal: none,
      shop: none,
      cutscene: none,
    };
    return new ScriptEngine({ runtime, flags, quests: {}, triggers: sight as never });
  }

  test('stepping into a trainer’s line starts its battle once; the defeat survives a save', async () => {
    const t = sight.find((x) => x.region === 'tidewater' && x.range >= 2);
    if (!t) throw new Error('no Tidewater sight trigger');
    const area = lookup(t.areaId);
    const o = area?.objects.find((x) => x.kind === 'npc' && x.id === t.actor);
    if (!area || o?.kind !== 'npc') throw new Error('not laid');
    const line = sightLine(area, { x: o.x, y: o.y, facing: o.facing ?? 'down' });
    const end = line[line.length - 1] as { x: number; y: number };
    const actorAt = (id: string) =>
      id === o.id ? { x: o.x, y: o.y, facing: o.facing ?? ('down' as const) } : undefined;

    const storage = createMemoryStorage();
    const g = SliceGame.create(createSliceSaveSystem(storage), 5);
    const battles: string[] = [];
    let scripts = engine(g.flags.get(), battles);

    // No partner yet: the trainer lets the player pass.
    scripts.sight(area, end, actorAt);
    await scripts.idle();
    expect(battles).toEqual([]);

    g.chooseStarter(STARTER_FORMS[0] as never);
    scripts = engine(g.flags.get(), battles);
    // Beside the line: nothing.
    const { x, y } = end;
    const off = o.facing === 'up' || o.facing === 'down' ? { x: x + 1, y } : { x, y: y + 1 };
    scripts.sight(area, off, actorAt);
    await scripts.idle();
    expect(battles).toEqual([]);
    // In the line: the battle with that trainer.
    expect(scripts.sight(area, end, actorAt)).toBe(1);
    await scripts.idle();
    expect(battles).toEqual([t.actor]);
    expect(g.isTrainerDefeated(t.actor)).toBe(true);

    // Saved and loaded: still beaten, and no rematch.
    await g.saveTo();
    const back = await SliceGame.load(createSliceSaveSystem(storage));
    if (!back) throw new Error('no save');
    expect(back.isTrainerDefeated(t.actor)).toBe(true);
    const again = engine(back.flags.get(), battles);
    expect(again.sight(area, end, actorAt)).toBe(0);
    await again.idle();
    expect(battles).toEqual([t.actor]);
  });

  test('a trainer who is a person the world placed battles as that person, with no second NPC', () => {
    const moreno = placedTrainers().find((t) => t.placement.npcId);
    if (!moreno) throw new Error('no aliased trainer');
    const area = lookup(moreno.placement.areaId);
    const ids = area?.objects.filter((o) => o.kind === 'npc').map((o) => o.id) ?? [];
    expect(ids).toContain(moreno.placement.npcId);
    expect(ids).not.toContain(moreno.def.id);
    expect(sight.find((t) => t.actor === moreno.placement.npcId)).toBeDefined();
  });

  test('hall masters do not challenge on sight', () => {
    for (const t of sight) expect(hallOfTrainer(t.actor)?.hallMasterId).not.toBe(t.actor);
  });
});
