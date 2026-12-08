/**
 * Track NPC-CORE's content builders against the script engine: ordered reactions (the last
 * matching flag wins; the old two-state shape still works), a deliver quest's steps, the goal
 * tracker's side goal and the beaten trainers' lines (with the validator's list of trainers
 * that have no `after` of their own).
 */
import { describe, expect, it } from 'vitest';
import { sideQuest } from '../../../content/_lib/sideQuest';
import { emote, hallWon, react, townsfolkFor, walk } from '../../../content/_lib/townsfolk';
import type { FlagId, QuestId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { FlagState } from '../../../src/contracts/world';
import { type EventRuntime, type QuestDef, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { initialWorldState } from '../../../src/engine/world/travel';
import { regionPacks } from '../../../src/game/campaign/regions';
import { afterLine, campaignTrainerTriggers, placedTrainers } from '../../../src/game/campaign/trainers';
import { currentGoal, type GoalData, sideQuestStep } from '../../../src/game/story/goal';

function runtime(log: string[], items: Map<string, number>): EventRuntime {
  const target: Partial<EventRuntime> = {
    say: async (speaker, lines) => void log.push(`${speaker ?? ''}: ${lines.join(' ')}`),
    give: (id, n) => void items.set(id, (items.get(id) ?? 0) + n),
    take: (id, n) => {
      const have = items.get(id) ?? 0;
      if (have < n) return false;
      items.set(id, have - n);
      return true;
    },
    emote: async (actor, e) => void log.push(`emote ${actor} ${e}`),
    moveActor: async (actor, path) => void log.push(`walk ${actor} ${path.join(' ')}`),
    face: (actor, dir) => void log.push(`face ${actor} ${dir}`),
  };
  return new Proxy(target, {
    get: (t, k) => (t as Record<string, unknown>)[k as string] ?? (async () => undefined),
  }) as EventRuntime;
}

function engine(triggers: readonly unknown[], flags: FlagState = {}, quests: readonly unknown[] = []) {
  const log: string[] = [];
  const items = new Map<string, number>();
  const progress = {};
  const e = new ScriptEngine({
    runtime: runtime(log, items),
    flags,
    quests: progress,
    questDefs: quests as QuestDef[],
    triggers: triggers as TriggerDef[],
  });
  const talk = async (areaId: string, target: string) => {
    log.length = 0;
    e.interact(areaId, target);
    await e.idle();
    return [...log];
  };
  return { e, log, items, flags, progress: progress as Record<QuestId, number>, talk };
}

const T = townsfolkFor('tidewater');

describe('ordered reactions', () => {
  const folk = T.folk(
    'cradlewater',
    'gossip',
    'Gossip',
    react(
      { lines: [['Nothing ever happens here.']] },
      { flag: 'tidewater-guild-met', lines: [['You met Marsh? Brave.']] },
      { flag: hallWon('tidewater-stiltmoor'), emote: '!', lines: [['A crest already!']] },
      {
        flag: 'tidewater-story-done',
        act: [walk('gossip', ['left']), emote('gossip', '♪')],
        lines: [['The gates hold. Thank you.']],
      },
    ),
  );
  const cases: [FlagState, string[]][] = [
    [{}, ['Gossip: Nothing ever happens here.']],
    [{ ['tidewater-guild-met' as FlagId]: true }, ['Gossip: You met Marsh? Brave.']],
    [{ ['hall-tidewater-stiltmoor-won' as FlagId]: true }, ['emote gossip !', 'Gossip: A crest already!']],
    // The last matching step wins, whatever else holds.
    [
      { ['tidewater-guild-met' as FlagId]: true, ['hall-tidewater-stiltmoor-won' as FlagId]: true },
      ['emote gossip !', 'Gossip: A crest already!'],
    ],
    [
      { ['tidewater-guild-met' as FlagId]: true, ['tidewater-story-done' as FlagId]: true },
      ['walk gossip left', 'emote gossip ♪', 'Gossip: The gates hold. Thank you.'],
    ],
  ];
  for (const [flags, said] of cases)
    it(`says the right step for ${JSON.stringify(Object.keys(flags))}`, async () => {
      expect(await engine([folk], { ...flags }).talk('cradlewater', 'gossip')).toEqual(said);
    });

  it('keeps the old two-state shape and plain boxes working', async () => {
    const old = T.folk('cradlewater', 'fisher', 'Fisher', {
      flag: 'tidewater-story-done',
      before: [['Before.']],
      after: [['After.']],
    });
    const plain = T.folk('cradlewater', 'child', 'Child', [['One.'], ['Two.']]);
    expect(await engine([old]).talk('cradlewater', 'fisher')).toEqual(['Fisher: Before.']);
    expect(
      await engine([old], { ['tidewater-story-done' as FlagId]: true }).talk('cradlewater', 'fisher'),
    ).toEqual(['Fisher: After.']);
    expect(await engine([plain]).talk('cradlewater', 'child')).toEqual(['Child: One.', 'Child: Two.']);
  });

  it('only the first step may be the default', () => {
    expect(() => react({ lines: [['a']] }, { lines: [['b']] })).toThrow(/needs a flag/);
  });
});

describe('a gift gated on a crest', () => {
  it('waits for the crest, then gives once', async () => {
    const gift = T.gift('cradlewater', 'elder', 'Elder', {
      before: [['Win a crest and I have something for you.']],
      item: 'keen-orb',
      qty: 2,
      after: [['Use them well.']],
      when: hallWon('tidewater-stiltmoor'),
    });
    const t = engine([gift]);
    expect(await t.talk('cradlewater', 'elder')).toEqual([
      'Elder: Win a crest and I have something for you.',
    ]);
    expect(t.items.get('keen-orb')).toBeUndefined();
    t.e.setFlag('hall-tidewater-stiltmoor-won' as FlagId, true);
    await t.talk('cradlewater', 'elder');
    expect(t.items.get('keen-orb')).toBe(2);
    expect(await t.talk('cradlewater', 'elder')).toEqual(['Elder: Use them well.']);
    expect(t.items.get('keen-orb')).toBe(2);
  });
});

describe('a deliver quest', () => {
  const q = sideQuest('tidewater', {
    id: 'parcel',
    title: 'The parcel',
    giver: { area: 'cradlewater', npc: 'clerk', speaker: 'Clerk' },
    ask: [['Take this parcel to the porter.']],
    reminder: [['The porter is waiting.']],
    find: {
      kind: 'talk',
      area: 'stiltmoor',
      npc: 'porter',
      speaker: 'Porter',
      lines: [['My parcel! Tell the clerk thanks.']],
      otherwise: [['Busy day.']],
      deliver: 'tide-pearl',
      label: 'Take the parcel to the porter in Stiltmoor.',
    },
    returnLabel: 'Tell the clerk in Cradlewater.',
    thanks: [['Delivered? Here, for your trouble.']],
    reward: { item: 'keen-orb' },
    after: [['Thanks again.']],
  });

  it('runs ask → deliver → return → reward, advancing the quest each step', async () => {
    const t = engine(q.triggers, {}, [q.quest]);
    const id = q.quest.id as QuestId;
    expect(await t.talk('stiltmoor', 'porter')).toEqual(['Porter: Busy day.']);
    expect(await t.talk('cradlewater', 'clerk')).toEqual([
      'emote clerk !',
      'Clerk: Take this parcel to the porter.',
    ]);
    expect(t.items.get('tide-pearl')).toBe(1);
    expect(t.progress[id]).toBe(0);
    expect(await t.talk('cradlewater', 'clerk')).toEqual(['Clerk: The porter is waiting.']);
    expect(await t.talk('stiltmoor', 'porter')).toEqual(['Porter: My parcel! Tell the clerk thanks.']);
    expect(t.items.get('tide-pearl')).toBe(0);
    expect(t.progress[id]).toBe(1);
    expect(await t.talk('stiltmoor', 'porter')).toEqual(['Porter: Busy day.']);
    expect(await t.talk('cradlewater', 'clerk')).toEqual([
      'Clerk: Delivered? Here, for your trouble.',
      'Clerk: Thanks again.',
    ]);
    expect(t.items.get('keen-orb')).toBe(1);
    expect(t.progress[id]).toBe(2);
    expect(await t.talk('cradlewater', 'clerk')).toEqual(['Clerk: Thanks again.']);
    expect(t.items.get('keen-orb')).toBe(1);
  });

  it('shows its current step in the goal tracker as a side goal while it runs', () => {
    const world = { ...initialWorldState({ areaId: 'cradlewater' as never, x: 0, y: 0 }) };
    const data: GoalData = {
      regionName: () => 'Tidewater Delta',
      gateTo: () => undefined,
      areaName: (id) => id,
      halls: () => [{ id: 'h1', areaId: 'stiltmoor-hall', won: false }],
      venue: () => undefined,
      objectives: () => [],
      sideQuests: () => [q.quest],
    };
    const state = (stage: number | undefined) => ({
      flags: {},
      world: {
        ...world,
        activeRegion: 'tidewater' as const,
        quests: stage === undefined ? {} : { [q.quest.id]: stage },
      },
      hasPartner: true,
      here: 'tidewater' as const,
    });
    expect(sideQuestStep(state(undefined) as never, data, 'tidewater')).toBeUndefined();
    expect(sideQuestStep(state(0) as never, data, 'tidewater')).toBe(
      'Take the parcel to the porter in Stiltmoor.',
    );
    expect(sideQuestStep(state(2) as never, data, 'tidewater')).toBeUndefined();
    const goal = currentGoal(state(1) as never, data);
    expect(goal.side).toBe('Side goal (quest): Tell the clerk in Cradlewater.');
    expect(goal.detail).toBe(goal.side);
    expect(currentGoal(state(2) as never, data).side).toBeUndefined();
  });
});

describe('beaten trainers', () => {
  const GENERIC = 'You beat me fair. Good luck out there.';

  it('say their own after line, else their defeat line; a hall master points to the next place', () => {
    expect(afterLine({ id: 'x' as never, defeat: ['Well fought.'], after: ['See you at the hall.'] })).toBe(
      'See you at the hall.',
    );
    expect(afterLine({ id: 'x' as never, defeat: ['Well fought.'] })).toBe('Well fought.');
    for (const pack of regionPacks().values()) {
      const order = pack.def.hallIds.map(String);
      pack.halls.forEach((h) => {
        const master = pack.trainers.find((t) => t.id === h.hallMasterId);
        if (!master || master.after) return;
        const line = afterLine(master);
        const i = order.indexOf(String(h.id));
        if (i >= 0 && i < order.length - 1) expect(line, String(h.id)).toMatch(/The next hall is [A-Z]/);
        else if (i === order.length - 1) expect(line, String(h.id)).toMatch(/championship at [A-Z]/);
      });
    }
  });

  it('never fall back to the generic line', () => {
    const lines = JSON.stringify(campaignTrainerTriggers());
    expect(lines).not.toContain(GENERIC);
    expect(lines).not.toContain('The next hall is waiting.');
  });

  it('validator: lists the placed trainers with no after line of their own (a warning)', () => {
    const missing = new Map<string, string[]>();
    for (const t of placedTrainers())
      if (!t.def.after || t.def.after.length === 0)
        missing.set(t.region, [...(missing.get(t.region) ?? []), String(t.def.id)]);
    const total = [...missing.values()].reduce((n, l) => n + l.length, 0);
    if (total > 0)
      console.warn(
        `[npc-core] ${total} placed trainers have no \`after\` line (they repeat their defeat line):\n${[
          ...missing,
        ]
          .map(([r, ids]) => `  ${r} (${ids.length}): ${ids.join(', ')}`)
          .join('\n')}`,
      );
    // A warning only: every trainer still says its own defeat line (checked above).
    expect(total).toBeGreaterThanOrEqual(0);
  });
});

/** Every command of a script, branches included. */
function cmds(script: readonly EventCmd[]): EventCmd[] {
  return script.flatMap((c) => [
    c,
    ...cmds((c.then as EventCmd[]) ?? []),
    ...cmds((c.else as EventCmd[]) ?? []),
  ]);
}

describe('region scripts', () => {
  it('every side quest a region exports names a giver trigger and real stages', () => {
    for (const pack of regionPacks().values())
      for (const q of pack.quests) {
        expect(q.id.startsWith(`${pack.id}-`), q.id).toBe(true);
        expect(q.stages.length).toBeGreaterThanOrEqual(2);
        const starts = pack.triggers.filter((t) =>
          cmds(t.script as EventCmd[]).some((c) => c.cmd === 'quest' && c.quest === q.id),
        );
        expect(starts.length, q.id).toBe(1);
      }
  });
});
