import { describe, expect, it } from 'vitest';
import type { FlagId, QuestId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import { type AreaSource, compileAreaOrThrow } from '../world/format';
import {
  CORE_COMMANDS,
  type EventRuntime,
  eventCountFlag,
  inSight,
  type QuestDef,
  type QuestProgress,
  resolveLocals,
  ScriptEngine,
  type ScriptEngineOptions,
  ScriptError,
  type TriggerDef,
  triggerDoneFlag,
} from './index';

/** A fake runtime: records every call; answers come from the queues. */
function fake() {
  const calls: unknown[][] = [];
  const answers = {
    choose: [] as number[],
    battle: [] as ('won' | 'lost')[],
    wild: [] as string[],
    take: [] as boolean[],
  };
  const gates: { release: () => void }[] = [];
  const rec =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push([name, ...args]);
    };
  const runtime: EventRuntime = {
    say: async (...a) => void calls.push(['say', ...a]),
    choose: async (...a) => {
      calls.push(['choose', ...a]);
      return answers.choose.shift() ?? 0;
    },
    battle: async (req) => {
      calls.push(['battle', req]);
      return answers.battle.shift() ?? 'won';
    },
    wildBattle: async (req) => {
      calls.push(['wildBattle', req]);
      return (answers.wild.shift() ?? 'won') as 'won';
    },
    give: rec('give'),
    take: (...a) => {
      calls.push(['take', ...a]);
      return answers.take.shift() ?? true;
    },
    moveActor: async (...a) => void calls.push(['moveActor', ...a]),
    face: rec('face'),
    camera: async (...a) => void calls.push(['camera', ...a]),
    fade: async (...a) => void calls.push(['fade', ...a]),
    wait: (ms) =>
      new Promise<void>((resolve) => {
        calls.push(['wait', ms]);
        gates.push({ release: resolve });
      }),
    emote: async (...a) => void calls.push(['emote', ...a]),
    music: rec('music'),
    sfx: rec('sfx'),
    warp: async (...a) => void calls.push(['warp', ...a]),
    setRespawn: rec('setRespawn'),
    heal: async () => void calls.push(['heal']),
    shop: async (...a) => void calls.push(['shop', ...a]),
    cutscene: async (...a) => void calls.push(['cutscene', ...a]),
    emit: rec('emit'),
  };
  return { runtime, calls, answers, gates };
}

function engine(extra: Partial<ScriptEngineOptions> = {}) {
  const f = fake();
  const flags: FlagState = {};
  const quests: QuestProgress = {};
  const saves: number[] = [];
  const stages: { questId: QuestId; stage: number }[] = [];
  const e = new ScriptEngine({
    runtime: f.runtime,
    flags,
    quests,
    save: () => void saves.push(saves.length),
    listeners: { questStage: (s) => stages.push(s) },
    ...extra,
  });
  // Tests index flags by plain strings.
  return { e, ...f, flags: flags as Record<string, boolean | number | undefined>, quests, saves, stages };
}

/** An `if` command (built with shorthand properties, as the story's `cmd.if` does). */
function ifCmd(when: string, then: EventCmd[], otherwise: EventCmd[]): EventCmd {
  return { cmd: 'if', when, then, else: otherwise };
}

const TW = { region: 'tidewater' as const };
const run = (e: ScriptEngine, s: EventCmd[]) => e.run(s, TW);

