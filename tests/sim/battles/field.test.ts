/** Weather, terrain and side conditions (combat draft §3.6). */
import { describe, expect, it } from 'vitest';
import type { BattleAgent, SideView } from '../../../src/contracts/battle';
import { FIELD_WEATHERS } from '../../../src/contracts/world';
import { WEATHER_FROM_FIELD, WEATHER_TO_FIELD } from '../../../src/engine/battle/field';
import { always, type FxMove, fk, fxRun, fxSetup, idle, scripted, wall } from './helpers/effects';
import { ofKind } from './helpers/fixtures';

const uid = (e: Record<string, unknown>) => (e.who as { uid: string }).uid;

/** Records the field view at each turn start, then plays `inner`. */
function watching(inner: BattleAgent, seen: SideView['field'][]): BattleAgent {
  return {
    ...inner,
    chooseTurn: (view, req, rng) => {
      seen.push(structuredClone(view.field));
      return inner.chooseTurn(view, req, rng);
    },
  };
}

/** Damage of one hit of `move` from a level-50 user on a wall, in the given field. */
function oneHit(move: FxMove, env: Parameters<typeof fxSetup>[2] = {}, user = {}, target = {}) {
  const s = fxSetup([fk('a', { moves: [move], ...user })], [wall('t', target)], {
    rules: { turnLimit: 1 },
    ...env,
  });
  return ofKind(fxRun(s, [always('a', move), idle()]).events, 'damage')[0]?.amount as number;
}

describe('weather', () => {
  it('maps every FieldWeather one to one', () => {
    expect(WEATHER_FROM_FIELD).toEqual({
      clear: 'none',
      rain: 'rain',
      storm: 'storm',
      heat: 'sun',
      sandstorm: 'sandstorm',
      snow: 'snow',
      fog: 'fog',
      wind: 'gale',
      starfall: 'starfall',
    });
    for (const w of FIELD_WEATHERS) expect(WEATHER_TO_FIELD[WEATHER_FROM_FIELD[w]]).toBe(w);
  });

  it('the ambient weather resumes after a 5-turn override', () => {
    const seen: SideView['field'][] = [];
    const s = fxSetup([fk('a', { moves: ['sunCall'] })], [wall('t')], {
      environment: { weather: 'rain' },
      rules: { turnLimit: 7 },
    });
    const { events } = fxRun(s, [watching(scripted('a', [['sunCall']]), seen), idle()]);
    expect(seen.map((f) => f.weather)).toEqual(['rain', 'heat', 'heat', 'heat', 'heat', 'rain', 'rain']);
    expect(ofKind(events, 'weather')).toEqual([
      { kind: 'weather', weather: 'sun', turns: 5 },
      { kind: 'weather', weather: 'rain', turns: null },
    ]);
  });

  it('rain: water ×1.5, fire ×0.5; heat (sun): the reverse', () => {
    const rain = { environment: { weather: 'rain' as const } };
    const sun = { environment: { weather: 'heat' as const } };
    expect(Math.abs(oneHit('douse', rain) - oneHit('douse') * 1.5)).toBeLessThanOrEqual(1);
    expect(Math.abs(oneHit('sear', rain) - oneHit('sear') * 0.5)).toBeLessThanOrEqual(1);
    expect(Math.abs(oneHit('sear', sun) - oneHit('sear') * 1.5)).toBeLessThanOrEqual(1);
    expect(Math.abs(oneHit('douse', sun) - oneHit('douse') * 0.5)).toBeLessThanOrEqual(1);
  });

  it('storm: electric moves never miss', () => {
    expect(oneHit('bolt')).toBeUndefined();
    expect(oneHit('bolt', { environment: { weather: 'storm' } })).toBeGreaterThan(0);
  });

  it('sandstorm: 1/16 chip to all but Rock, Terra and Metal', () => {
    const s = fxSetup([wall('n'), wall('r', { types: ['rock'] })], [wall('m', { types: ['metal'] })], {
      format: 'doubles',
      environment: { weather: 'sandstorm' },
      rules: { turnLimit: 1 },
    });
    const { events } = fxRun(s, [idle('a'), idle('b')]);
    expect(ofKind(events, 'effectDamage').map((e) => [uid(e), e.amount])).toEqual([['n', 6250]]);
  });

  it('wind (gale): Air types gain Speed ×1.2', () => {
    const first = (weather: 'clear' | 'wind') => {
      const s = fxSetup(
        [fk('air', { types: ['air'], stats: { spe: 100, hp: 9999 } })],
        [fk('fast', { stats: { spe: 110, hp: 9999 } })],
        {
          environment: { weather },
          rules: { turnLimit: 1 },
        },
      );
      return uid(ofKind(fxRun(s, [always('a', 'tap'), always('b', 'tap')]).events, 'move')[0] ?? {});
    };
    expect(first('clear')).toBe('fast');
    expect(first('wind')).toBe('air');
  });
});

