/**
 * Original glyphs for the nineteen types, as SVG markup in a 24×24 box drawn with
 * `currentColor`. Each has a distinct outline; see SHAPE_FAMILIES in ./typeStyle.
 */
import type { TypeId } from '../../../contracts/ids';

const spokes = (n: number, part: string): string =>
  Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i} 12 12)">${part}</g>`).join('');

const sunRays = [-60, -30, 0, 30, 60]
  .map((a) => `<rect x="11.2" y="6" width="1.6" height="3.5" rx=".8" transform="rotate(${a} 12 17)"/>`)
  .join('');

export const TYPE_ICONS: Readonly<Record<TypeId, string>> = {
  // A ring with a centre dot.
  normal:
    '<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zm0 3.2a5.8 5.8 0 1 1 0 11.6a5.8 5.8 0 1 1 0-11.6z"/><circle cx="12" cy="12" r="2.4"/>',
  // A flame with two tongues.
  fire: '<path d="M12 2c.6 3.6 5.8 6 5.8 11.6a5.8 5.8 0 0 1-11.6 0c0-2.6 1.5-4.4 2.7-5.6c.1 2 .9 3.2 2 3.6c-.6-3.4.2-6.6 1.1-9.6z"/>',
  // A drop with a highlight cut out.
  water:
    '<path fill-rule="evenodd" d="M12 2.5c3.2 4.6 6.8 8.4 6.8 12.2a6.8 6.8 0 0 1-13.6 0c0-3.8 3.6-7.6 6.8-12.2zM8.6 14.2a3.6 3.6 0 0 0 3 3.9v-1.6a2 2 0 0 1-1.5-2.3z"/>',
  // A sprout: a stem and two leaves.
  grass:
    '<path d="M11 22v-7.2C6.2 14.8 3 12 3 6.6c4.8 0 7.6 2.6 8 6.4c.4-5.2 3.4-8.6 9-8.6c0 6-3 9-7.4 9.4V22z"/>',
  // A lightning bolt.
  electric: '<path d="M14 2L4.5 13.5h6L8.5 22L19.5 9.5h-6.2L16 2z"/>',
  // A six-spoke snowflake.
  ice: spokes(
    6,
    '<rect x="11.1" y="2" width="1.8" height="10" rx=".9"/><path d="M12 5.2l2.4-2.2l1 1.1L12 7.3L8.6 4.1l1-1.1z"/>',
  ),
  // Three bubbles of different sizes.
  poison:
    '<circle cx="9" cy="14.5" r="5.5"/><circle cx="17" cy="9.5" r="3.6"/><circle cx="14.5" cy="3.8" r="2"/><circle cx="18.6" cy="17.6" r="2.2"/>',
  // A beetle: shell, head and legs.
  bug: '<ellipse cx="12" cy="14" rx="5.6" ry="7"/><circle cx="12" cy="5.4" r="2.6"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6.6 11L3 9M6.4 15H2.6M7 18.6l-3 2.4M17.4 11l3.6-2M17.6 15h3.8M17 18.6l3 2.4"/></g>',
  // A fist: four fingers and a thumb.
  fighting:
    '<path fill-rule="evenodd" d="M6 5.5h12a3 3 0 0 1 3 3V15a6.5 6.5 0 0 1-6.5 6.5h-4A7.5 7.5 0 0 1 3 14V8.5a3 3 0 0 1 3-3zM8.6 6.8v5.4h1.4V6.8zm4 0v5.4h1.4V6.8zm4 0v5.4H18V6.8zM5 14.2h7.6v1.5H5z"/>',
  // An eye with an iris and pupil.
  psychic:
    '<path fill-rule="evenodd" d="M1.5 12C4.6 6.8 8 5 12 5s7.4 1.8 10.5 7c-3.1 5.2-6.5 7-10.5 7s-7.4-1.8-10.5-7zM12 7.6a4.4 4.4 0 1 0 0 8.8a4.4 4.4 0 1 0 0-8.8z"/><circle cx="12" cy="12" r="2"/>',
  // A crescent.
  dark: '<path d="M14.6 2.6A9.6 9.6 0 1 0 21.8 17A7.8 7.8 0 1 1 14.6 2.6z"/>',
  // A wisp with a wavy hem and two eyes.
  ghost:
    '<path fill-rule="evenodd" d="M4.5 21.5V11a7.5 7.5 0 0 1 15 0v10.5l-2.5-2.2l-2.5 2.2l-2.5-2.2l-2.5 2.2l-2.5-2.2zM9.3 9a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2zm5.4 0a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2z"/>',
  // Three claw slashes.
  dragon:
    '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 20C7 13 9.5 7 14 3"/><path d="M10 21c2-6 4.5-11 9-14.5"/><path d="M15.5 21.5c1.4-3.4 3-6 5.5-8"/></g>',
  // A mound with strata.
  terra: '<path fill-rule="evenodd" d="M1.5 20.5a10.5 10.5 0 0 1 21 0zM5 15.6h14v1.6H5zm-1.6 3h17.2v-1z"/>',
  // A faceted boulder.
  rock: '<path fill-rule="evenodd" d="M7.5 3.5l8.5-1l5.5 7.5L19.5 19l-10 2.5L2.5 15L3.5 7zM9 6.5l-3 2.2l1.6 4.8l5-1.2zm5.2 6.8l1.4 4.6l2.6-.8l.8-5.4z"/>',
  // Three gusts.
  air: '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2.5 8.5h11a3 3 0 1 0-3-3"/><path d="M2.5 13h16a3 3 0 1 1-3 3"/><path d="M2.5 17.5h7"/></g>',
  // A gear.
  metal: `${spokes(8, '<rect x="10.4" y="1.6" width="3.2" height="5" rx=".8"/>')}<path fill-rule="evenodd" d="M12 4.6a7.4 7.4 0 1 0 0 14.8a7.4 7.4 0 1 0 0-14.8zm0 4.4a3 3 0 1 1 0 6a3 3 0 1 1 0-6z"/>`,
  // A sun rising over the horizon.
  light: `<path d="M5.5 17a6.5 6.5 0 0 1 13 0z"/>${sunRays}<rect x="2" y="18.6" width="20" height="1.8" rx=".9"/>`,
  // A four-point star.
  astra: '<path d="M12 1.5l2.6 7.9l7.9 2.6l-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z"/>',
};
