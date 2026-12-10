/**
 * Kindrel images for the DOM screens, through T11's art runtime: the manifest gives a form's
 * size class, scale and bounding box before its art loads; the art library loads the family
 * module, and the art renderer draws the SVG. No size is hard-coded here: portraits use the
 * manifest's menu display height, and the Kindrel screen's stage uses the class display height
 * relative to the largest class, so a small Kindrel looks small (T1w may retune the table).
 */
import { SIZE_CLASSES } from '../../../contracts/art';
import type { FormId, TypeId } from '../../../contracts/ids';
import { formArtToSvg, LOD_BOX_PX, OUTLINE_PX, SCALE_RANGE } from '../../../engine/art-render';
import { gameArtLibrary, gameArtManifest } from '../../art/bake/library';
import type { ManifestEntry } from '../../art/bake/manifest';
import { classDisplayPx, displayHeightOf } from '../../art/kindrel/display';
import { rasterSpriteOf } from '../../art/rasterSprites';
import { h, kindrelPortrait } from '../kit';

/** The manifest entry of a form, or undefined (fixture forms without art). */
export function artEntry(id: FormId): ManifestEntry | undefined {
  return gameArtManifest().forms.get(id);
}

/** The tallest display height any form can have (the largest class at the top of its scale range). */
export function tallestDisplayPx(): number {
  return Math.max(...SIZE_CLASSES.map((c) => classDisplayPx(c))) * SCALE_RANGE.max;
}

let svgSeq = 0;

/** Fills `host` with the form's pre-rendered WebP sprite if available, else its SVG once loaded. */
function paint(host: HTMLElement, id: FormId, lod: 'icon' | 'card', boxPx: number, mirror = false): void {
  const raster = rasterSpriteOf(id);
  if (raster) {
    const img = h('img', {
      src: lod === 'icon' ? raster.iconUrl : raster.url,
      alt: '',
      'aria-hidden': 'true',
      decoding: 'async',
      style: {
        width: '100%',
        height: '100%',
        'object-fit': 'contain',
        display: 'block',
        ...(mirror ? { transform: 'scaleX(-1)' } : {}),
      },
    });
    host.replaceChildren(img);
    host.dataset.loaded = '1';
    return;
  }
  const lib = gameArtLibrary();
  const draw = () => {
    const art = lib.art(id);
    if (!art || !host.isConnected) return false;
    host.innerHTML = formArtToSvg(art, lod, OUTLINE_PX[lod], {
      boxPx,
      mirror,
      idPrefix: `kr-art-${++svgSeq}`,
    });
    const svg = host.querySelector('svg');
    if (svg) {
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.setAttribute('aria-hidden', 'true');
    }
    host.dataset.loaded = '1';
    return true;
  };
  if (draw()) return;
  lib
    .load([id])
    .then(() => {
      // The element may be mounted a moment after it was built.
      if (!draw()) requestAnimationFrame(() => draw());
    })
    .catch((e: unknown) => console.warn('form art failed to load', id, e));
}

export interface PortraitOptions {
  name: string;
  types: readonly TypeId[];
  /** The square frame's side in dp. */
  sizeDp: number;
}

/**
 * A square portrait (menus, cards): the art is fitted to the frame as the manifest's menu display
 * height says (the larger bounding-box side fills the frame). Forms without art get the kit's
 * flat placeholder in the same frame.
 */
export function formPortrait(id: FormId, o: PortraitOptions): HTMLElement {
  const e = artEntry(id);
  if (!e) return kindrelPortrait({ name: o.name, types: o.types }, o.sizeDp);
  const share = displayHeightOf(e, 'menu') / LOD_BOX_PX.icon;
  const art = h('span', {
    class: 'kr-portrait__img',
    role: 'img',
    'aria-label': o.name,
    dataset: { form: id, sizeClass: e.cls, menuShare: share.toFixed(3) },
  });
  paint(art, id, 'icon', LOD_BOX_PX.icon);
  return h('span', { class: 'kr-portrait', style: { '--kr-size': String(o.sizeDp) } }, art);
}

/**
 * The Kindrel screen's stage: a frame `frameDp` tall in which the art's height is its class
 * display height over the tallest possible one, so size classes stay visible.
 */
export function formStage(
  id: FormId,
  o: { name: string; types: readonly TypeId[]; frameDp: number },
): HTMLElement {
  const e = artEntry(id);
  if (!e) return kindrelPortrait({ name: o.name, types: o.types }, o.frameDp);
  const heightDp = (o.frameDp * displayHeightOf(e, 'singles')) / tallestDisplayPx();
  const [w, hgt] = e.bbox;
  const boxDp = (heightDp * Math.max(w, hgt, 1)) / Math.max(hgt, 1);
  const art = h('span', {
    class: 'kr-stage-art__img',
    role: 'img',
    'aria-label': o.name,
    style: { '--kr-box': boxDp.toFixed(1) },
    dataset: { form: id, sizeClass: e.cls, artHeightDp: heightDp.toFixed(1) },
  });
  paint(art, id, 'card', Math.max(LOD_BOX_PX.icon, Math.round(boxDp * 2)));
  return h('span', { class: 'kr-stage-art', style: { '--kr-frame': String(o.frameDp) } }, art);
}