describe('each command against a fake runtime', () => {
  it('say', async () => {
    const t = engine();
    await run(t.e, [
      { cmd: 'say', speaker: 'Ferryman', lines: ['All aboard.'] },
      { cmd: 'say', text: 'Hm.' },
    ]);
    expect(t.calls).toEqual([
      ['say', 'Ferryman', ['All aboard.']],
      ['say', undefined, ['Hm.']],
    ]);
  });

  it('choose runs the chosen branch and can store the choice', async () => {
    const t = engine();
    t.answers.choose.push(1);
    await run(t.e, [
      {
        cmd: 'choose',
        lines: ['Ride?'],
        options: ['Yes', 'No'],
        var: 'ride-answer',
        branches: [[{ cmd: 'sfx', id: 'yes' }], [{ cmd: 'sfx', id: 'no' }]],
      },
    ]);
    expect(t.calls).toEqual([
      ['choose', undefined, ['Ride?'], ['Yes', 'No']],
      ['sfx', 'no'],
    ]);
    expect(t.flags['tidewater-ride-answer']).toBe(1);
  });

  it('battle: win runs `win`; a loss with no `lose` aborts', async () => {
    const t = engine();
    t.answers.battle.push('won', 'lost');
    expect(
      await run(t.e, [
        { cmd: 'battle', trainer: 'reed-scout', win: [{ cmd: 'setFlag', flag: 'beat-scout' }] },
      ]),
    ).toBe('done');
    expect(t.flags['beat-scout']).toBe(true);
    expect(
      await run(t.e, [{ cmd: 'battle', trainer: 'reed-guard', format: 'doubles' }, { cmd: 'heal' }]),
    ).toBe('aborted');
    expect(t.calls).toEqual([
      ['battle', { trainerId: 'reed-scout', kind: 'trainer', format: 'singles' }],
      ['battle', { trainerId: 'reed-guard', kind: 'trainer', format: 'doubles' }],
    ]);
  });

  it('battle: a set piece passes its rules preset and partner (track ENDGAME)', async () => {
    const t = engine();
    expect(
      await run(t.e, [
        { cmd: 'battle', trainer: 'warden', kind: 'story', preset: 'story-survive' },
        {
          cmd: 'battle',
          trainer: 'pair',
          kind: 'story',
          format: 'doubles',
          preset: 'story-guard-ally',
          ally: 'friend',
        },
      ]),
    ).toBe('done');
    expect(t.calls).toEqual([
      ['battle', { trainerId: 'warden', kind: 'story', format: 'singles', preset: 'story-survive' }],
      [
        'battle',
        {
          trainerId: 'pair',
          kind: 'story',
          format: 'doubles',
          preset: 'story-guard-ally',
          allyTrainerId: 'friend',
        },
      ],
    ]);
  });

  it('battle: a loss with `lose` runs it and goes on', async () => {
    const t = engine();
    t.answers.battle.push('lost');
    expect(
      await run(t.e, [
        { cmd: 'battle', trainer: 'rival-a', kind: 'rival', lose: [{ cmd: 'sfx', id: 'sad' }] },
        { cmd: 'sfx', id: 'after' },
      ]),
    ).toBe('done');
    expect(t.calls.slice(1)).toEqual([
      ['sfx', 'sad'],
      ['sfx', 'after'],
    ]);
  });

  it('wildBattle branches on the outcome', async () => {
    const t = engine();
    t.answers.wild.push('caught');
    await run(t.e, [
      {
        cmd: 'wildBattle',
        form: 'reed-pup',
        level: 12,
        caught: [{ cmd: 'sfx', id: 'caught' }],
        win: [{ cmd: 'sfx', id: 'won' }],
      },
    ]);
    expect(t.calls).toEqual([
      ['wildBattle', { formId: 'reed-pup', level: 12 }],
      ['sfx', 'caught'],
    ]);
  });

  it('give and take (a failed take runs `else` and ends the script)', async () => {
    const t = engine();
    t.answers.take.push(true, false);
    const out = await run(t.e, [
      { cmd: 'give', item: 'tide-pearl', count: 2 },
      { cmd: 'take', item: 'tide-pearl' },
      { cmd: 'take', item: 'ferry-pass', else: [{ cmd: 'say', text: 'You need a pass.' }] },
      { cmd: 'heal' },
    ]);
    expect(out).toBe('aborted');
    expect(t.calls).toEqual([
      ['give', 'tide-pearl', 2],
      ['take', 'tide-pearl', 1],
      ['take', 'ferry-pass', 1],
      ['say', undefined, ['You need a pass.']],
    ]);
  });

  it('setFlag and clearFlag', async () => {
    const t = engine();
    await run(t.e, [
      { cmd: 'setFlag', flag: 'met-ferryman' },
      { cmd: 'setFlag', flag: 'ferry-fare', value: 3 },
      { cmd: 'setFlag', flag: 'gone' },
      { cmd: 'clearFlag', flag: 'gone' },
    ]);
    expect(t.flags).toEqual({ 'met-ferryman': true, 'ferry-fare': 3 });
  });

  it('var: region-namespaced names and explicit flags', async () => {
    const t = engine();
    await run(t.e, [
      { cmd: 'var', name: 'trips', set: 0 },
      { cmd: 'var', name: 'trips', add: 2 },
      { cmd: 'var', flag: 'global-count', add: 1 },
    ]);
    await t.e.run([{ cmd: 'var', name: 'trips', add: 5 }], { region: 'fjord' });
    expect(t.flags).toEqual({ 'tidewater-trips': 2, 'global-count': 1, 'fjord-trips': 5 });
  });

  it('if / else, with $locals', async () => {
    const t = engine();
    t.flags['tidewater-trips'] = 3;
    await run(t.e, [
      ifCmd('$trips >= 3 && !banned', [{ cmd: 'sfx', id: 'a' }], [{ cmd: 'sfx', id: 'b' }]),
      ifCmd('$trips > 3', [{ cmd: 'sfx', id: 'c' }], [{ cmd: 'sfx', id: 'd' }]),
    ]);
    expect(t.calls).toEqual([
      ['sfx', 'a'],
      ['sfx', 'd'],
    ]);
    expect(resolveLocals('$a-b || c', 'hub')).toBe('hub-a-b || c');
  });

  it('moveActor, face, camera, fade, emote', async () => {
    const t = engine();
    await run(t.e, [
      { cmd: 'moveActor', actor: 'ferryman', path: ['up', 'up', 'left'] },
      { cmd: 'face', actor: 'player', dir: 'left' },
      { cmd: 'camera', actor: 'ferryman' },
      { cmd: 'camera', reset: true, ms: 0 },
      { cmd: 'fade', to: 'out' },
      { cmd: 'fade', to: 'in', ms: 100 },
      { cmd: 'emote', actor: 'ferryman', emote: 'surprise' },
    ]);
    expect(t.calls).toEqual([
      ['moveActor', 'ferryman', ['up', 'up', 'left']],
      ['face', 'player', 'left'],
      ['camera', { ms: 400, actor: 'ferryman' }],
      ['camera', { ms: 0, reset: true }],
      ['fade', 'out', 300],
      ['fade', 'in', 100],
      ['emote', 'ferryman', 'surprise'],
    ]);
  });

  it('wait', async () => {
    const t = engine();
    const p = run(t.e, [
      { cmd: 'wait', ms: 500 },
      { cmd: 'sfx', id: 'after' },
    ]);
    await Promise.resolve();
    expect(t.calls).toEqual([['wait', 500]]);
    t.gates.shift()?.release();
    await p;
    expect(t.calls).toEqual([
      ['wait', 500],
      ['sfx', 'after'],
    ]);
  });

  it('music, sfx, warp, setRespawn, heal, shop, cutscene', async () => {
    const t = engine();
    await run(t.e, [
      { cmd: 'music', track: 'delta-theme' },
      { cmd: 'music', track: null },
      { cmd: 'sfx', id: 'bell' },
      { cmd: 'warp', area: 'fx-lane', x: 3, y: 4, facing: 'down' },
      { cmd: 'setRespawn', area: 'fx-meadow' },
      { cmd: 'heal' },
      { cmd: 'shop', shop: 'reed-market' },
      { cmd: 'cutscene', id: 'tide-rise' },
    ]);
    expect(t.calls).toEqual([
      ['music', 'delta-theme'],
      ['music', null],
      ['sfx', 'bell'],
      ['warp', { areaId: 'fx-lane', x: 3, y: 4, facing: 'down' }],
      ['setRespawn', 'fx-meadow'],
      ['heal'],
      ['shop', 'reed-market'],
      ['cutscene', 'tide-rise'],
    ]);
  });

  it('quest: start, advance and set a stage', async () => {
    const t = engine();
    await run(t.e, [{ cmd: 'quest', quest: 'lost-net' }]);
    expect(t.quests['lost-net' as QuestId]).toBe(0);
    await run(t.e, [{ cmd: 'quest', quest: 'lost-net', advance: true }]);
    await run(t.e, [{ cmd: 'quest', quest: 'lost-net', stage: 4 }]);
    expect(t.stages.map((s) => s.stage)).toEqual([0, 1, 4]);
  });

  it('emit counts the event and tells the runtime', async () => {
    const t = engine();
    await run(t.e, [
      { cmd: 'emit', event: 'ferry-ride', data: { to: 'isle' } },
      { cmd: 'emit', event: 'ferry-ride' },
    ]);
    expect(t.flags[eventCountFlag('ferry-ride')]).toBe(2);
    expect(t.calls).toEqual([
      ['emit', 'ferry-ride', { to: 'isle' }],
      ['emit', 'ferry-ride', undefined],
    ]);
  });

  it('namespaced commands registered by other areas', async () => {
    const t = engine();
    const seen: unknown[] = [];
    t.e.registerCommand('story.clue', (c, api) => {
      seen.push([c.clue, api.scope.region]);
      api.setFlag(`clue-${c.clue}` as FlagId, true);
    });
    t.e.registerCommand('story.halt', () => 'abort');
    expect(
      await run(t.e, [{ cmd: 'story.clue', clue: 'torn-map' }, { cmd: 'story.halt' }, { cmd: 'heal' }]),
    ).toBe('aborted');
    expect(seen).toEqual([['torn-map', 'tidewater']]);
    expect(t.flags['clue-torn-map']).toBe(true);
    expect(() => t.e.registerCommand('clue', () => undefined)).toThrow(/namespaced/);
    expect(() => t.e.registerCommand('story.clue', () => undefined)).toThrow(/twice/);
  });

  it('covers every core command and rejects unknown ones', async () => {
    expect(CORE_COMMANDS).toHaveLength(25);
    const t = engine();
    await expect(run(t.e, [{ cmd: 'teleport' }])).rejects.toThrow(ScriptError);
    await expect(run(t.e, [{ cmd: 'give', item: 'Bad Id' }])).rejects.toThrow(/content id/);
  });
});