describe('terrain and grounded checks', () => {
  it('overgrowth heals grounded Kindrels only (not Air types, not airborne talents)', () => {
    const hurt = (u: string, more = {}) => fk(u, { hp: 10, ...more });
    const s = fxSetup(
      [hurt('g'), hurt('air', { types: ['air'] })],
      [hurt('float', { talents: [[{ kind: 'airborne' }]] })],
      {
        format: 'doubles',
        environment: { terrain: 'overgrowth' },
        rules: { turnLimit: 1 },
      },
    );
    const { events } = fxRun(s, [idle('a'), idle('b')]);
    expect(ofKind(events, 'heal').map(uid)).toEqual(['g']);
  });

  it('overgrowth boosts grass moves from a grounded attacker ×1.3', () => {
    const terrain = { environment: { terrain: 'overgrowth' as const } };
    expect(Math.abs(oneHit('vine', terrain) - oneHit('vine') * 1.3)).toBeLessThanOrEqual(1);
    expect(oneHit('vine', terrain, { types: ['air'] })).toBe(oneHit('vine', {}, { types: ['air'] }));
  });

  it('mindfield: priority moves fail against grounded targets only', () => {
    const field = { environment: { terrain: 'mindfield' as const } };
    expect(oneHit('dash', field)).toBeUndefined();
    expect(oneHit('dash', field, {}, { types: ['air'] })).toBeGreaterThan(0);
    expect(oneHit('tap', field)).toBeGreaterThan(0);
  });

  it('mist blocks new major statuses on grounded targets; charged blocks only sleep', () => {
    const fail = (terrain: 'mist' | 'charged', move: 'burnIt' | 'sleepIt', types?: ['air']) => {
      const s = fxSetup([fk('a', { moves: [move] })], [wall('t', types ? { types } : {})], {
        environment: { terrain },
        rules: { turnLimit: 1 },
      });
      return ofKind(fxRun(s, [always('a', move), idle()]).events, 'statusFail')[0]?.reason;
    };
    expect(fail('mist', 'burnIt')).toBe('terrain');
    expect(fail('mist', 'burnIt', ['air'])).toBeUndefined();
    expect(fail('charged', 'sleepIt')).toBe('terrain');
    expect(fail('charged', 'burnIt')).toBeUndefined();
  });

  it('a move-set terrain lasts 5 turns, then the ambient terrain returns', () => {
    const seen: SideView['field'][] = [];
    const s = fxSetup([fk('a', { moves: ['grove'] })], [wall('t')], {
      environment: { terrain: 'shallows' },
      rules: { turnLimit: 7 },
    });
    fxRun(s, [watching(scripted('a', [['grove']]), seen), idle()]);
    expect(seen.map((f) => f.terrain)).toEqual([
      'shallows',
      'overgrowth',
      'overgrowth',
      'overgrowth',
      'overgrowth',
      'shallows',
      'shallows',
    ]);
  });
});

