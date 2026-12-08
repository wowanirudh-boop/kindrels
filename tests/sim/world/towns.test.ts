/**
 * Town density (track TOWNS): every district of the Iron Capital, the Starwell Desert and the
 * First Wilds has at least what Tidewater's Stiltmoor offers — a healer, a shop at a counter
 * (indoors, in a mending house and a store, once a town is converted),
 * townsfolk with lines, signs — and every person standing in it can be talked to. Lines pass
 * the story's tone lint, story branches read only the region's own flags, and the healer runs
 * the game's heal command.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../content/_lib/services';
import { TOWN_HEAL_COMMAND, type TownTrigger } from '../../../content/_lib/townsfolk';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaId, RegionId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { Capability } from '../../../src/contracts/world';
import { lintScriptTone } from '../../../src/engine/story/tone';
import { type CompiledArea, TILE_FLAGS } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../src/game/campaign/regions';
import { HEAL_COMMAND } from '../../../src/game/slice/world';
import { allAreas } from './allAreas';

/** The districts this track brought up to Stiltmoor's density, by region. */
const DISTRICTS: Readonly<Record<string, readonly string[]>> = {
  'iron-capital': [
    'cinder-gate',
    'foundry-ward',
    'canal-ward',
    'old-quarter',
    'grainhold',
    'quarrytown',
    'portwatch',
    'timberfall',
  ],
  starwell: ['oasis-rest', 'canyonmouth', 'grassreach', 'fogwharf', 'starwell'],
  'first-wilds': ['wayhearth', 'emberroot', 'stonecircle', 'mirror-lake', 'reedmouth', 'rootgather'],
};

const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']);

const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};

const isTown = (t: unknown): t is TownTrigger =>
  typeof t === 'object' && t !== null && 'role' in t && typeof (t as TownTrigger).areaId === 'string';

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

it('the healer runs the game’s heal command', () => {
  expect(TOWN_HEAL_COMMAND).toBe(HEAL_COMMAND);
});

for (const [region, towns] of Object.entries(DISTRICTS)) {
  const pack = regionPacks().get(region as RegionId);
  const triggers = pack?.triggers ?? [];
  const trainerIds = new Set((pack?.placements ?? []).map((p) => p.trainerId as string));

  describe(`${region} districts`, () => {
    it('loads the region pack', () => {
      expect(pack).toBeDefined();
    });

    for (const id of towns) {
      describe(id, () => {
        const a = area(id);
        const npcs = a.objects.filter((o) => o.kind === 'npc');
        const here = triggers.filter((t) => t.areaId === id);
        const town = here.filter(isTown) as unknown as TownTrigger[];
        const reached =
          floodFill(
            { areaId: a.meta.id, x: a.spawn.x, y: a.spawn.y },
            areas,
            ALL_CAPS,
            (x) => x.meta.regionId === a.meta.regionId,
          ).get(a.meta.id as AreaId) ?? new Set<number>();
        const talkable = (x: number, y: number) =>
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx = 0, dy = 0]) => reached.has((y + dy) * a.width + x + dx));

        it('is a town with at least three signs', () => {
          expect(a.meta.kind).toBe('town');
          expect(a.objects.filter((o) => o.kind === 'sign').length).toBeGreaterThanOrEqual(3);
        });

        // A town converted by its WD track keeps the healer and the clerk indoors, in its
        // mending house and store (`content/_lib/services.ts`, owner direction v0.62).
        const indoors = a.warps.some((w) => w.id === SERVICE_DOOR.care);
        const careArea = indoors ? mendingHouseId(id) : id;
        const storeArea = indoors ? storeId(id) : id;
        const inArea = (areaId: string) =>
          triggers.filter((t) => t.areaId === areaId).filter(isTown) as unknown as TownTrigger[];

        it('has a healer who heals and sets the respawn here', () => {
          const healers = inArea(careArea).filter((t) => t.role === 'healer');
          expect(healers.length).toBeGreaterThanOrEqual(1);
          if (indoors) expect(town.filter((t) => t.role === 'healer')).toEqual([]);
          for (const h of healers) {
            expect(h.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
            expect(h.script.some((c) => c.cmd === 'setRespawn' && c.area === careArea)).toBe(true);
          }
        });

        it('has a shop clerk at a counter', () => {
          const shops = inArea(storeArea).filter((t) => t.role === 'shop');
          expect(shops.length).toBeGreaterThanOrEqual(1);
          if (indoors) expect(town.filter((t) => t.role === 'shop')).toEqual([]);
          const shopArea = area(storeArea);
          for (const s of shops) {
            expect(s.script.some((c) => c.cmd === 'shop' && c.shop === id)).toBe(true);
            const o = shopArea.objects.find((n) => n.kind === 'npc' && n.id === s.target);
            expect(o, s.target).toBeDefined();
            if (!o) continue;
            const nearCounter = [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ].some(
              ([dx = 0, dy = 0]) =>
                shopArea.tiles[shopArea.ground[(o.y + dy) * shopArea.width + o.x + dx] ?? -1]?.key ===
                'counter',
            );
            expect(nearCounter, `${s.target} stands at a counter`).toBe(true);
          }
        });

        it('has at least two townsfolk with lines', () => {
          expect(town.filter((t) => t.role === 'townsfolk').length).toBeGreaterThanOrEqual(2);
        });

        it('gives every person standing here something to say, and each can be reached', () => {
          const spoken = new Set(here.map((t) => t.target as string));
          for (const n of npcs) {
            if (trainerIds.has(n.id)) continue;
            expect(spoken.has(n.id), `${n.id} has no lines`).toBe(true);
          }
          for (const t of town) {
            const o = npcs.find((n) => n.id === t.target);
            expect(o, `${t.id}: no NPC "${t.target}"`).toBeDefined();
            if (o) expect(talkable(o.x, o.y), `${t.target} cannot be reached`).toBe(true);
          }
          for (const s of a.objects.filter((o) => o.kind === 'sign'))
            expect(talkable(s.x, s.y), `${s.id} cannot be read`).toBe(true);
        });

        it('answers each person once, in lines that pass the tone lint and read only own flags', () => {
          const targets = here.map((t) => t.target as string);
          expect(new Set(targets).size, 'one trigger per person').toBe(targets.length);
          for (const t of town) {
            expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS }), t.id).toEqual([]);
            for (const w of conditions(t.script))
              // The region's own flags, or one of its crests (`hallWon`, track NPC-CORE).
              for (const flag of w.split(/[^a-z0-9-]+/).filter(Boolean))
                expect(
                  flag.startsWith(`${region}-`) ||
                    (flag.startsWith(`hall-${region}-`) && flag.endsWith('-won')),
                  `${t.id} reads ${flag}`,
                ).toBe(true);
          }
        });

        it('keeps the tiles of its trainers clear', () => {
          for (const p of pack?.placements ?? []) {
            if (p.areaId !== id || p.x === undefined || p.y === undefined) continue;
            expect((a.flags[p.y * a.width + p.x] ?? 0) & TILE_FLAGS.SOLID, p.trainerId).toBe(0);
            expect(
              a.objects.some((o) => o.x === p.x && o.y === p.y && o.id !== p.trainerId),
              `${p.trainerId} shares a tile`,
            ).toBe(false);
          }
        });
      });
    }
  });
}