describe('saving', () => {
  it('saves at once when no script runs', () => {
    const t = engine();
    expect(t.e.requestSave()).toBe('now');
    expect(t.saves).toHaveLength(1);
  });

  it('defers a save requested mid-script to the end of the script', async () => {
    const t = engine();
    const p = run(t.e, [
      { cmd: 'wait', ms: 100 },
      { cmd: 'setFlag', flag: 'done' },
    ]);
    await Promise.resolve();
    expect(t.e.running).toBe(true);
    expect(t.e.requestSave()).toBe('deferred');
    expect(t.e.requestSave()).toBe('deferred');
    expect(t.saves).toHaveLength(0);
    t.gates.shift()?.release();
    await p;
    await t.e.idle();
    expect(t.saves).toHaveLength(1);
    expect(t.e.running).toBe(false);
  });

  it('waits for queued scripts too', async () => {
    const t = engine();
    const a = run(t.e, [{ cmd: 'wait', ms: 1 }]);
    const b = run(t.e, [{ cmd: 'wait', ms: 2 }]);
    t.e.requestSave();
    await Promise.resolve();
    t.gates.shift()?.release();
    await a;
    await Promise.resolve();
    expect(t.saves).toHaveLength(0);
    await new Promise((r) => setTimeout(r, 0));
    t.gates.shift()?.release();
    await b;
    await t.e.idle();
    expect(t.saves).toHaveLength(1);
  });
});

