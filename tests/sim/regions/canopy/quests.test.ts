/**
 * Canopy side quests (track TOWNLIFE-canopy) run through the real script engine against a fake
 * runtime: each town has a quest started by a town person; every quest moves its goal-tracker
 * stage as it goes, pays its reward once and only once, and the kinds are mixed (story steps,
 * find a person, battle, fetch, catch). Rewards respect the economy: shop goods only, never a
 * crest manual.
 */
import { describe, expect, it } from 'vitest';
import { SHOP_PRICES } from '../../../../content/economy/prices';
import { CREST_MANUALS } from '../../../../content/items/manual-rewards';
import { CANOPY_AREAS } from '../../../../content/regions/canopy/region';
import {
  BIRDS_QUIET_QUEST,
  CAPSIZER_QUEST,
  FOSSIL_QUEST,
  SKETCHER_QUEST,
  VENT_KEEPER_QUEST,
} from '../../../../content/regions/canopy/world/quests';
import { CANOPY_QUEST_FOLK, CANOPY_QUESTS } from '../../../../content/regions/canopy/world/scripts';
import type { EventCmd } from '../../../../src/contracts/story';
import type { FlagState } from '../../../../src/contracts/world';
import {
  type EventRuntime,
  type QuestDef,
  ScriptEngine,
  type WildOutcome,
} from '../../../../src/engine/script';
import { regionPack } from '../../../../src/game/campaign/regions';
import { allAreas } from '../../world/allAreas';

const areas = allAreas();
const CANOPY = { region: 'canopy' as const };

function harness(wild: WildOutcome[] = []) {
  const bag = new Map<string, number>();
  const said: string[] = [];
  const battles: string[] = [];
  const runtime: EventRuntime = {
    say: async (s, lines) => void said.push(`${s}: ${lines.join(' ')}`),
    choose: async () => 0,
    battle: async () => 'won',
    wildBattle: async (r) => {
      battles.push(r.formId);
      return wild.shift() ?? 'won';
    },
    give: (item, n) => void bag.set(item, (bag.get(item) ?? 0) + n),
    take: (item, n) => {
      const have = bag.get(item) ?? 0;
      if (have < n) return false;
      bag.set(item, have - n);
      return true;
    },
    moveActor: async () => undefined,
    face: () => undefined,
    camera: async () => undefined,
    fade: async () => undefined,
    wait: async () => undefined,
    emote: async () => undefined,
    music: () => undefined,
    sfx: () => undefined,
    warp: async () => undefined,
    setRespawn: () => undefined,
    heal: async () => undefined,
    shop: async () => undefined,
    cutscene: async () => undefined,
  };
  const flags: FlagState = {};
  const quests = {};
  const e = new ScriptEngine({
    runtime,
    flags,
    quests,
    questDefs: CANOPY_QUESTS as unknown as QuestDef[],
  });
  const talk = async (area: string, npc: string) => {
    const t = CANOPY_QUEST_FOLK.find((x) => x.areaId === area && x.target === npc);
    if (!t) throw new Error(`no quest person ${area}/${npc}`);
    await e.run(t.script as EventCmd[], CANOPY);
  };
  // As the story does it: a `setFlag` in a script, which re-checks the quests.
  const set = (flag: string) => e.run([{ cmd: 'setFlag', flag }], CANOPY);
  const stage = (id: string) => (e.state.quests as Record<string, number | undefined>)[id];
  return { e, bag, said, battles, flags: flags as Record<string, unknown>, talk, set, stage };
}

