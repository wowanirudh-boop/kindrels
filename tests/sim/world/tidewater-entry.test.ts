/**
 * Tidewater's entry (track ENTRY-tidewater): the hub's east arch opens into Cradlewater, a
 * friendly gate village with a healer, a store and no hall or wild grass; every Tidewater town
 * has a healer, a store at a counter and at least six townsfolk who can be reached; every route
 * has a traveller with tips; and the region intro (title, Wren's welcome, the first partner and
 * three plain pointers and the first goal) plays once, at the gate village.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../content/_lib/services';
import { TOWN_HEAL_COMMAND } from '../../../content/_lib/townsfolk';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import { TIDEWATER_AREAS, TIDEWATER_REGION } from '../../../content/regions/tidewater/region';
import {
  TIDEWATER_INTRO,
  TIDEWATER_SCENE_HOOKS,
  tidewaterStoryTriggers,
} from '../../../content/regions/tidewater/story';
import { TIDEWATER_HOOKS, TIDEWATER_TOWNSFOLK } from '../../../content/regions/tidewater/world/scripts';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaId, FlagId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { Capability, FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { lintScriptTone } from '../../../src/engine/story/tone';
import { type CompiledArea, TILE_FLAGS } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';

const GATE = 'cradlewater';
const TOWNS = [GATE, ...TIDEWATER_AREAS.towns];
const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']);
const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const pack = regionPacks().get('tidewater');
const triggers = pack?.triggers ?? [];
const trainerIds = new Set((pack?.placements ?? []).map((p) => p.trainerId as string));
const tileKey = (a: CompiledArea, x: number, y: number) => a.tiles[a.ground[y * a.width + x] ?? -1]?.key;
const NEAR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

function reachedIn(a: CompiledArea): Set<number> {
  return (
    floodFill(
      { areaId: a.meta.id as AreaId, x: a.spawn.x, y: a.spawn.y },
      areas,
      ALL_CAPS,
      (x) => x.meta.regionId === 'tidewater',
    ).get(a.meta.id as AreaId) ?? new Set<number>()
  );
}

/** Every `if` condition in a script, branches included. */
function conditions(script: readonly EventCmd[]): string[] {
  const out: string[] = [];
  for (const c of script) {
    if (c.cmd !== 'if') continue;
    out.push(String(c.when));
    out.push(...conditions((c.then as EventCmd[]) ?? []), ...conditions((c.else as EventCmd[]) ?? []));
  }
  return out;
}

/** Every `say` box of a script, branches included. */
function boxes(script: readonly EventCmd[]): { speaker: string; lines: string[] }[] {
  const out: { speaker: string; lines: string[] }[] = [];
  for (const c of script) {
    if (c.cmd === 'say') out.push({ speaker: String(c.speaker), lines: c.lines as string[] });
    for (const k of ['then', 'else'] as const)
      if (Array.isArray(c[k])) out.push(...boxes(c[k] as EventCmd[]));
  }
  return out;
}

describe('the hub arch opens into the gate village', () => {
  it('points the campus arch and gate at Cradlewater, the region’s hub area', () => {
    expect(CAMPUS.warps?.find((w) => w.id === 'tidewater-arch')?.to.areaId).toBe(GATE);
    expect(CAMPUS.gates?.find((g) => g.id === 'tidewater-gate')?.to.areaId).toBe(GATE);
    expect(TIDEWATER_REGION.hubArea).toBe(GATE);
    expect(area(GATE).warps.find((w) => w.id === 'hub-gate')?.to.areaId).toBe('campus');
  });

  it('is a town with no hall, no wild grass, and Stiltmoor straight on to the east', () => {
    const a = area(GATE);
    expect(a.meta.kind).toBe('town');
    // Its only doors lead into its own mending house and store (track WD-CORE).
    expect(
      a.warps
        .filter((w) => w.to.areaId !== 'campus')
        .map((w) => w.to.areaId)
        .sort(),
    ).toEqual([mendingHouseId(GATE), storeId(GATE)]);
    expect(a.flags.some((f) => (f & TILE_FLAGS.ENCOUNTER) !== 0)).toBe(false);
    expect(a.seams.some((s) => s.areaId === 'stiltmoor')).toBe(true);
    // Stiltmoor keeps its hall, and has no way to the hub of its own any more.
    expect(area('stiltmoor').warps.some((w) => w.id === 'hall-door')).toBe(true);
    expect(area('stiltmoor').warps.some((w) => w.to.areaId === 'campus')).toBe(false);
  });

  it('keeps the walk from the gate to Stiltmoor clear on the main boardwalk', () => {
    const a = area(GATE);
    const row = a.spawn.y;
    for (let x = a.spawn.x; x < a.width; x++) {
      expect((a.flags[row * a.width + x] ?? 0) & TILE_FLAGS.SOLID, `x ${x}`).toBe(0);
      expect(
        a.objects.some((o) => o.x === x && o.y === row),
        `x ${x}`,
      ).toBe(false);
    }
  });
});