describe('side conditions', () => {
  it('barrier: physical hits ×0.5 in singles for 5 turns', () => {
    const s = fxSetup([fk('a', { moves: ['tap'] })], [wall('t', { moves: ['barrier'] })], {
      rules: { turnLimit: 7 },
    });
    const seen: SideView['field'][] = [];
    const { events } = fxRun(s, [always('a', 'tap'), watching(scripted('b', [['barrier']]), seen)]);
    expect(seen.map((f) => f.sideConditions[1].barrier)).toEqual([
      undefined,
      4,
      3,
      2,
      1,
      undefined,
      undefined,
    ]);
    const dmg = ofKind(events, 'damage').map((e) => e.amount as number);
    // The barrier goes up after the faster attacker's first hit (same Speed: either order), so
    // compare turns 2–5 with turn 6.
    for (const d of dmg.slice(1, 5)) expect(d).toBeLessThan((dmg[6] as number) * 0.6);
    expect(ofKind(events, 'sideConditionEnd')).toMatchObject([{ side: 1, condition: 'barrier' }]);
  });

  it('barrier: ×2/3 in doubles', () => {
    const run = (withBarrier: boolean) => {
      const s = fxSetup(
        [fk('a', { moves: ['tap'], stats: { spe: 1 } }), fk('a2')],
        [wall('t', { moves: ['barrier'] }), wall('t2')],
        {
          format: 'doubles',
          rules: { turnLimit: 1 },
        },
      );
      return ofKind(
        fxRun(s, [scripted('a', [['tap'], ['rest']]), scripted('b', [[withBarrier ? 'barrier' : 'rest']])])
          .events,
        'damage',
      )[0]?.amount as number;
    };
    expect(Math.abs(run(true) - (run(false) * 2) / 3)).toBeLessThanOrEqual(1);
  });

  it('following wind doubles Speed for 4 turns', () => {
    const s = fxSetup(
      [fk('slow', { moves: ['breeze', 'tap'], stats: { spe: 60, hp: 9999 } })],
      [fk('fast', { stats: { spe: 100, hp: 9999 } })],
      {
        rules: { turnLimit: 6 },
      },
    );
    const { events } = fxRun(s, [
      scripted('a', [['breeze', 'tap', 'tap', 'tap', 'tap', 'tap']]),
      always('b', 'tap'),
    ]);
    const firstPerTurn: string[] = [];
    let turn = 0;
    for (const e of events) {
      if (e.kind === 'turnStart') turn = e.turn as number;
      if (e.kind === 'move' && firstPerTurn.length < turn)
        firstPerTurn.push(uid(e as Record<string, unknown>));
    }
    expect(firstPerTurn).toEqual(['fast', 'slow', 'slow', 'slow', 'fast', 'fast']);
  });

  it('shards: max HP × Rock effectiveness / 8 on entry', () => {
    const s = fxSetup(
      [fk('a', { moves: ['scatter'] })],
      [wall('t'), wall('f', { types: ['fire'] }), wall('m', { types: ['metal'] })],
      {
        rules: { turnLimit: 3 },
      },
    );
    const { events } = fxRun(s, [scripted('a', [['scatter']]), scripted('b', [['rest', 1, 2]])]);
    expect(ofKind(events, 'effectDamage').map((e) => [uid(e), e.cause, e.amount])).toEqual([
      ['f', 'shards', 25000],
      ['m', 'shards', 6250],
    ]);
  });

  it('caltrops: up to 3 layers (1/8, 1/6, 1/4), grounded only', () => {
    const s = fxSetup(
      [fk('a', { moves: ['tacks'] })],
      [wall('t'), wall('air', { types: ['air'] }), wall('g')],
      { rules: { turnLimit: 6 } },
    );
    const { events } = fxRun(s, [
      scripted('a', [['tacks', 'tacks', 'tacks', 'tacks']]),
      scripted('b', [['rest', 'rest', 'rest', 'rest', 1, 2]]),
    ]);
    expect(ofKind(events, 'sideCondition').map((e) => e.layers)).toEqual([1, 2, 3]);
    expect(ofKind(events, 'sideConditionFail')).toHaveLength(1);
    expect(ofKind(events, 'effectDamage').map((e) => [uid(e), e.amount])).toEqual([['g', 25000]]);
  });

  it('environment hazards lie on both sides from the start', () => {
    const s = fxSetup([wall('a')], [wall('b')], {
      environment: { hazards: [{ kind: 'sideCondition', condition: 'caltrops', side: 'foe' }] },
      rules: { turnLimit: 1 },
    });
    const { events } = fxRun(s, [idle('a'), idle('b')]);
    expect(ofKind(events, 'effectDamage').map(uid)).toEqual(['a', 'b']);
  });
});

describe('entry hazards at the start', () => {
  it('a lead knocked out by an environment hazard is replaced before turn 1, or ends the battle', () => {
    const hazards = [{ kind: 'sideCondition', condition: 'shards', side: 'foe' }];
    const frail = (u: string) => fk(u, { hp: 1 });
    const s = fxSetup([frail('a1'), wall('a2')], [wall('b')], {
      environment: { hazards },
      rules: { turnLimit: 1 },
    });
    const { result } = fxRun(s, [idle('a'), idle('b')]);
    expect(result.replacementLog).toEqual([{ turn: 0, side: 0, slot: 0, rosterIndex: 1 }]);
    const lone = fxSetup([frail('a1')], [wall('b')], { environment: { hazards } });
    const out = fxRun(lone, [idle('a'), idle('b')]);
    expect(out.result).toMatchObject({ winner: 1, turns: 0, endReason: 'allFainted' });
    expect(out.events.at(-1)).toMatchObject({ kind: 'battleEnd', winner: 1, turns: 0 });
  });
});
