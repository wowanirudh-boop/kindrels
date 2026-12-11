/**
 * Maps every item in the game to one of the 24 cel-shaded 2D RPG item icons in `public/art/items/`.
 */
import type { ItemDef } from '../../../contracts/item';
import { h } from '../kit/dom';

export type ItemIconKey =
  | 'orb-field'
  | 'orb-great'
  | 'orb-ultra'
  | 'orb-specialty'
  | 'heal-salve'
  | 'heal-tonic'
  | 'heal-elixir'
  | 'heal-revive'
  | 'heal-cure'
  | 'heal-stamina'
  | 'catalyst'
  | 'boost-charm'
  | 'held-atk'
  | 'held-def'
  | 'held-spe'
  | 'held-focus'
  | 'mineral'
  | 'fossil'
  | 'ore'
  | 'manual'
  | 'keepsake'
  | 'traversal-grapple'
  | 'traversal-pass'
  | 'key-crest';

/** Chooses the best-matching RPG item icon key for any ItemDef. */
export function itemIconKey(def: Pick<ItemDef, 'id' | 'kind' | 'name'>): ItemIconKey {
  const id = String(def.id).toLowerCase();
  const name = def.name.toLowerCase();
  switch (def.kind) {
    case 'orb':
      if (id.includes('master') || id.includes('ultra') || id.includes('apex') || id.includes('prime'))
        return 'orb-ultra';
      if (id.includes('great') || id.includes('prism') || id.includes('fine') || id.includes('super'))
        return 'orb-great';
      if (id !== 'field-orb' && !id.includes('basic')) return 'orb-specialty';
      return 'orb-field';
    case 'healing':
      if (id.includes('reviv') || id.includes('rekindle') || id.includes('spark') || name.includes('reviv'))
        return 'heal-revive';
      if (id.includes('cure') || id.includes('antidote') || id.includes('clear') || name.includes('cure'))
        return 'heal-cure';
      if (id.includes('stamina') || id.includes('ration') || id.includes('berry') || name.includes('stamina'))
        return 'heal-stamina';
      if (id.includes('elixir') || id.includes('full') || id.includes('max') || id.includes('miracle'))
        return 'heal-elixir';
      if (
        id.includes('tonic') ||
        id.includes('super') ||
        id.includes('great') ||
        id.includes('deep') ||
        id.includes('strong')
      )
        return 'heal-tonic';
      return 'heal-salve';
    case 'catalyst':
      return 'catalyst';
    case 'manual':
      return 'manual';
    case 'fossil':
      return 'fossil';
    case 'mineral':
      if (id.includes('iron') || id.includes('ore') || id.includes('nodule') || id.includes('copper'))
        return 'ore';
      return 'mineral';
    case 'held':
      if (id.includes('shield') || id.includes('guard') || id.includes('plate') || id.includes('ward'))
        return 'held-def';
      if (id.includes('feather') || id.includes('wing') || id.includes('boot') || id.includes('swift'))
        return 'held-spe';
      if (id.includes('lens') || id.includes('scope') || id.includes('focus') || id.includes('eye'))
        return 'held-focus';
      if (id.includes('charm') || id.includes('crest') || id.includes('amulet')) return 'boost-charm';
      return 'held-atk';
    case 'traversal':
      if (id.includes('skiff') || id.includes('raft') || id.includes('boat') || id.includes('sail'))
        return 'traversal-pass';
      return 'traversal-grapple';
    case 'key':
      if (id.includes('crest') || id.includes('badge') || id.includes('seal')) return 'key-crest';
      return 'keepsake';
    default:
      return 'keepsake';
  }
}

/** Public URL for an item's WebP icon. */
export function itemIconUrl(def: Pick<ItemDef, 'id' | 'kind' | 'name'>): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  return `${base}art/items/${itemIconKey(def)}.webp`;
}

/** Decorative `<img>` for an item icon (sizes via CSS class `.kr-item-icon`). */
export function itemIconImg(def: Pick<ItemDef, 'id' | 'kind' | 'name'>, large = false): HTMLElement {
  return h('img', {
    class: large ? 'kr-item-icon kr-item-icon--lg' : 'kr-item-icon',
    src: itemIconUrl(def),
    alt: '',
    'aria-hidden': 'true',
    loading: 'lazy',
    decoding: 'async',
  });
}