describe('Tidewater towns', () => {
  const town = TIDEWATER_TOWNSFOLK.filter((t) => TOWNS.includes(t.areaId));

  it('are all loaded by the region pack', () => {
    for (const t of TIDEWATER_TOWNSFOLK)
      expect(
        triggers.some((x) => x.id === t.id),
        t.id,
      ).toBe(true);
  });

  for (const id of TOWNS) {
    describe(id, () => {
      const a = area(id);
      const here = town.filter((t) => t.areaId === id);
      const npcs = a.objects.filter((o) => o.kind === 'npc');
      const reached = reachedIn(a);
      const talkable = (x: number, y: number) =>
        NEAR.some(([dx, dy]) => reached.has((y + dy) * a.width + x + dx));

      it('has a mending house with a healer inside who heals and sets the respawn there', () => {
        const inside = mendingHouseId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.care)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'healer')).toEqual([]);
        const healers = TIDEWATER_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'healer');
        expect(healers.length).toBe(1);
        for (const h of healers) {
          expect(h.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
          expect(h.script.some((c) => c.cmd === 'setRespawn' && c.area === inside)).toBe(true);
        }
      });

      it('has a store with a clerk at a counter inside', () => {
        const inside = storeId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.store)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'shop')).toEqual([]);
        const shops = TIDEWATER_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'shop');
        expect(shops.length).toBe(1);
        const store = area(inside);
        for (const s of shops) {
          expect(s.script.some((c) => c.cmd === 'shop' && c.shop === id)).toBe(true);
          const o = store.objects.find((n) => n.kind === 'npc' && n.id === s.target);
          if (!o) throw new Error(`no clerk ${s.target}`);
          expect(NEAR.some(([dx, dy]) => tileKey(store, o.x + dx, o.y + dy) === 'counter')).toBe(true);
        }
      });

      it('has at least six townsfolk with lines', () => {
        expect(here.filter((t) => t.role === 'townsfolk').length).toBeGreaterThanOrEqual(6);
      });

      it('stands every new person on dry, open ground the player can reach', () => {
        for (const t of here) {
          const o = npcs.find((n) => n.id === t.target);
          if (!o) throw new Error(`${t.id}: no NPC "${t.target}"`);
          const f = a.flags[o.y * a.width + o.x] ?? 0;
          expect(f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), t.target).toBe(0);
          expect(talkable(o.x, o.y), `${t.target} cannot be reached`).toBe(true);
        }
      });
    });
  }

  it('gives every person in the region something to say', () => {
    const spoken = new Set(triggers.map((t) => `${t.areaId}/${t.target}`));
    for (const id of [...TOWNS, ...TIDEWATER_AREAS.routes])
      for (const n of area(id).objects.filter((o) => o.kind === 'npc'))
        if (!trainerIds.has(n.id)) expect(spoken.has(`${id}/${n.id}`), `${id}/${n.id}`).toBe(true);
  });

  it('answers each person once, in short plain boxes that read only the region’s flags', () => {
    const keys = TIDEWATER_TOWNSFOLK.map((t) => `${t.areaId}/${t.target}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const t of TIDEWATER_TOWNSFOLK) {
      expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS, maxBoxLines: 2 }), t.id).toEqual([]);
      // The region's own flags, or one of its crests (`hallWon`, track NPC-CORE's house rule).
      for (const w of conditions(t.script))
        for (const flag of w.split(/[^a-z0-9-]+/).filter(Boolean))
          expect(/^(tidewater-|hall-tidewater-)/.test(flag), `${t.id} reads ${flag}`).toBe(true);
    }
  });
});

describe('Tidewater routes', () => {
  it('each has a traveller with tips, standing off the wild grass', () => {
    for (const id of TIDEWATER_AREAS.routes) {
      const a = area(id);
      const folk = TIDEWATER_TOWNSFOLK.filter((t) => t.areaId === id && t.role === 'townsfolk');
      expect(folk.length, id).toBeGreaterThanOrEqual(1);
      const reached = reachedIn(a);
      for (const t of folk) {
        const o = a.objects.find((n) => n.kind === 'npc' && n.id === t.target);
        if (!o) throw new Error(`${t.id}: no NPC`);
        const f = a.flags[o.y * a.width + o.x] ?? 0;
        expect(f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), t.id).toBe(0);
        expect(
          NEAR.some(([dx, dy]) => reached.has((o.y + dy) * a.width + o.x + dx)),
          t.id,
        ).toBe(true);
      }
    }
  });
});

describe('the region intro', () => {
  function fakeRuntime(said: string[], other: string[]): EventRuntime {
    const target = {
      say: async (speaker: string | undefined, lines: readonly string[]) => {
        said.push(`${speaker}: ${lines.join(' ')}`);
      },
      choose: async () => 0,
      battle: async () => 'won' as const,
      fade: async (to: string) => {
        other.push(`fade ${to}`);
      },
      moveActor: async (actor: string) => {
        other.push(`move ${actor}`);
      },
    };
    return new Proxy(target, {
      get: (t, k) => (k in t ? t[k as keyof typeof t] : async () => undefined),
    }) as unknown as EventRuntime;
  }

  async function enterGate(times: number, starterChosen = false) {
    const said: string[] = [];
    const other: string[] = [];
    const flags: FlagState = starterChosen ? { ['slice-starter-chosen' as FlagId]: true } : {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said, other),
      flags,
      quests: {},
      triggers: tidewaterStoryTriggers({ starterChosenFlag: 'slice-starter-chosen' }) as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    for (let i = 0; i < times; i++) {
      engine.enterArea(GATE);
      await engine.idle();
    }
    return { said, other, flags };
  }

  it('plays at the gate village, where the arrival hook now is', () => {
    expect(TIDEWATER_SCENE_HOOKS['tidewater-arrival']).toBe('tidewater-arrive-cradlewater');
    expect(TIDEWATER_HOOKS.find((h) => h.id === 'tidewater-arrive-cradlewater')?.areaId).toBe(GATE);
    expect(area(GATE).objects.some((o) => o.kind === 'npc' && o.id === TIDEWATER_INTRO.greeter.id)).toBe(
      true,
    );
  });

  it('shows the title, walks Wren over, offers the partner and ends with the first goal, once', async () => {
    const { said, other, flags } = await enterGate(2);
    expect(other.slice(0, 3)).toEqual(['fade out', 'fade in', `move ${TIDEWATER_INTRO.greeter.id}`]);
    expect(said[0]).toBe(`${TIDEWATER_INTRO.title.name}: ${TIDEWATER_INTRO.title.line}`);
    expect(said[1]).toMatch(/^Wren Alder: /);
    expect(said.join('\n')).toContain('It chose you back');
    expect(said.at(-1)).toMatch(/^Wren Alder: Your first goal: /);
    const text = said.join('\n');
    expect(text).toMatch(/healer/i);
    expect(text).toMatch(/first hall is in Stiltmoor/);
    expect(text).toMatch(/Water and Grass/);
    // Played once: the second entry adds nothing, and Wren walked back to her post.
    expect(said.filter((l) => l.startsWith(TIDEWATER_INTRO.title.name))).toHaveLength(1);
    expect(other.filter((x) => x.startsWith('move'))).toHaveLength(2);
    expect(flags[TIDEWATER_INTRO.seenFlag as FlagId]).toBe(true);
    expect(flags['tidewater-arrived' as FlagId]).toBe(true);
  });

  it('keeps the greeter’s own boxes to six or fewer, two short lines each', async () => {
    const { said } = await enterGate(1, true);
    const wren = said.filter((l) => l.startsWith('Wren Alder: '));
    expect(wren.length).toBeGreaterThanOrEqual(4);
    expect(wren.length).toBeLessThanOrEqual(6);
    for (const p of TIDEWATER_INTRO.pointers) {
      expect(p.length).toBeLessThanOrEqual(2);
      for (const l of p) expect(l.length).toBeLessThanOrEqual(72);
    }
    const scene = tidewaterStoryTriggers().find((t) => t.id === 'story-tidewater-arrival');
    for (const b of boxes(scene?.script ?? [])) expect(b.lines.length, b.lines[0]).toBeLessThanOrEqual(2);
  });
});