describe('quests', () => {
  const NET: QuestDef = {
    id: 'lost-net' as QuestId,
    region: 'tidewater',
    startWhen: { flag: 'met-fisher' },
    stages: [
      { label: 'Find three floats', objective: { event: 'float-found', count: 3 } },
      { label: 'Mend the net', objective: { var: 'knots', atLeast: 2 } },
      { label: 'Return it', objective: { flag: 'net-returned' } },
    ],
  };

  it('start and advance from flags, events and variables', async () => {
    const t = engine({ questDefs: [NET] });
    t.e.emit('float-found');
    expect(t.quests['lost-net' as QuestId]).toBeUndefined();
    await run(t.e, [{ cmd: 'setFlag', flag: 'met-fisher' }]);
    expect(t.quests['lost-net' as QuestId]).toBe(0);
    t.e.emit('float-found');
    t.e.emit('float-found');
    expect(t.quests['lost-net' as QuestId]).toBe(1);
    await run(t.e, [
      { cmd: 'var', name: 'knots', add: 1 },
      { cmd: 'var', name: 'knots', add: 1 },
    ]);
    expect(t.quests['lost-net' as QuestId]).toBe(2);
    t.e.setFlag('net-returned' as FlagId, true);
    expect(t.quests['lost-net' as QuestId]).toBe(3);
    expect(t.stages).toEqual([0, 1, 2, 3].map((stage) => ({ questId: 'lost-net', stage })));
  });
});

