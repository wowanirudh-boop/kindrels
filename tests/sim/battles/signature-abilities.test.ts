import { describe, expect, it } from 'vitest';
import type { BattleAgent, BattleKindrel, SideView } from '../../../src/contracts/battle';
import { FX, FX_DATA, fk, fxRun, fxSetup, idle, scripted, wall } from './helpers/effects';
import { ofKind } from './helpers/fixtures';

function legendary(uid: string, ability: NonNullable<BattleKindrel['ability']>): BattleKindrel {
  const k = wall(uid);
  k.ability = ability;
  return k;
}

function watching(inner: BattleAgent, seen: SideView['field'][]): BattleAgent {
  return {
    ...inner,
    chooseTurn: (view, req, rng) => {
      seen.push(structuredClone(view.field));
      return inner.chooseTurn(view, req, rng);
    },
  };
}

describe('legendary ability reactions', () => {
  it('Glacial Vault reduces only the first super-effective hit at full health', () => {
    function damage(ability: boolean, hp?: number, type: 'grass' | 'normal' = 'grass') {
      const target = legendary('vault', 'Glacial Vault');
      target.types = [type];
      if (!ability) delete target.ability;
      if (hp !== undefined) target.hp = hp;
      const events = fxRun(
        fxSetup([fk('attacker', { moves: ['sear'] })], [target], {
          rules: { turnLimit: 2 },
        }),
        [scripted('a', [['sear', 'sear']]), idle('b')],
      ).events;
      return {
        hits: ofKind(events, 'damage').map((e) => e.amount as number),
        abilities: ofKind(events, 'ability'),
      };
    }
    const protectedHits = damage(true);
    const baseline = damage(false);
    expect(protectedHits.abilities).toHaveLength(1);
    expect(protectedHits.hits[0]).toBeLessThan(baseline.hits[0] as number);
    expect(
      Math.abs((protectedHits.hits[0] as number) - (baseline.hits[0] as number) * 0.75),
    ).toBeLessThanOrEqual(1);
    expect(protectedHits.hits[1]).toBe(baseline.hits[1]);
    expect(damage(true, 99999).abilities).toHaveLength(0);
    expect(damage(true, undefined, 'normal').abilities).toHaveLength(0);
  });

  it('Mangrove Haven removes its own shards on a physical hit, but waits if none exist', () => {
    const holder = legendary('mangrove', 'Mangrove Haven');
    const seen: SideView['field'][] = [];
    const events = fxRun(
      fxSetup([holder], [wall('foe', { moves: ['scatter', 'strike'] })], {
        rules: { turnLimit: 4 },
      }),
      [watching(idle('a'), seen), scripted('b', [['strike', 'scatter', 'strike', 'strike']])],
    ).events;
    expect(seen.map((f) => f.sideConditions[0].shards)).toEqual([undefined, undefined, 1, undefined]);
    expect(ofKind(events, 'ability')).toMatchObject([{ ability: 'Mangrove Haven' }]);
  });

  it('High Canopy raises both active allies special defence in heat, once', () => {
    for (const weather of ['heat', 'clear'] as const) {
      const events = fxRun(
        fxSetup([legendary('canopy', 'High Canopy'), wall('ally')], [wall('foe'), wall('foe2')], {
          format: 'doubles',
          environment: { weather },
          rules: { turnLimit: 2 },
        }),
        [idle('a'), idle('b')],
      ).events;
      const stages = ofKind(events, 'stages').filter((e) => e.stat === 'spd');
      if (weather === 'heat') {
        expect(ofKind(events, 'ability')).toMatchObject([{ ability: 'High Canopy' }]);
        expect(stages).toMatchObject([
          { who: { uid: 'canopy' }, by: 1 },
          { who: { uid: 'ally' }, by: 1 },
        ]);
      } else {
        expect(ofKind(events, 'ability')).toHaveLength(0);
        expect(stages).toHaveLength(0);
      }
    }
  });

  it('Tea Dew cures a status in grounded overgrowth, and stays available without one', () => {
    for (const status of [null, 'poison'] as const) {
      const ally = wall('ally', { status });
      const events = fxRun(
        fxSetup([legendary('tea', 'Tea Dew'), ally], [wall('foe'), wall('foe2')], {
          format: 'doubles',
          environment: { terrain: 'overgrowth' },
          rules: { turnLimit: 1 },
        }),
        [idle('a'), idle('b')],
      ).events;
      expect(ofKind(events, 'ability')).toHaveLength(status ? 1 : 0);
      if (status) expect(ofKind(events, 'cure')).toMatchObject([{ who: { uid: 'ally' } }]);
    }
  });
  it('Icebreaker removes an opposing barrier only after an Ice hit', () => {
    const holder = legendary('icebreaker', 'Icebreaker');
    holder.moves = fk('moves', { moves: ['sear'] }).moves;
    const ice = { ...FX.sear, type: 'ice' as const };
    const data = { ...FX_DATA, moves: new Map(FX_DATA.moves).set(ice.id, ice) };
    const seen: SideView['field'][] = [];
    const events = fxRun(
      fxSetup([holder], [wall('foe', { moves: ['barrier'] })], {
        rules: { turnLimit: 3 },
      }),
      [watching(scripted('a', [['rest', 'sear', 'sear']]), seen), scripted('b', [['barrier']])],
      { data },
    ).events;
    expect(seen.map((f) => f.sideConditions[1].barrier)).toEqual([undefined, 4, undefined]);
    expect(ofKind(events, 'ability')).toMatchObject([{ ability: 'Icebreaker' }]);
  });

  it('Orchard Furrows extends an active overgrowth override after a Terra hit', () => {
    const holder = legendary('orchard', 'Orchard Furrows');
    holder.moves = fk('moves', { moves: ['grove', 'quake'] }).moves;
    const seen: SideView['field'][] = [];
    const events = fxRun(fxSetup([holder], [wall('foe')], { rules: { turnLimit: 7 } }), [
      watching(scripted('a', [['grove', 'quake']]), seen),
      idle('b'),
    ]).events;
    expect(seen.map((f) => f.terrain)).toEqual([
      null,
      'overgrowth',
      'overgrowth',
      'overgrowth',
      'overgrowth',
      'overgrowth',
      null,
    ]);
    expect(ofKind(events, 'ability')).toMatchObject([{ ability: 'Orchard Furrows' }]);
  });
});
