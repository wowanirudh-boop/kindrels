/**
 * Tidewater's living NPCs (track NPC-REGION): every placed trainer has an `after` line; gifts in
 * every town (more in the gate village, one held back for the first crest); at least 30% of the
 * townsfolk react to the story or the crests (three or more to the first crest); a side quest
 * started in every town, of mixed kinds, with rewards that keep the economy (track
 * TOWNLIFE-tidewater);
 * two to four wanderers per town, none of them a trainer, giver or healer; pickups on every route
 * and in every town that the player can reach; no two townsfolk share a speaker name; at most one
 * "red roof" line per town; and a named catching tutor in the gate village.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { mendingHouseId, storeId } from '../../../content/_lib/services';
import { CREST_MANUALS } from '../../../content/items/manual-rewards';
import { TIDEWATER_ALL_AREAS, TIDEWATER_AREAS } from '../../../content/regions/tidewater/region';
import {
  TIDEWATER_LIVING_FOLK,
  TIDEWATER_QUESTS,
  TIDEWATER_TOWNSFOLK,
} from '../../../content/regions/tidewater/world/scripts';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { Capability } from '../../../src/contracts/world';
import { lintScriptTone } from '../../../src/engine/story/tone';
import { type CompiledArea, TILE_FLAGS } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';

const GATE = 'cradlewater';
const TOWNS = [GATE, ...TIDEWATER_AREAS.towns];
const ROUTES: readonly string[] = TIDEWATER_AREAS.routes;
const FIRST_CREST = 'hall-tidewater-hall-stiltmoor-won';
/**
 * The flags a Tidewater person may read: the region's own story and quest flags, its halls' crests,
 * its trainers' defeated flags (`trainer-tidewater-…`, a quest's battle step) and its own areas'
 * picked-up items (`item-<tidewater area>-…`, a quest's find).
 */
const OWN_FLAG = new RegExp(
  `^(tidewater-|hall-tidewater-|trainer-tidewater-|item-(${[...TIDEWATER_ALL_AREAS].sort((a, b) => b.length - a.length).join('|')})-)`,
);
const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const pack = regionPacks().get('tidewater');
const placements = pack?.placements ?? [];
const ALL = [...TIDEWATER_TOWNSFOLK, ...TIDEWATER_LIVING_FOLK];
const townOf = (areaId: string) =>
  TOWNS.find((t) => areaId === t || areaId === mendingHouseId(t) || areaId === storeId(t));
const NEAR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

function walk(script: readonly EventCmd[], f: (c: EventCmd) => void): void {
  for (const c of script) {
    f(c);
    for (const k of ['then', 'else'] as const) if (Array.isArray(c[k])) walk(c[k] as EventCmd[], f);
  }
}
const says = (s: readonly EventCmd[]) => {
  const out: { speaker: string; lines: string[] }[] = [];
  walk(s, (c) => c.cmd === 'say' && out.push({ speaker: String(c.speaker), lines: c.lines as string[] }));
  return out;
};
const conds = (s: readonly EventCmd[]) => {
  const out: string[] = [];
  walk(s, (c) => c.cmd === 'if' && out.push(String(c.when)));
  return out;
};
const gives = (s: readonly EventCmd[]) => {
  const out: string[] = [];
  walk(s, (c) => c.cmd === 'give' && out.push(String(c.item)));
  return out;
};
const reached = (a: CompiledArea) =>
  floodFill(
    { areaId: a.meta.id as AreaId, x: a.spawn.x, y: a.spawn.y },
    areas,
    new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']),
    (x) => x.meta.regionId === 'tidewater',
  ).get(a.meta.id as AreaId) ?? new Set<number>();

const isGift = (t: (typeof ALL)[number]) => conds(t.script).some((w) => w.startsWith('tidewater-gift-'));
const isQuest = (t: (typeof ALL)[number]) => conds(t.script).some((w) => w.includes('-quest-'));
const townsfolk = ALL.filter(
  (t) => t.role === 'townsfolk' && (townOf(t.areaId) || ROUTES.includes(t.areaId)),
);