describe('triggers', () => {
  const sayT = (id: string, on: TriggerDef, text: string): TriggerDef => ({
    ...on,
    id,
    script: [{ cmd: 'say', text }],
  });

  it('onInteract, onEnterTile, onEnterArea with guards and once', async () => {
    const triggers: TriggerDef[] = [
      sayT(
        't-sign',
        { on: 'interact', areaId: 'a', target: 'sign-1', id: '', region: 'tidewater', script: [] },
        'sign',
      ),
      {
        ...sayT(
          't-tile',
          { on: 'enterTile', areaId: 'a', rect: [2, 2, 2, 1], id: '', region: 'tidewater', script: [] },
          'tile',
        ),
        once: true,
      },
      {
        ...sayT('t-area', { on: 'enterArea', areaId: 'b', id: '', region: 'tidewater', script: [] }, 'area'),
        when: 'has-pass',
      },
    ];
    const t = engine({ triggers });
    expect(t.e.interact('a', 'sign-1')).toBe(1);
    expect(t.e.interact('a', 'sign-2')).toBe(0);
    expect(t.e.enterTile('a', 3, 2)).toBe(1);
    expect(t.e.enterTile('a', 3, 2)).toBe(0);
    expect(t.flags[triggerDoneFlag('t-tile')]).toBe(true);
    expect(t.e.enterArea('b')).toBe(0);
    t.flags['has-pass'] = true;
    expect(t.e.enterArea('b')).toBe(1);
    await t.e.idle();
    expect(t.calls.map((c) => (c[2] as string[])[0])).toEqual(['sign', 'tile', 'area']);
  });

  it('onFlag fires on the edge; onEvent on the count', async () => {
    const triggers: TriggerDef[] = [
      { id: 'f', on: 'flag', expr: 'bell-rung', region: 'tidewater', script: [{ cmd: 'sfx', id: 'flag' }] },
      {
        id: 'e',
        on: 'event',
        event: 'gull-fed',
        count: 2,
        region: 'tidewater',
        script: [{ cmd: 'sfx', id: 'ev' }],
      },
    ];
    const t = engine({ triggers });
    await run(t.e, [
      { cmd: 'setFlag', flag: 'bell-rung' },
      { cmd: 'setFlag', flag: 'bell-rung', value: 2 },
    ]);
    t.e.emit('gull-fed');
    t.e.emit('gull-fed');
    t.e.emit('gull-fed');
    await t.e.idle();
    expect(t.calls.filter((c) => c[0] === 'sfx')).toEqual([
      ['sfx', 'flag'],
      ['sfx', 'ev'],
    ]);
  });

  it('onSight sees along the facing until a wall', async () => {
    const src: AreaSource = {
      id: 'sight-lab',
      regionId: 'tidewater',
      kind: 'route',
      name: 'Sight',
      climate: 'plains',
      legend: { '.': { tile: 'g' }, '#': { tile: 'w', flags: ['SOLID'] } },
      ground: ['......', '...#..'],
    };
    const area = compileAreaOrThrow(src);
    const guard = { x: 0, y: 0, facing: 'right' as const };
    expect(inSight(area, guard, { x: 4, y: 0 }, 4)).toBe(true);
    expect(inSight(area, guard, { x: 5, y: 0 }, 4)).toBe(false);
    expect(inSight(area, { x: 0, y: 1, facing: 'right' }, { x: 4, y: 1 }, 5)).toBe(false);
    expect(inSight(area, guard, { x: 3, y: 0 }, 4, (x) => x === 2)).toBe(false);
    const t = engine({
      triggers: [
        {
          id: 's',
          on: 'sight',
          areaId: 'sight-lab',
          actor: 'guard',
          range: 4,
          region: 'tidewater',
          once: true,
          script: [],
        },
      ],
    });
    expect(t.e.sight(area, { x: 3, y: 0 }, () => guard)).toBe(1);
    expect(t.e.sight(area, { x: 3, y: 0 }, () => guard)).toBe(0);
  });

  it('a trigger fired while a script runs waits its turn', async () => {
    const t = engine({
      triggers: [
        {
          id: 'x',
          on: 'interact',
          areaId: 'a',
          target: 'b',
          region: 'hub',
          script: [{ cmd: 'sfx', id: 'second' }],
        },
      ],
    });
    const p = run(t.e, [
      { cmd: 'wait', ms: 5 },
      { cmd: 'sfx', id: 'first' },
    ]);
    t.e.interact('a', 'b');
    await Promise.resolve();
    t.gates.shift()?.release();
    await p;
    await t.e.idle();
    expect(t.calls.filter((c) => c[0] === 'sfx').map((c) => c[1])).toEqual(['first', 'second']);
  });
});
