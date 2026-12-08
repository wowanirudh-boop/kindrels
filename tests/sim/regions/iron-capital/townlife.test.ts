/**
 * Iron Capital town life (track TOWNLIFE-iron-capital): every town has a local quest that a town
 * NPC starts, the quests mix kinds (talk, battle, catch, several steps), rewards stay inside the
 * economy (never a crest manual, small counts, real items), every road between towns carries a
 * story beat, and the quests play from ask to reward through the script engine.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { CREST_MANUALS } from '../../../../content/items/manual-rewards';
import { IRON_CAPITAL_SCENE_HOOKS } from '../../../../content/regions/iron-capital/story';
import { IRON_CAPITAL_HOOKS } from '../../../../content/regions/iron-capital/world/scripts';
import type { FlagId, QuestId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { FlagState } from '../../../../src/contracts/world';
import {
  type EventRuntime,
  type QuestDef,
  ScriptEngine,
  type TriggerDef,
} from '../../../../src/engine/script';
import { regionPacks } from '../../../../src/game/campaign/regions';

const pack = regionPacks().get('iron-capital');
const triggers = (pack?.triggers ?? []) as unknown as TriggerDef[];
const quests = (pack?.quests ?? []) as unknown as QuestDef[];

const TOWNS = [
  'cinder-gate',
  'foundry-ward',
  'canal-ward',
  'old-quarter',
  'grainhold',
  'quarrytown',
  'portwatch',
  'timberfall',
] as const;
/** The roads between towns (the metro and the bunkers are underground, not roads). */
const ROADS = [
  'smelter-road',
  'slagfield',
  'depot-row',
  'frostline-pass',
  'harvest-lane',
  'quarry-track',
  'tideway-cut',
  'sawmill-trail',
] as const;

function flat(script: readonly unknown[]): EventCmd[] {
  return (script as EventCmd[]).flatMap((c) => [
    c,
    ...['then', 'else', 'win', 'lose', 'caught', 'fled'].flatMap((k) =>
      Array.isArray(c[k]) ? flat(c[k] as EventCmd[]) : [],
    ),
  ]);
}
const startsQuest = (t: TriggerDef, id: string) =>
  flat(t.script).some((c) => c.cmd === 'quest' && c.quest === id && c.start === true);

describe('Iron Capital town quests', () => {
  it('gives every town at least one quest started by an NPC standing in that town', () => {
    for (const town of TOWNS) {
      const here = quests.filter((q) =>
        triggers.some((t) => (t as { areaId?: string }).areaId === town && startsQuest(t, q.id)),
      );
      expect(here.length, town).toBeGreaterThanOrEqual(1);
    }
  });

  it('mixes quest kinds: a talk errand, a battle, a catch, and one of three or more names', () => {
    const questScripts = triggers.filter((t) =>
      flat(t.script).some((c) => typeof c.when === 'string' && c.when.includes('-quest-')),
    );
    const cmds = questScripts.flatMap((t) => flat(t.script));
    expect(cmds.some((c) => c.cmd === 'battle')).toBe(true);
    expect(cmds.some((c) => c.cmd === 'wildBattle' && Array.isArray(c.caught))).toBe(true);
    expect(
      quests.some((q) =>
        q.stages.some((s) => 'flag' in s.objective && s.objective.flag.split('&&').length >= 3),
      ),
    ).toBe(true);
    expect(quests.length).toBeGreaterThanOrEqual(8);
  });

  it('rewards only real items, never a crest manual, a few at a time', () => {
    const gives = triggers
      .filter((t) => quests.some((q) => startsQuest(t, q.id)))
      .flatMap((t) => flat(t.script).filter((c) => c.cmd === 'give'));
    expect(gives.length).toBeGreaterThanOrEqual(quests.length);
    for (const g of gives) {
      const item = String(g.item);
      expect(CREST_MANUALS, item).not.toContain(item);
      expect(item.startsWith('manual-'), item).toBe(false);
      expect(CONTENT.items.has(item as never), item).toBe(true);
      expect(Number(g.count ?? 1), item).toBeLessThanOrEqual(3);
    }
  });
});

describe('Iron Capital roads', () => {
  it('carry a story beat on every road: a scene, or a person tied to a quest or the story', () => {
    const sceneAreas = new Set(
      Object.values(IRON_CAPITAL_SCENE_HOOKS).map((h) => IRON_CAPITAL_HOOKS.find((x) => x.id === h)?.areaId),
    );
    for (const road of ROADS) {
      const storied = triggers.some((t) => {
        if ((t as { areaId?: string }).areaId !== road) return false;
        return flat(t.script).some(
          (c) => typeof c.when === 'string' && /iron-capital-(quest|story|depots|stance)/.test(c.when),
        );
      });
      expect(sceneAreas.has(road) || storied, road).toBe(true);
    }
  });
});

