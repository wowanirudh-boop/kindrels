/**
 * The Warden's field perk in battle (owner decision v0.68; track CLASS): a side whose class
 * carries `hazardGuard` takes no damage from entry hazards or sandstorm; the other side does.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import type { BattleSetup } from '../../../src/contracts/battle';
import { secondaryGrant } from '../../../src/engine/trainers/classes';
import { battleClassOf, battleClassOfGrant } from '../../../src/game/battle/launcher';
import { fxRun, fxSetup, idle, wall } from './helpers/effects';
import { ofKind } from './helpers/fixtures';

const uid = (e: Record<string, unknown>) => (e.who as { uid: string }).uid;
const warden = CONTENT.classes.get('warden' as never);

function guarded(s: BattleSetup): BattleSetup {
  if (!warden) throw new Error('no warden');
  s.sides[0].trainerClass = battleClassOf(warden);
  return s;
}

describe('the Warden guards against battle hazards', () => {
  it('the primary Warden carries the guard; a secondary Warden does not', () => {
    if (!warden) throw new Error('no warden');
    expect(warden.fieldPerkEffects).toEqual([{ kind: 'hazardGuard' }]);
    expect(battleClassOf(warden).passive).toContainEqual({ kind: 'hazardGuard' });
    const grant = secondaryGrant('tactician' as never, warden, 'brace' as never, 3);
    expect(battleClassOfGrant(grant).passive).not.toContainEqual({ kind: 'hazardGuard' });
  });

  it('no entry-hazard damage on the guarded side', () => {
    const hazards = [{ kind: 'sideCondition', condition: 'caltrops', side: 'foe' }];
    const s = guarded(
      fxSetup([wall('a')], [wall('b')], { environment: { hazards }, rules: { turnLimit: 1 } }),
    );
    const { events } = fxRun(s, [idle('a'), idle('b')]);
    expect(ofKind(events, 'effectDamage').map(uid)).toEqual(['b']);
    const plain = fxSetup([wall('a')], [wall('b')], { environment: { hazards }, rules: { turnLimit: 1 } });
    expect(ofKind(fxRun(plain, [idle('a'), idle('b')]).events, 'effectDamage').map(uid)).toEqual(['a', 'b']);
  });

  it('no sandstorm chip on the guarded side', () => {
    const o = { environment: { weather: 'sandstorm' as const }, rules: { turnLimit: 2 } };
    const s = guarded(fxSetup([wall('a')], [wall('b')], o));
    const chip = ofKind(fxRun(s, [idle('a'), idle('b')]).events, 'effectDamage').filter(
      (e) => (e as { cause?: string }).cause === 'weather',
    );
    expect(chip.length).toBeGreaterThan(0);
    expect(chip.map(uid).every((u) => u === 'b')).toBe(true);
  });
});
