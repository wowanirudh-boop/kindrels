/** The art lint: caps, palette, thickness, size and silhouette rules (creature-design §3.2, §3.7). */
import { type FormArt, PALETTE_SLOTS, SIZE_CLASSES } from '../../contracts/art';
import type { FormId } from '../../contracts/ids';
import { chroma, hexToLab, hueDeg, hueDistance, isHex } from './colour';
import { isInteriorLine, primDataError, primParamThickness } from './geometry';
import { bboxFill, silhouetteIoU, slotShares, thinRegions } from './metrics';
import { CANVAS, CAPS, LARGEST_DIM, maxAspect, PALETTE_RULES, SCALE_RANGE, SILHOUETTE } from './style';
import { artBounds } from './svg';

export interface LintIssue {
  level: 'error' | 'warn';
  rule: string;
  msg: string;
}

const err = (rule: string, msg: string): LintIssue => ({ level: 'error', rule, msg });
const warn = (rule: string, msg: string): LintIssue => ({ level: 'warn', rule, msg });

/** Lints one form. Errors fail the build; warnings go to the review record. */
export function lintFormArt(art: FormArt): LintIssue[] {
  const out: LintIssue[] = [];
  const prims = art.pieces.flatMap((p) => p.prims);

  // Paint: flat hex colours only, no gradients or patterns anywhere.
  if (/gradient|url\(|pattern/i.test(JSON.stringify([art.palette, art.pieces])))
    out.push(err('gradient', 'gradients and paint servers are not allowed'));
  const slots = Object.keys(art.palette);
  const unknown = slots.filter((s) => !(PALETTE_SLOTS as readonly string[]).includes(s));
  if (slots.length > CAPS.paletteSlots || unknown.length)
    out.push(
      err(
        'palette-slots',
        `at most ${CAPS.paletteSlots} slots (base, second, accent, extra); got ${slots.join(', ')}`,
      ),
    );
  for (const [slot, hex] of Object.entries(art.palette)) {
    if (typeof hex !== 'string' || !isHex(hex))
      out.push(err('flat-colour', `palette.${slot} must be #rrggbb, got ${String(hex)}`));
  }

  // Counts.
  const nPrims = prims.length + art.eyes.at.length;
  if (nPrims > CAPS.primitives)
    out.push(err('primitives', `${nPrims} primitives (eyes included); cap ${CAPS.primitives}`));
  const bones = new Set(art.pieces.map((p) => p.bone));
  if (bones.size > CAPS.bones) out.push(err('bones', `${bones.size} bones; cap ${CAPS.bones}`));
  const marks = prims.filter((p) => p.mark).length;
  if (marks > CAPS.marks) out.push(err('marks', `${marks} surface marks; cap ${CAPS.marks}`));
  const lines = prims.filter(isInteriorLine).length;
  if (lines > CAPS.interiorLines)
    out.push(err('interior-lines', `${lines} interior lines; cap ${CAPS.interiorLines}`));
  const ids = art.pieces.map((p) => p.id);
  if (new Set(ids).size !== ids.length) out.push(err('piece-ids', 'piece ids must be unique'));

  // Primitive data and thickness.
  let dataOk = true;
  art.pieces.forEach((piece) => {
    piece.prims.forEach((p, j) => {
      const where = `${piece.id}[${j}]`;
      const e = primDataError(p);
      if (e) {
        dataOk = false;
        out.push(err('prim-data', `${where}: ${e}`));
        return;
      }
      if (!(p.fill in art.palette))
        out.push(err('fill-slot', `${where}: slot ${p.fill} is not in the palette`));
      const t = primParamThickness(p);
      if (t !== null && t < CAPS.minThickness)
        out.push(
          err('thin', `${where}: ${p.k} is ${t.toFixed(1)} units thick; minimum ${CAPS.minThickness}`),
        );
      for (const r of thinRegions(p, CAPS.minThickness))
        out.push(
          err('thin', `${where}: a part ${r.extent} units long is thinner than ${CAPS.minThickness} units`),
        );
    });
  });
  if (!dataOk) return out;

  // Eyes.
  const e = art.eyes;
  if (e.size < CAPS.minEyeHeight)
    out.push(err('eye-size', `eye height ${e.size}; minimum ${CAPS.minEyeHeight}`));
  if (e.at.length === 0) out.push(err('eye-count', 'a form needs visible eyes'));
  if (e.at.length > 4) out.push(err('eye-count', 'at most 4 eyes'));
  if (e.at.length === 1 && e.style !== 'mono' && e.style !== 'visor')
    out.push(warn('eye-count', 'one eye is for constructs and ghosts; use mono or visor'));
  if (e.at.length > 2) out.push(warn('eye-count', 'more than two eyes: bug and astra forms only'));
  if (e.iris && !(e.iris in art.palette))
    out.push(err('fill-slot', `eye iris slot ${e.iris} is not in the palette`));

  // Size and canvas.
  const b = artBounds(art);
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  if (b.minX < CANVAS.minX || b.maxX > CANVAS.maxX || b.minY < CANVAS.minY || b.maxY > CANVAS.maxY + 1)
    out.push(
      err(
        'canvas',
        `outside the 256-unit canvas: x ${b.minX.toFixed(0)}..${b.maxX.toFixed(0)}, y ${b.minY.toFixed(0)}..${b.maxY.toFixed(0)}`,
      ),
    );
  const big = Math.max(w, h);
  if (big < LARGEST_DIM.min || big > LARGEST_DIM.max)
    out.push(
      err(
        'largest-dim',
        `largest dimension ${big.toFixed(0)}; must be ${LARGEST_DIM.min}–${LARGEST_DIM.max}`,
      ),
    );
  if (w / h > maxAspect(art.plan))
    out.push(err('aspect', `width is ${(w / h).toFixed(2)}× height; cap ${maxAspect(art.plan)}`));
  if (!(SIZE_CLASSES as readonly string[]).includes(art.size.cls))
    out.push(err('size-class', `unknown class ${art.size.cls}`));
  if (art.size.scale < SCALE_RANGE.min || art.size.scale > SCALE_RANGE.max)
    out.push(err('scale', `scale ${art.size.scale} outside ${SCALE_RANGE.min}–${SCALE_RANGE.max}`));
  const hovers =
    art.motion.idle === 'hover' || art.motion.idle === 'swim' || art.anatomy.includes('floating');
  if (!hovers && Math.abs(b.maxY) > 2)
    out.push(warn('ground', `stands at y ${b.maxY.toFixed(1)}, not on the ground line`));

  // Silhouette.
  const fill = bboxFill(art, 48);
  if (fill < SILHOUETTE.bboxFill[0] || fill > SILHOUETTE.bboxFill[1])
    out.push(err('bbox-fill', `48 px bounding-box fill ${(fill * 100).toFixed(0)}%; must be 35–75%`));

  // Palette rules.
  const { base, second } = art.palette;
  if (isHex(base) && isHex(second)) {
    const dl = Math.abs(hexToLab(base)[0] - hexToLab(second)[0]);
    const dh = hueDistance(hueDeg(base), hueDeg(second));
    const lowChroma = chroma(base) < 8 || chroma(second) < 8;
    if (dl < PALETTE_RULES.baseSecondMinDeltaL && (lowChroma || dh < PALETTE_RULES.baseSecondMinHueDeg))
      out.push(err('base-second', `base and second too close (ΔL* ${dl.toFixed(0)}, hue ${dh.toFixed(0)}°)`));
    const sh = slotShares(art);
    if (sh.base < PALETTE_RULES.baseShareMin - 0.1)
      out.push(warn('shares', `base covers ${(sh.base * 100).toFixed(0)}% (target ≥ 50%)`));
    if (sh.accent > PALETTE_RULES.accentShareMax + 0.05)
      out.push(warn('shares', `accent covers ${(sh.accent * 100).toFixed(0)}% (target ≤ 15%)`));
    if (sh.extra > PALETTE_RULES.extraShareMax + 0.04)
      out.push(warn('shares', `extra covers ${(sh.extra * 100).toFixed(0)}% (target ≤ 8%)`));
  }

  // Data hygiene.
  const tags = art.anatomy;
  if (new Set(tags).size !== tags.length) out.push(err('anatomy', 'duplicate anatomy tags'));
  if (tags.includes('legs') && tags.includes('noLegs')) out.push(err('anatomy', 'legs and noLegs together'));
  if (!art.hook.trim()) out.push(err('hook', 'every form names its hook'));
  const pv = art.provenance;
  if (!pv?.author || !pv.brief || !pv.date || !pv.reviewedBatch || !pv.method)
    out.push(err('provenance', 'provenance is incomplete'));
  return out;
}

/**
 * Family rules: stage silhouettes differ (IoU ≤ 0.85 for every pair), base hues stay within ±20°,
 * and along each evolution chain the size class never shrinks.
 */
export function lintFamily(arts: FormArt[], chains?: FormId[][]): LintIssue[] {
  const out: LintIssue[] = [];
  for (let i = 0; i < arts.length; i++) {
    for (let j = i + 1; j < arts.length; j++) {
      const a = arts[i] as FormArt;
      const b = arts[j] as FormArt;
      const v = silhouetteIoU(a, b);
      if (v > SILHOUETTE.maxStageIoU)
        out.push(
          err(
            'stage-iou',
            `${a.formId} and ${b.formId} silhouettes overlap ${(v * 100).toFixed(0)}% (cap 85%)`,
          ),
        );
    }
  }
  const hues = arts.filter((a) => chroma(a.palette.base) >= 8).map((a) => hueDeg(a.palette.base));
  if (hues.length > 1) {
    let worst = 0;
    for (const x of hues) for (const y of hues) worst = Math.max(worst, hueDistance(x, y));
    if (worst > 2 * PALETTE_RULES.familyBaseHueSpreadDeg)
      out.push(
        err(
          'family-hue',
          `base hues spread ${worst.toFixed(0)}° (cap ±${PALETTE_RULES.familyBaseHueSpreadDeg}°)`,
        ),
      );
  }
  const byId = new Map(arts.map((a) => [a.formId, a]));
  for (const chain of chains ?? [arts.map((a) => a.formId)]) {
    for (let i = 1; i < chain.length; i++) {
      const p = byId.get(chain[i - 1] as FormId);
      const q = byId.get(chain[i] as FormId);
      if (!p || !q) continue;
      if (SIZE_CLASSES.indexOf(q.size.cls) < SIZE_CLASSES.indexOf(p.size.cls))
        out.push(err('stage-size', `${q.formId} is a smaller class than ${p.formId}`));
    }
  }
  return out;
}