describe('Tidewater living NPCs', () => {
  it('loads every new person, and answers each person once', () => {
    const keys = ALL.map((t) => `${t.areaId}/${t.target}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const t of TIDEWATER_LIVING_FOLK)
      expect(
        pack?.triggers.some((x) => x.id === t.id),
        t.id,
      ).toBe(true);
    expect(pack?.quests?.map((q) => q.id)).toEqual(TIDEWATER_QUESTS.map((q) => q.id));
  });

  it('stands every new person on open ground the player can reach, in short plain boxes', () => {
    for (const t of TIDEWATER_LIVING_FOLK) {
      const a = area(t.areaId);
      const o = a.objects.find((n) => n.kind === 'npc' && n.id === t.target);
      if (!o) throw new Error(`${t.id}: no NPC`);
      expect((a.flags[o.y * a.width + o.x] ?? 0) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), t.id).toBe(0);
      const r = reached(a);
      expect(
        NEAR.some(([dx, dy]) => r.has((o.y + dy) * a.width + o.x + dx)),
        t.id,
      ).toBe(true);
      expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS, maxBoxLines: 2 }), t.id).toEqual([]);
      for (const w of conds(t.script))
        for (const flag of w.split(/[^a-z0-9-]+/).filter(Boolean))
          expect(OWN_FLAG.test(flag), `${t.id} reads ${flag}`).toBe(true);
    }
  });

  it('gives every placed trainer an after line', () => {
    const missing = (pack?.trainers ?? [])
      .filter((d) => placements.some((p) => p.trainerId === d.id))
      .filter((d) => !d.after?.length)
      .map((d) => d.id);
    expect(missing).toEqual([]);
  });

  it('has gifts in every town, more in the gate village, one held back for the first crest', () => {
    const gifts = ALL.filter(isGift);
    for (const town of TOWNS)
      expect(gifts.filter((g) => g.areaId === town).length, town).toBeGreaterThanOrEqual(1);
    expect(gifts.filter((g) => g.areaId === GATE).length).toBeGreaterThanOrEqual(3);
    expect(gifts.some((g) => conds(g.script).includes(FIRST_CREST))).toBe(true);
  });

  it('makes at least 30% of the townsfolk react, three or more to the first crest', () => {
    const reacting = townsfolk.filter((t) => !isGift(t) && !isQuest(t) && conds(t.script).length > 0);
    expect(reacting.length / townsfolk.length).toBeGreaterThanOrEqual(0.3);
    expect(reacting.filter((t) => conds(t.script).includes(FIRST_CREST)).length).toBeGreaterThanOrEqual(3);
    let emotes = 0;
    for (const t of reacting) walk(t.script, (c) => void (c.cmd === 'emote' && emotes++));
    expect(emotes).toBeGreaterThanOrEqual(5);
  });

  it('gives no two townsfolk the same speaker name', () => {
    const names = townsfolk.map((t) => says(t.script)[0]?.speaker ?? '');
    const dup = names.filter((n, i) => names.indexOf(n) !== i);
    expect(dup).toEqual([]);
  });

  it('mentions the red roof at most once per town', () => {
    for (const town of TOWNS) {
      const n = ALL.filter((t) => townOf(t.areaId) === town)
        .flatMap((t) => says(t.script))
        .filter((b) => b.lines.join(' ').toLowerCase().includes('red roof')).length;
      expect(n, town).toBeLessThanOrEqual(1);
    }
  });

  it('has 2–4 wanderers per town, never a trainer, a giver or a healer', () => {
    const fixed = new Set(
      ALL.filter((t) => t.role !== 'townsfolk' || isGift(t) || isQuest(t)).map(
        (t) => `${t.areaId}/${t.target}`,
      ),
    );
    for (const p of placements) fixed.add(`${p.areaId}/${(p as { npcId?: string }).npcId ?? p.trainerId}`);
    for (const town of TOWNS) {
      const w = area(town).objects.filter((o) => o.kind === 'npc' && o.wander);
      expect(w.length, town).toBeGreaterThanOrEqual(2);
      expect(w.length, town).toBeLessThanOrEqual(4);
      for (const o of w) {
        expect(fixed.has(`${town}/${o.id}`), `${town}/${o.id}`).toBe(false);
        expect(o.kind === 'npc' && o.wander?.radius).toBeLessThanOrEqual(3);
      }
    }
  });

  it('places reachable pickups: 1–3 per route, 1 per town, at most 2 rare', () => {
    const RARE = new Set(['summit-orb', 'bright-rekindle', 'whole-tonic']);
    let rare = 0;
    for (const id of [...TOWNS, ...ROUTES]) {
      const a = area(id);
      const items = a.objects.filter(
        (o) => o.kind === 'item' && 'itemId' in o && !String(o.id).endsWith('-rack') && o.id !== 'lantern',
      );
      if (TOWNS.includes(id)) expect(items.length, id).toBe(1);
      else {
        expect(items.length, id).toBeGreaterThanOrEqual(1);
        expect(items.length, id).toBeLessThanOrEqual(3);
      }
      const r = reached(a);
      for (const o of items) {
        expect(r.has(o.y * a.width + o.x), `${id}/${o.id}`).toBe(true);
        if (RARE.has(String((o as { itemId: string }).itemId))) rare++;
      }
    }
    expect(rare).toBeLessThanOrEqual(2);
  });

  it('has a named catching tutor in the gate village: weaken first, status, which orb', () => {
    const tutor = ALL.find((t) => t.areaId === GATE && t.target === 'catch-tutor');
    if (!tutor) throw new Error('no tutor');
    const text = says(tutor.script)
      .map((b) => b.lines.join(' '))
      .join(' ')
      .toLowerCase();
    for (const w of ['wear it down', 'sleeping', 'field orbs', 'keen orbs']) expect(text).toContain(w);
    expect(says(tutor.script)[0]?.speaker).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
  });

  it('starts a side quest in every town, from a town person, each giving its reward', () => {
    const givers = ALL.filter((t) => isQuest(t) && gives(t.script).length > 0);
    for (const town of TOWNS)
      expect(
        givers.filter((g) => townOf(g.areaId) === town).length,
        `${town} has a quest giver`,
      ).toBeGreaterThanOrEqual(1);
    expect(TIDEWATER_QUESTS.length).toBeGreaterThanOrEqual(TOWNS.length);
    expect(new Set(TIDEWATER_QUESTS.map((q) => q.id)).size).toBe(TIDEWATER_QUESTS.length);
    // Every quest shows in the goal tracker: a title and two flag-objective stages.
    for (const q of TIDEWATER_QUESTS) {
      expect(q.title.length, q.id).toBeGreaterThan(0);
      expect(q.stages.length, q.id).toBe(2);
    }
    // The stilt town's reeds quest still pays its Weighted Band.
    expect(
      givers.find((g) => g.areaId === 'stiltmoor' && gives(g.script).includes('weighted-band')),
    ).toBeDefined();
  });

  it('mixes quest kinds: a fetch, a person to find, a catch, a battle and a wild battle', () => {
    const cmds: string[] = [];
    for (const t of pack?.triggers ?? [])
      walk(t.script as EventCmd[], (c) => void cmds.push(JSON.stringify(c)));
    const all = cmds.join('\n');
    const stages = TIDEWATER_QUESTS.flatMap((q) => q.stages.map((s) => String(s.objective.flag)));
    // A fetch: a quest step that is an item picked up on a route.
    expect(stages.some((f) => f.startsWith('item-'))).toBe(true);
    // A battle: a quest step that is a Tidewater trainer beaten.
    expect(stages.some((f) => f.startsWith('trainer-tidewater-'))).toBe(true);
    // A catch (only a caught Kindrel finishes it) and a wild battle (beating it is enough).
    const wild = cmds.map((c) => JSON.parse(c) as EventCmd).filter((c) => c.cmd === 'wildBattle');
    expect(wild.some((c) => Array.isArray(c.caught) && !JSON.stringify(c.win ?? []).includes('-found'))).toBe(
      true,
    );
    expect(wild.some((c) => JSON.stringify(c.win ?? []).includes('-found'))).toBe(true);
    // A person to find: a talk step on a route.
    expect(all).toContain('lost-in-fog-found');
  });

  it('rewards quests without manuals or sellable finds', () => {
    const SELLABLE = new Set(['mineral', 'catalyst', 'fossil']);
    for (const t of ALL.filter(isQuest))
      for (const item of gives(t.script)) {
        expect(CREST_MANUALS, `${t.id} gives ${item}`).not.toContain(item);
        expect(item.startsWith('manual-'), `${t.id} gives ${item}`).toBe(false);
        const def = CONTENT.items.get(item as never);
        expect(def, `${t.id} gives unknown ${item}`).toBeDefined();
        expect(SELLABLE.has(String(def?.kind)), `${t.id} gives a sellable ${item}`).toBe(false);
      }
  });
});
