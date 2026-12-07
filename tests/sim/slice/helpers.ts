/** Shared drivers for the headless slice tests (tracks I4, I5). */
import type { BattleResult, SideView, SlotRef, TurnCommand } from '../../../src/contracts/battle';
import type { AreaId, FormId, HabitatId, ItemId, RegionId } from '../../../src/contracts/ids';
import type { WildEncounter } from '../../../src/contracts/world';
import { greedyAgent } from '../../../src/engine/battle/view';
import { createRng } from '../../../src/engine/rng';
import { BattleDriver } from '../../../src/game/battle/driver';
import type { PreparedBattle } from '../../../src/game/slice/game';
import { WILD_RULES_PRESET } from '../../../src/game/world/systems/launcher';

export type Player = (view: SideView, turn: number) => TurnCommand | null;

/** Plays a prepared battle to the end; `player` may override the greedy choice. */
export function play(p: PreparedBattle, player: Player = () => null): BattleResult {
  const driver = new BattleDriver(p.setup, p.data, {
    createRng,
    features: p.features,
    foe: p.foe,
    playerId: 'player',
  });
  const greedy = greedyAgent('player', p.data);
  const rng = createRng(1);
  let step = driver.start();
  for (let i = 0; i < 400; i++) {
    const pr = step.prompt;
    if (pr.kind === 'end') return pr.result;
    if (pr.kind === 'replace') step = driver.answerReplace(greedy.chooseReplacements(pr.view, pr.req, rng));
    else step = driver.answerTurn(player(pr.view, pr.req.turn) ?? greedy.chooseTurn(pr.view, pr.req, rng));
  }
  throw new Error('battle did not end');
}

export const wild = (formId: string, level: number): WildEncounter => ({
  formId: formId as FormId,
  level,
  regionId: 'tidewater' as RegionId,
  areaId: 'glasswater-flats' as AreaId,
  habitatId: 'glasswater-saltgrass' as HabitatId,
  climate: 'coast',
  weather: 'clear',
  period: 'day',
});

export const wildRequest = (enc: WildEncounter) => ({
  kind: 'wild' as const,
  format: 'singles' as const,
  wild: enc,
  rulesPreset: WILD_RULES_PRESET,
  environment: { weather: enc.weather },
});

/** Weakens the foe below 40% HP, then throws a Field Orb each turn while any are left. */
export const throwOrb: Player = (view) => {
  const foe = view.foe.active.findIndex((f) => f && f.hpPct > 0);
  if (foe < 0 || (view.foe.active[foe]?.hpPct ?? 100) > 40) return null;
  if ((view.own.itemsLeft?.['field-orb' as ItemId] ?? 0) <= 0) return null;
  const target: SlotRef = { side: 1, slot: foe as 0 };
  return { actions: [{ kind: 'capture', orbId: 'field-orb' as ItemId, target, slot: 0 }] };
};
