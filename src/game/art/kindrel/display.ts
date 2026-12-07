/**
 * On-screen sizes per size class (creature-design §3.2): display height = 64 × 1.25^k px for the
 * foe in singles on a 720 px reference screen, × 0.85 in doubles, × the form's in-class scale.
 */
import type { SizeClass } from '../../../contracts/art';
import type { FormId } from '../../../contracts/ids';
import { DOUBLES_FACTOR, LOD_BOX_PX, REFERENCE_SCREEN_H, SIZE_TABLE } from '../../../engine/art-render';
import { gameArtManifest } from '../bake/library';
import type { ManifestEntry } from '../bake/manifest';

export type DisplayContext = 'singles' | 'doubles' | 'menu';

/**
 * The colossal class's display height (196 px at 720 px), taller than the UI's 170 px foe box.
 * Open question for the integrator and ui-ux: keep 196, cap at the box, or shrink the class.
 * Isolated here so the answer is one edit.
 */
export const COLOSSAL_DISPLAY_PX = SIZE_TABLE.colossal.displayPx;

/** Class display heights in px at the reference screen (singles, scale 1). */
export function classDisplayPx(cls: SizeClass): number {
  return cls === 'colossal' ? COLOSSAL_DISPLAY_PX : SIZE_TABLE[cls].displayPx;
}

/**
 * Display height of a form's art (its bounding box, outline excluded) in screen px. `menu` is the
 * height inside a square icon box of `LOD_BOX_PX.icon` px, independent of the screen.
 */
export function displayHeightOf(
  e: Pick<ManifestEntry, 'cls' | 'scale' | 'bbox'>,
  ctx: DisplayContext,
  refH = REFERENCE_SCREEN_H,
): number {
  if (ctx === 'menu') {
    const [w, h] = e.bbox;
    return (LOD_BOX_PX.icon * h) / Math.max(w, h, 1);
  }
  const f = ctx === 'doubles' ? DOUBLES_FACTOR : 1;
  return classDisplayPx(e.cls) * e.scale * f * (refH / REFERENCE_SCREEN_H);
}

/** creature-design §4: a form's display height in px. Throws for a form not in the manifest. */
export function displayHeightPx(id: FormId, ctx: DisplayContext, refH = REFERENCE_SCREEN_H): number {
  const e = gameArtManifest().forms.get(id);
  if (!e) throw new Error(`no form-art manifest entry for ${id}`);
  return displayHeightOf(e, ctx, refH);
}
