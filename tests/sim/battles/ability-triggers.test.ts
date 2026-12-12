import { describe, expect, it } from 'vitest';
import type { BattleKindrel } from '../../../src/contracts/battle';
import { FX_DATA, fxRun, fxSetup, idle, scripted, wall } from './helpers/effects';
import { MOVES } from './helpers/fixtures';

const contact = { ...MOVES.strike, tags: ['contact'] as const };
const data = {
  ...FX_DATA,
  moves: new Map(FX_DATA.moves).set(contact.id, { ...contact, tags: [...contact.tags] }),
};

function holder(uid: string, ability: NonNullable<BattleKindrel['ability']>): BattleKindrel {
  const k = wall(uid, { moves: ['strike', 'wild'] });
  k.ability = ability;
  return k;
}

function eventsFor(events: readonly unknown[], kind: string) {
  return (events as { kind: string; who?: { uid: string }; ability?: string }[]).filter(
    (e) => e.kind === kind,
  );
}

function expectTrigger(events: readonly unknown[], ability: string, uid: string, stat: string, by: number) {
  expect(eventsFor(events, 'ability')).toEqual([
    expect.objectContaining({ ability, who: expect.objectContaining({ uid }) }),
  ]);
  expect(eventsFor(events, 'stages')).toContainEqual(
    expect.objectContaining({ who: expect.objectContaining({ uid }), stat, by }),
  );
}

describe('battle ability triggers', () => {
  it.each([0, 1] as const)(
    'Battering Horn lowers the living foe once when side %i hits physically',
    (side) => {
      const attacker = holder('attacker', 'Battering Horn');
      const defender = wall('defender');
      const sides: [BattleKindrel[], BattleKindrel[]] =
        side === 0 ? [[attacker], [defender]] : [[defender], [attacker]];
      const agents =
        side === 0
          ? ([scripted('a', [['strike', 'strike']]), idle('b')] as const)
          : ([idle('a'), scripted('b', [['strike', 'strike']])] as const);
      const { events } = fxRun(fxSetup(sides[0], sides[1], { rules: { turnLimit: 2 } }), agents, { data });
      expect(eventsFor(events, 'damage')).toHaveLength(2);
      expect(eventsFor(events, 'ability')).toEqual([
        expect.objectContaining({
          ability: 'Battering Horn',
          who: expect.objectContaining({ uid: 'attacker' }),
        }),
      ]);
      expect(eventsFor(events, 'stages')).toEqual([
        expect.objectContaining({
          who: expect.objectContaining({ uid: 'defender' }),
          stat: 'def',
          by: -1,
          stage: -1,
        }),
      ]);
    },
  );

  it.each([0, 1] as const)('Bristle Guard raises side %i defence only once on contact', (side) => {
    const defender = holder('defender', 'Bristle Guard');
    const attacker = wall('attacker', { moves: ['strike'] });
    const sides: [BattleKindrel[], BattleKindrel[]] =
      side === 0 ? [[defender], [attacker]] : [[attacker], [defender]];
    const agents =
      side === 0
        ? ([idle('a'), scripted('b', [['strike', 'strike']])] as const)
        : ([scripted('a', [['strike', 'strike']]), idle('b')] as const);
    const { events } = fxRun(fxSetup(sides[0], sides[1], { rules: { turnLimit: 2 } }), agents, { data });
    expect(eventsFor(events, 'damage')).toHaveLength(2);
    expectTrigger(events, 'Bristle Guard', 'defender', 'def', 1);
    expect(eventsFor(events, 'stages')).toHaveLength(1);
  });

  it('does not trigger either hit ability when an attack misses or is immune', () => {
    for (const immune of [false, true]) {
      const attacker = holder('attacker', 'Battering Horn');
      const defender = holder('defender', 'Bristle Guard');
      if (immune) defender.types = ['ghost'];
      const move = immune ? 'strike' : 'wild';
      const { events } = fxRun(
        fxSetup([attacker], [defender], { rules: { turnLimit: 1 } }),
        [scripted('a', [[move]]), idle('b')],
        { data },
      );
      expect(eventsFor(events, immune ? 'immune' : 'miss')).toHaveLength(1);
      expect(eventsFor(events, 'ability')).toHaveLength(0);
      expect(eventsFor(events, 'stages')).toHaveLength(0);
    }
  });

  it('Fresh Tracks activates on switching in, not on the lead or a second entry', () => {
    const lead = holder('lead', 'Fresh Tracks');
    const reserve = holder('reserve', 'Fresh Tracks');
    const { events } = fxRun(fxSetup([lead, reserve], [wall('foe')], { rules: { turnLimit: 3 } }), [
      scripted('a', [[1, 0, 1]]),
      idle('b'),
    ]);
    const abilities = eventsFor(events, 'ability');
    expect(abilities).toEqual([
      expect.objectContaining({ ability: 'Fresh Tracks', who: expect.objectContaining({ uid: 'reserve' }) }),
      expect.objectContaining({ ability: 'Fresh Tracks', who: expect.objectContaining({ uid: 'lead' }) }),
    ]);
    expect(eventsFor(events, 'stages')).toEqual([
      expect.objectContaining({ who: expect.objectContaining({ uid: 'reserve' }), stat: 'spe', by: 1 }),
      expect.objectContaining({ who: expect.objectContaining({ uid: 'lead' }), stat: 'spe', by: 1 }),
    ]);
  });

  it.each([0, 1] as const)('Shelter raises side %i special defence only once on Rest', (side) => {
    const k = holder('sheltered', 'Shelter');
    const sides: [BattleKindrel[], BattleKindrel[]] =
      side === 0 ? [[k], [wall('foe')]] : [[wall('foe')], [k]];
    const { events } = fxRun(fxSetup(sides[0], sides[1], { rules: { turnLimit: 2 } }), [
      idle('a'),
      idle('b'),
    ]);
    expectTrigger(events, 'Shelter', 'sheltered', 'spd', 1);
    expect(eventsFor(events, 'stages')).toHaveLength(1);
  });

  it.each([0, 1] as const)(
    'Storm Fin raises side %i speed once in rain, but not in clear weather',
    (side) => {
      for (const weather of ['clear', 'rain'] as const) {
        const k = holder('swimmer', 'Storm Fin');
        const sides: [BattleKindrel[], BattleKindrel[]] =
          side === 0 ? [[k], [wall('foe')]] : [[wall('foe')], [k]];
        const { events } = fxRun(
          fxSetup(sides[0], sides[1], { environment: { weather }, rules: { turnLimit: 2 } }),
          [idle('a'), idle('b')],
        );
        if (weather === 'rain') {
          expectTrigger(events, 'Storm Fin', 'swimmer', 'spe', 1);
          expect(eventsFor(events, 'stages')).toHaveLength(1);
          const triggerIndex = (events as readonly unknown[]).findIndex(
            (e) => (e as { kind: string }).kind === 'ability',
          );
          expect(triggerIndex).toBeGreaterThan(events.findIndex((e) => e.kind === 'rest'));
          expect(triggerIndex).toBeLessThan(events.findIndex((e) => e.kind === 'turnEnd'));
        } else {
          expect(eventsFor(events, 'ability')).toHaveLength(0);
          expect(eventsFor(events, 'stages')).toHaveLength(0);
        }
      }
    },
  );
});
