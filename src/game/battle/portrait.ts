/**
 * Trainer portraits on the battle intro (track C1): which trainers get a bust, and where each
 * bust stands. Pure: no Phaser, so it runs in unit tests (the bake and the tweens are in
 * ./portraitArt).
 *
 * A trainer battle opens with each opposing trainer's bust on the foe's side while the intro
 * line shows; the bust leaves as that trainer's Kindrel is sent out. A cooperative partner gets
 * a bust on the player's side the same way. Wild battles show none. The bust is the overworld
 * figure (same look, same painter) at a larger scale, cropped from the top of the cell to just
 * below the hips.
 */
import type { BattleSetup, SideId } from '../../contracts/battle';
import { CELL_W } from '../world/render/actors/paint';
import { type BattleLayout, boxAt, fitBox, GAP, hudRects, MARGIN, type Rect } from './layout';

/**
 * The bust's crop of the 32 × 48 figure cell, in cell units: from above the tallest headwear to
 * the hips, and wide enough for the stoutest build's shoulders under a flared rank cape.
 */
export const BUST_CROP = { left: 3, right: CELL_W - 3, top: 1, bottom: 37 } as const;
export const BUST_ASPECT = (BUST_CROP.right - BUST_CROP.left) / (BUST_CROP.bottom - BUST_CROP.top);
/** The tallest a bust is drawn, dp (the frame is 540 dp tall). */
export const BUST_MAX_DP = 230;
/** The shortest: below this the slot is skipped (a squeezed bust reads worse than none). */
export const BUST_MIN_DP = 90;
/** Slide in, slide out (ms at battle speed 1). Both run alongside log lines, adding no wait. */
export const PORTRAIT_IN_MS = 260;
export const PORTRAIT_OUT_MS = 220;

/** One trainer to portray: the side it stands on and the slot whose send-out ends its bust. */
export interface PortraitTrainer {
  side: SideId;
  slot: number;
  trainerId: string;
}

const TRAINER_CONTROLLER = /^(?:npc|ally):(.+)$/;

/**
 * The trainers a battle portrays: the opposing trainer(s) (two in a doubles battle against a
 * pair) and a cooperative partner on the player's side. A merged side lists one controller per
 * slot (`npc:<id>`), so slot i belongs to the i-th trainer; the player's own controller is not a
 * trainer controller and is skipped.
 */
export function portraitTrainers(setup: BattleSetup): PortraitTrainer[] {
  const out: PortraitTrainer[] = [];
  const foe = setup.sides[1];
  if (setup.kind === 'wild' || foe.trainerId === undefined) return out;
  const fromControllers = (side: SideId): PortraitTrainer[] =>
    setup.sides[side].controllers.flatMap((c, slot) => {
      const m = TRAINER_CONTROLLER.exec(c);
      return m ? [{ side, slot, trainerId: m[1] as string }] : [];
    });
  const foes = fromControllers(1);
  // A side with no trainer controller still has its trainer.
  out.push(...(foes.length > 0 ? foes : [{ side: 1 as SideId, slot: 0, trainerId: foe.trainerId }]));
  out.push(...fromControllers(0));
  return out;
}

/**
 * Where each portrayed trainer's bust stands, dp (safe-area relative; `null` when there is no
 * room). A bust stands on its slot's ground line (or, for a lone trainer in doubles, between its
 * side's two grounds), as tall as fits under the plates and strips, at most `BUST_MAX_DP`, and is
 * kept clear of every plate, strip, the ticker and the command panel. Two busts on one side
 * share its width.
 */
export function portraitSlots(layout: BattleLayout, trainers: readonly PortraitTrainer[]): (Rect | null)[] {
  const hud = hudRects(layout);
  const out: (Rect | null)[] = trainers.map(() => null);
  // The foe's busts first; a partner's bust (lower on the field) then keeps clear of them.
  const order = trainers.map((t, i) => ({ t, i })).sort((a, b) => b.t.side - a.t.side);
  for (const { t, i } of order) {
    // A lone foe trainer stands between its side's grounds; a pair and a partner on their own.
    const lone = t.side === 1 && trainers.filter((o) => o.side === 1).length === 1;
    out[i] = slotFor(layout, t, lone, [...hud, ...out.filter((r): r is Rect => r !== null)]);
    // A pair stands at one height: the taller bust shrinks to the shorter, on its ground.
    if (t.side === 1 && !lone) {
      const pair = trainers.flatMap((o, j) => (o.side === 1 && out[j] ? [j] : []));
      const h = Math.min(...pair.map((j) => (out[j] as Rect).h));
      for (const j of pair) out[j] = shrink(out[j] as Rect, h);
    }
  }
  return out;
}

/** A bust `h` tall standing on the same ground point as `r`. */
function shrink(r: Rect, h: number): Rect {
  const b = boxAt(r.x + r.w / 2, r.y + r.h, h * BUST_ASPECT, h);
  return { x: b.x, y: b.y, w: b.w, h: b.h };
}

function slotFor(
  layout: BattleLayout,
  t: PortraitTrainer,
  lone: boolean,
  obstacles: readonly Rect[],
): Rect | null {
  const boxes = t.side === 1 ? layout.stages.foe : layout.stages.player;
  const own = boxes[Math.min(t.slot, boxes.length - 1)];
  if (!own) return null;
  const grounds = lone ? boxes : [own];
  const gx = grounds.reduce((s, b) => s + b.ground.x, 0) / grounds.length;
  const gy = Math.max(...grounds.map((b) => b.ground.y));
  // Two busts on one side, centred on their grounds, may be no wider than the grounds are apart.
  const span = lone ? layout.w : Math.abs((boxes[1]?.ground.x ?? gx) - (boxes[0]?.ground.x ?? gx)) - GAP;
  const h = Math.min(BUST_MAX_DP, gy - MARGIN, span / BUST_ASPECT);
  const area = { w: layout.w, h: layout.panel.y };
  const sized = (x: number) => {
    const fit = fitBox(boxAt(x, gy, h * BUST_ASPECT, h), obstacles, area);
    return { x, bh: h * Math.min(fit.w / (h * BUST_ASPECT), fit.h / h, 1) };
  };
  let best = sized(gx);
  // A lone bust may also stand at the field's far edge when a plate above its ground cuts it
  // short there (phones in portrait: the foe plate reaches over the foe's ground).
  if (lone) {
    const edge = sized(layout.w - MARGIN - (h * BUST_ASPECT) / 2);
    if (edge.bh > best.bh + 1) best = edge;
  }
  if (best.bh < BUST_MIN_DP) return null;
  const r = boxAt(best.x, gy, best.bh * BUST_ASPECT, best.bh);
  return { x: r.x, y: r.y, w: r.w, h: r.h };
}
