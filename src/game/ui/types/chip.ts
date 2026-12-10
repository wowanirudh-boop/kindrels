/** TypeChip: icon, colour and abbreviation, never colour alone. */
import type { TypeId } from '../../../contracts/ids';
import { h, svgIcon } from '../kit/dom';
import { t } from '../strings';
import { TYPE_STYLES } from './typeStyle';

export interface TypeChipOptions {
  /** `full` adds the type's name after the abbreviation. */
  size?: 'compact' | 'full';
}

export function typeChip(type: TypeId, o: TypeChipOptions = {}): HTMLElement {
  const s = TYPE_STYLES[type];
  const name = t(`type.${type}`);
  const full = o.size === 'full';
  return h(
    'span',
    {
      class: `kr-type-chip kr-type-chip--${o.size ?? 'compact'}`,
      style: { 'background-color': s.color, color: s.ink },
      title: name,
      dataset: { type },
    },
    svgIcon(s.icon),
    full ? null : h('span', { class: 'kr-type-chip__abbr', 'aria-hidden': 'true' }, s.abbr),
    h('span', { class: full ? 'kr-type-chip__name' : 'kr-sr' }, name),
  );
}

/** The bare glyph, for places with no room for a chip (it still has an accessible name). */
export function typeIcon(type: TypeId): SVGSVGElement {
  const s = TYPE_STYLES[type];
  const icon = svgIcon(s.icon, t(`type.${type}`));
  icon.style.color = s.color;
  return icon;
}
