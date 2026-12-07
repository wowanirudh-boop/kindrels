/**
 * Which piece plays where (track A1). Pure, so the headless check can prove every area and
 * battle kind has a theme.
 * - Overworld: a region's town theme in towns, interiors, halls and venues; its route theme on
 *   routes and underground. The hub (campus) has its own.
 * - Battles: one theme per battle kind; story, boss and facility battles use the trainer theme.
 * - After a won battle: a fanfare by weight (wild, trainer, or major for halls, championships
 *   and rivals).
 */
import type { BattleKind } from '../../contracts/battle';
import type { RegionId } from '../../contracts/ids';
import type { AreaKind } from '../../contracts/world';

export type RegionOrHub = RegionId | 'hub';

export function themeForArea(meta: { regionId: RegionOrHub; kind: AreaKind }): string {
  if (meta.regionId === 'hub') return 'campus';
  return meta.kind === 'route' || meta.kind === 'underground'
    ? `route-${meta.regionId}`
    : `town-${meta.regionId}`;
}

export const BATTLE_THEMES: Readonly<Record<BattleKind, string>> = {
  wild: 'battle-wild',
  trainer: 'battle-trainer',
  hall: 'battle-hall',
  championship: 'battle-championship',
  rival: 'battle-rival',
  story: 'battle-trainer',
  boss: 'battle-trainer',
  facility: 'battle-trainer',
};

export function themeForBattle(kind: BattleKind): string {
  return BATTLE_THEMES[kind] ?? 'battle-trainer';
}

export function victoryFor(kind: BattleKind): string {
  if (kind === 'wild') return 'victory-wild';
  return kind === 'hall' || kind === 'championship' || kind === 'rival' ? 'victory-major' : 'victory-trainer';
}

export const TITLE_THEME = 'title';
export const BATTLE_STINGER = 'stinger-battle';
export const HEAL_JINGLE = 'heal';

/** Effectiveness multiplier → hit effect. */
export function hitSfx(effectiveness: number): 'hitImmune' | 'hitResisted' | 'hitNeutral' | 'hitSuper' {
  if (effectiveness <= 0) return 'hitImmune';
  if (effectiveness < 1) return 'hitResisted';
  return effectiveness > 1 ? 'hitSuper' : 'hitNeutral';
}

/** The low-HP warning sounds at or below this share of max HP. */
export const LOW_HP_FRACTION = 0.25;
