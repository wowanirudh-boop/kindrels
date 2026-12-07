/**
 * How each of the nineteen types looks (ui-ux draft §3.7): colour, a three-letter abbreviation
 * and an original glyph. A chip always shows all three, because colour alone cannot separate
 * nineteen hues for every player.
 */
import { TYPE_IDS, type TypeId } from '../../../contracts/ids';
import { inkOn } from '../kit/color';
import { COLOR } from '../kit/tokens';
import { TYPE_ICONS } from './icons';

/**
 * Silhouette families: glyphs in one family look alike in outline, so their chips must
 * differ in lightness (ΔL* ≥ 15) under every vision mode. The test enforces it.
 */
export const SHAPE_FAMILIES = [
  'round',
  'flame',
  'drop',
  'leaf',
  'bolt',
  'radial',
  'bubbles',
  'bug',
  'fist',
  'eye',
  'arc',
  'wisp',
  'slash',
  'polygon',
  'wind',
  'gear',
] as const;
export type ShapeFamily = (typeof SHAPE_FAMILIES)[number];

export interface TypeStyle {
  color: string;
  /** Text and icon colour on the chip, chosen for contrast. */
  ink: string;
  abbr: string;
  family: ShapeFamily;
  icon: string;
}

const RAW: Record<TypeId, { color: string; abbr: string; family: ShapeFamily }> = {
  normal: { color: '#9C9A8E', abbr: 'NOR', family: 'round' },
  fire: { color: '#E8642C', abbr: 'FIR', family: 'flame' },
  water: { color: '#3A7FD5', abbr: 'WAT', family: 'drop' },
  grass: { color: '#4CA34A', abbr: 'GRA', family: 'leaf' },
  electric: { color: '#F2C230', abbr: 'ELE', family: 'bolt' },
  ice: { color: '#7FD3E8', abbr: 'ICE', family: 'radial' },
  poison: { color: '#9B4FB8', abbr: 'POI', family: 'bubbles' },
  bug: { color: '#9AAE2A', abbr: 'BUG', family: 'bug' },
  fighting: { color: '#B8452F', abbr: 'FGT', family: 'fist' },
  psychic: { color: '#E85A8C', abbr: 'PSY', family: 'eye' },
  dark: { color: '#4A3F48', abbr: 'DRK', family: 'arc' },
  ghost: { color: '#6B5BA8', abbr: 'GHO', family: 'wisp' },
  dragon: { color: '#5B4ACF', abbr: 'DRA', family: 'slash' },
  terra: { color: '#C4904E', abbr: 'TER', family: 'arc' },
  rock: { color: '#8F7A52', abbr: 'ROC', family: 'polygon' },
  air: { color: '#9DBBEA', abbr: 'AIR', family: 'wind' },
  metal: { color: '#8C9AA6', abbr: 'MET', family: 'gear' },
  light: { color: '#F6D6E8', abbr: 'LIG', family: 'arc' },
  astra: { color: '#17425F', abbr: 'AST', family: 'radial' },
};

export const TYPE_STYLES: Readonly<Record<TypeId, TypeStyle>> = Object.freeze(
  Object.fromEntries(
    TYPE_IDS.map((id) => {
      const r = RAW[id];
      return [id, { ...r, ink: inkOn(r.color, COLOR.dark, COLOR.light), icon: TYPE_ICONS[id] }];
    }),
  ) as Record<TypeId, TypeStyle>,
);