describe('Canopy side quests', () => {
  it('gives every town (the gate village and the venue too) a quest started by someone there', () => {
    const towns = CANOPY_AREAS.filter((id) =>
      ['town', 'venue'].includes(areas.get(id as never)?.meta.kind ?? ''),
    );
    const homeOf = (area: string) =>
      area.includes('-') && !towns.includes(area as never) ? area.split('-')[0] : area;
    const givers = CANOPY_QUEST_FOLK.filter((t) =>
      (t.script as EventCmd[]).some(function starts(c): boolean {
        if (c.cmd === 'quest') return true;
        return [c.then, c.else].some((b) => Array.isArray(b) && (b as EventCmd[]).some(starts));
      }),
    );
    for (const town of towns)
      expect(
        givers.some((g) => homeOf(g.areaId) === town),
        town,
      ).toBe(true);
    expect(CANOPY_QUESTS.length).toBeGreaterThanOrEqual(6);
    expect(
      regionPack('canopy')
        ?.quests.map((q) => q.id)
        .sort(),
    ).toEqual(CANOPY_QUESTS.map((q) => q.id).sort());
  });

  it('places every quest person in a real area, as an NPC there', () => {
    for (const t of CANOPY_QUEST_FOLK) {
      const a = areas.get(t.areaId as never);
      expect(a, t.id).toBeDefined();
      expect(
        a?.objects.some((o) => o.kind === 'npc' && o.id === t.target),
        t.id,
      ).toBe(true);
    }
  });

  it('rewards only shop goods, never a crest manual', () => {
    const gives: string[] = [];
    const walk = (s: readonly EventCmd[]) => {
      for (const c of s) {
        if (c.cmd === 'give') gives.push(String(c.item));
        for (const k of ['then', 'else', 'win', 'caught', 'fled', 'lose'])
          if (Array.isArray(c[k])) walk(c[k] as EventCmd[]);
      }
    };
    for (const t of CANOPY_QUEST_FOLK) walk(t.script as EventCmd[]);
    expect(gives.length).toBeGreaterThanOrEqual(6);
    for (const g of gives) {
      expect(CREST_MANUALS, g).not.toContain(g);
      expect(SHOP_PRICES[g], `${g} is a shop good`).toBeGreaterThan(0);
    }
  });

  it('story steps: Young Pim follows the region story and pays once the Loom stops', async () => {
    const h = harness();
    const id = BIRDS_QUIET_QUEST.quest.id;
    await h.talk('mossgate', 'mossgate-kid');
    expect(h.stage(id)).toBe(0);
    await h.set('canopy-council-met');
    expect(h.stage(id)).toBe(1);
    await h.talk('mossgate', 'mossgate-kid');
    expect(h.said.at(-1)).toMatch(/council/);
    await h.set('canopy-dig-met');
    await h.set('canopy-loom-stopped');
    await h.talk('mossgate', 'mossgate-kid');
    expect(h.bag.get('bright-rekindle')).toBe(1);
    expect(h.stage(id)).toBe(4);
    await h.talk('mossgate', 'mossgate-kid');
    expect(h.bag.get('bright-rekindle')).toBe(1);
  });

  it('find a person: the carver’s son at the pyramid', async () => {
    const h = harness();
    const id = SKETCHER_QUEST.quest.id;
    await h.talk('lianaway', 'lianaway-sketcher');
    expect(h.stage(id)).toBeUndefined();
    await h.talk('highbough-carvers-house', 'carver-ysolde');
    expect(h.stage(id)).toBe(0);
    await h.talk('lianaway', 'lianaway-sketcher');
    expect(h.stage(id)).toBe(1);
    await h.talk('highbough-carvers-house', 'carver-ysolde');
    expect(h.bag.get('canopy-orb')).toBe(4);
    expect(h.stage(id)).toBe(2);
  });

  it('battle: the capsizer is settled by a win, not by fleeing', async () => {
    const h = harness(['fled', 'won']);
    const id = CAPSIZER_QUEST.quest.id;
    await h.talk('reefmouth', 'reefmouth-sailor');
    await h.talk('reef-shallows', 'reef-pilot');
    expect(h.stage(id)).toBe(0);
    await h.talk('reef-shallows', 'reef-pilot');
    expect(h.battles).toEqual(['langlet', 'langlet']);
    expect(h.stage(id)).toBe(1);
    // Calm now: the pilot no longer starts a battle.
    await h.talk('reef-shallows', 'reef-pilot');
    expect(h.battles.length).toBe(2);
    await h.talk('reefmouth', 'reefmouth-sailor');
    expect(h.bag.get('remedy-tonic')).toBe(3);
  });

  it('catch: only a catch counts for the vent-keeper', async () => {
    const h = harness(['won', 'caught']);
    const id = VENT_KEEPER_QUEST.quest.id;
    await h.talk('sunspire', 'sunspire-ventkeeper');
    await h.talk('caldera-rim', 'caldera-apprentice');
    expect(h.stage(id)).toBe(0);
    await h.talk('caldera-rim', 'caldera-apprentice');
    expect(h.battles).toEqual(['oasthatch', 'oasthatch']);
    expect(h.stage(id)).toBe(1);
    await h.talk('sunspire', 'sunspire-ventkeeper');
    expect(h.bag.get('summit-orb')).toBe(2);
  });

  it('fetch: the fossil is there once asked, and is handed back for the reward', async () => {
    const h = harness();
    const id = FOSSIL_QUEST.quest.id;
    expect(FOSSIL_QUEST.pickup.when).toBe('canopy-quest-finds-log-started');
    const scrub = areas.get('scrubreach' as never);
    expect(scrub?.objects.some((o) => o.id === FOSSIL_QUEST.pickup.id)).toBe(true);
    await h.talk('sinkward', 'sinkward-student');
    expect(h.stage(id)).toBe(0);
    // No slab yet: a reminder, no reward.
    await h.talk('sinkward', 'sinkward-student');
    expect(h.bag.get('whole-tonic')).toBeUndefined();
    // The player picks it up on the route (the world sets the pickup's flag and adds the item).
    h.bag.set('glider-imprint', 1);
    await h.set(`item-scrubreach-${FOSSIL_QUEST.pickup.id}-taken`);
    expect(h.stage(id)).toBe(1);
    await h.talk('sinkward', 'sinkward-student');
    expect(h.bag.get('glider-imprint')).toBe(0);
    expect(h.bag.get('whole-tonic')).toBe(2);
    expect(h.stage(id)).toBe(2);
  });
});
