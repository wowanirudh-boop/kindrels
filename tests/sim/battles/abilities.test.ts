import { expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { formId as form, moveId as move } from '../../../src/contracts/ids';
import { simulateBattle } from '../../../src/engine/battle/core';
import {
  ABILITY_TEXT,
  abilityMultiplier,
  abilityOf,
  reactionFor,
} from '../../../src/engine/progression/ability';
import { encodeKindrel, loadKindrel } from '../../../src/engine/progression/kindrel/codec';
import { createKindrel, toBattleKindrel } from '../../../src/engine/progression/kindrel/create';
import { testCapture, uid } from '../../../src/engine/progression/kindrel/lifecycle.fixture';
import { createRng } from '../../../src/engine/rng';
import { DATA, kindrel, MOVES, prefers, rester, setup } from './helpers/fixtures';

it('assigns a documented ability to every form and reserves Levitate for winged Dragons', () => {
  const used = new Set();
  for (const f of CONTENT.forms.values()) {
    const ability = abilityOf(f);
    used.add(ability);
    expect(ABILITY_TEXT[ability], f.id).toBeTruthy();
    expect(ability === 'Levitate', f.id).toBe(f.types.includes('dragon') && f.anatomy.includes('wings'));
  }
  expect(used).toEqual(new Set(Object.keys(ABILITY_TEXT)));
});

it('gives each grounded legendary final its own signature and every attack trigger a natural move', () => {
  const forms = [...CONTENT.forms.values()];
  const missing = [];
  for (const f of forms) {
    const ability = abilityOf(f);
    if (f.legendary && f.final && ability !== 'Levitate')
      expect(
        forms.filter((other) => abilityOf(other) === ability),
        ability,
      ).toEqual([f]);
    const when = reactionFor(ability)?.[0];
    if (!when) continue;
    const type =
      when === 'stormHit'
        ? 'electric'
        : when === 'galeHit'
          ? 'water'
          : when === 'groveHit'
            ? 'terra'
            : undefined;
    if (
      !type &&
      !when.startsWith('deal ') &&
      !when.startsWith('tag ') &&
      when !== 'physical' &&
      when !== 'special'
    )
      continue;
    const possible = f.learnset.some(({ moveId }) => {
      const m = CONTENT.moves.get(moveId);
      return (
        m &&
        m.power > 0 &&
        (type
          ? m.type === type
          : when === m.category || when === `deal ${m.type}` || m.tags.some((t) => when === `tag ${t}`))
      );
    });
    if (!possible) missing.push([f.id, ability, when]);
  }
  expect(missing).toEqual([]);
});

it('keeps a saved Terra move and its mastery in the library but excludes it from a winged battle loadout', () => {
  const formId = form('raydrake');
  const moveId = move('clod-hurl');
  const old = createKindrel({ uid: uid(1), formId, level: 100, capture: testCapture(formId, 100) }, CONTENT);
  old.library.push({ moveId, masteryPts: 45 });
  old.loadout.moves[0] = moveId;
  const saved = loadKindrel(encodeKindrel(old));
  const fighter = toBattleKindrel(saved, CONTENT);
  expect(fighter.ability).toBe('Levitate');
  expect(fighter.moves.some((m) => m.moveId === moveId)).toBe(false);
  expect(saved.library).toContainEqual({ moveId, masteryPts: 45 });
});

it('Levitate stops a Terra hit that damages a grounded Dragon in the same battle', () => {
  const move = { ...MOVES.strike, type: 'terra' as const };
  const data = { ...DATA, moves: new Map(DATA.moves).set(move.id, move) };
  const resolve = (flying: boolean) => {
    const foe = kindrel('foe', { types: ['dragon'] });
    if (flying) foe.ability = 'Levitate';
    return simulateBattle(
      setup([kindrel('hero', { moves: ['strike'] })], [foe], 1, { turnLimit: 1 }),
      [prefers('player', 'strike'), rester()],
      data,
      { createRng },
    ).events.map((e) => e.kind);
  };
  expect(resolve(true)).toContain('immune');
  expect(resolve(true)).not.toContain('damage');
  expect(resolve(false)).toContain('damage');
});

it('uses only the relevant attack, status, speed, stamina and HP conditions', () => {
  const a = kindrel('a', { hp: 5, stats: { spe: 90 } });
  const b = kindrel('b', { hp: 5, stats: { spe: 60 } });
  expect(abilityMultiplier({ ...a, ability: 'Last Charge' }, b, 'fire', false, 1)).toBe(1);
  expect(abilityMultiplier({ ...a, ability: 'Last Charge' }, b, 'fire', true, 1)).toBe(1.1);
  expect(abilityMultiplier({ ...a, ability: 'Slipstream' }, b, 'fire', true, 1)).toBe(1.1);
  expect(abilityMultiplier({ ...b, ability: 'Riposte' }, a, 'fire', true, 1)).toBe(1.1);
  expect(abilityMultiplier({ ...a, ability: 'Cornered', status: 'burn' }, b, 'fire', true, 1)).toBe(1.1);
  expect(abilityMultiplier({ ...a, ability: 'Venom Rush' }, { ...b, status: 'venom' }, 'fire', true, 1)).toBe(
    1.1,
  );
  expect(abilityMultiplier({ ...a, ability: 'Undertow Grip' }, { ...b, stamina: 0 }, 'fire', true, 1)).toBe(
    1.1,
  );
  expect(abilityMultiplier({ ...a, ability: 'True Colours', types: ['fire'] }, b, 'fire', true, 1)).toBe(1.1);
  expect(abilityMultiplier(a, { ...b, ability: 'Shell Lock' }, 'fire', true, 1)).toBe(0.9);
  expect(abilityMultiplier(a, { ...b, ability: 'Root Shelter' }, 'fire', false, 1)).toBe(0.9);
  expect(abilityMultiplier(a, { ...b, ability: 'Veil', status: 'sleep' }, 'fire', false, 1)).toBe(0.9);
  expect(abilityMultiplier(a, { ...b, ability: 'Stonehide' }, 'fire', true, 2)).toBe(0.9);
  expect(abilityMultiplier(a, { ...b, ability: 'Stonehide' }, 'fire', true, 1)).toBe(1);
});