// ---- Playing the quests through the script engine ----------------------------------------

function play(flags: FlagState = {}, outcomes: { battle?: 'won' | 'lost'; wild?: string } = {}) {
  const log: string[] = [];
  const items = new Map<string, number>();
  const progress: Record<string, number> = {};
  const target: Partial<EventRuntime> = {
    say: async (speaker, lines) => void log.push(`${speaker ?? ''}: ${lines.join(' ')}`),
    give: (id, n) => void items.set(id, (items.get(id) ?? 0) + n),
    take: (id, n) => {
      const have = items.get(id) ?? 0;
      if (have < n) return false;
      items.set(id, have - n);
      return true;
    },
    battle: async () => outcomes.battle ?? 'won',
    wildBattle: async () => (outcomes.wild ?? 'won') as never,
  };
  const runtime = new Proxy(target, {
    get: (t, k) => (t as Record<string, unknown>)[k as string] ?? (async () => undefined),
  }) as EventRuntime;
  const e = new ScriptEngine({ runtime, flags, quests: progress, questDefs: quests, triggers });
  const talk = async (areaId: string, npc: string) => {
    log.length = 0;
    e.interact(areaId, npc);
    await e.idle();
    return [...log];
  };
  return { flags, items, progress: progress as Record<QuestId, number>, talk, outcomes };
}

describe('the quests play from ask to reward', () => {
  it('Lock Nine: ask, battle the inspector, return for the reward', async () => {
    const p = play();
    const id = 'iron-capital-lock-nine' as QuestId;
    await p.talk('canal-ward', 'canal-lockkeeper');
    expect(p.progress[id]).toBe(0);
    const fight = await p.talk('canal-ward', 'canal-inspector');
    expect(fight.join(' ')).toContain('steps aside');
    expect(p.progress[id]).toBe(1);
    await p.talk('canal-ward', 'canal-lockkeeper');
    expect(p.progress[id]).toBe(2);
    expect(p.items.get('sight-lens')).toBe(1);
  });

  it('Lock Nine: a lost battle leaves the errand open', async () => {
    const p = play({}, { battle: 'lost' });
    await p.talk('canal-ward', 'canal-lockkeeper');
    await p.talk('canal-ward', 'canal-inspector');
    expect(p.flags['iron-capital-quest-lock-nine-found' as FlagId]).toBeUndefined();
  });

  it('the runaway: fleeing keeps it open; catching it finishes it and the farmer says so', async () => {
    const p = play({}, { wild: 'fled' });
    const id = 'iron-capital-runaway' as QuestId;
    await p.talk('grainhold', 'grainhold-ploughwife');
    await p.talk('harvest-lane', 'harvest-farmhand');
    expect(p.progress[id]).toBe(0);
    p.outcomes.wild = 'caught';
    await p.talk('harvest-lane', 'harvest-farmhand');
    expect(p.progress[id]).toBe(1);
    const thanks = await p.talk('grainhold', 'grainhold-ploughwife');
    expect(thanks.join(' ')).toContain('it chose you');
    expect(p.progress[id]).toBe(2);
  });

  it('the petition: three names in three towns, then the reward', async () => {
    const p = play();
    const id = 'iron-capital-petition' as QuestId;
    await p.talk('old-quarter', 'quarter-petitioner');
    await p.talk('canal-ward', 'dockmaster');
    await p.talk('grainhold', 'grainhold-miller');
    expect(p.progress[id]).toBe(0);
    await p.talk('timberfall', 'timberfall-sawyer');
    expect(p.progress[id]).toBe(1);
    // A signer says their usual lines once they have signed.
    expect((await p.talk('canal-ward', 'dockmaster')).join(' ')).toContain('skiff');
    await p.talk('old-quarter', 'quarter-petitioner');
    expect(p.items.get('calm-pendant')).toBe(1);
    expect(p.progress[id]).toBe(2);
  });

  it('Nets in the ferns, the letter, Kolja and the sandbar all finish', async () => {
    const p = play();
    for (const [giverArea, giver, area, npc, id] of [
      ['timberfall', 'timberfall-forester', 'sawmill-trail', 'sawmill-requisitioner', 'nets'],
      ['cinder-gate', 'cinder-carter', 'smelter-road', 'smelter-ventman', 'road-open'],
      ['quarrytown', 'quarry-foreman', 'deep-mines', 'mines-lost-miner', 'kolja'],
      ['portwatch', 'portwatch-netmender', 'tideway-cut', 'tideway-watcher', 'sandbar'],
    ] as const) {
      await p.talk(giverArea, giver);
      await p.talk(area, npc);
      await p.talk(giverArea, giver);
      expect(p.progress[`iron-capital-${id}` as QuestId], id).toBe(2);
    }
  });
});
