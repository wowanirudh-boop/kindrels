/** Analogue helpers: a radial dead zone and the floating touch stick. */

export interface Vec2 {
  x: number;
  y: number;
}

/** Gamepad stick dead zone, as a fraction of full deflection. */
export const PAD_DEADZONE = 0.25;
/** Touch stick dead zone, as a fraction of the stick radius. */
export const TOUCH_DEADZONE = 0.12;
/** Touch stick radius in design pixels (dp). */
export const STICK_RADIUS_DP = 56;

/**
 * Radial dead zone: magnitudes below `dz` read as zero, the rest are rescaled to (0, 1] so
 * movement starts smoothly at the edge of the dead zone. The result lies in the unit circle.
 */
export function radialDeadzone(x: number, y: number, dz: number): Vec2 {
  const fx = Number.isFinite(x) ? x : 0;
  const fy = Number.isFinite(y) ? y : 0;
  const m = Math.hypot(fx, fy);
  if (m <= dz || m === 0) return { x: 0, y: 0 };
  const scaled = Math.min(1, (m - dz) / (1 - dz));
  return { x: (fx / m) * scaled, y: (fy / m) * scaled };
}

/**
 * A floating touch stick. The origin is where the finger first lands; dragging further than
 * the radius pulls the origin along, so reversing direction responds at once. Only the
 * pointer that started the stick moves it. Coordinates are in any one unit (CSS px or dp),
 * the same as `radius`.
 */
export class FloatingStick {
  private pointer: number | null = null;
  private ox = 0;
  private oy = 0;
  private kx = 0;
  private ky = 0;

  constructor(
    readonly radius: number = STICK_RADIUS_DP,
    readonly deadzone: number = TOUCH_DEADZONE,
  ) {}

  get active(): boolean {
    return this.pointer !== null;
  }

  /** Where to draw the base and the knob. */
  get origin(): Vec2 {
    return { x: this.ox, y: this.oy };
  }
  get knob(): Vec2 {
    return { x: this.kx, y: this.ky };
  }

  /** Starts the stick under a pointer; false if another pointer already owns it. */
  begin(pointerId: number, x: number, y: number): boolean {
    if (this.pointer !== null) return false;
    this.pointer = pointerId;
    this.ox = this.kx = x;
    this.oy = this.ky = y;
    return true;
  }

  move(pointerId: number, x: number, y: number): void {
    if (pointerId !== this.pointer) return;
    const dx = x - this.ox;
    const dy = y - this.oy;
    const d = Math.hypot(dx, dy);
    if (d > this.radius) {
      const pull = (d - this.radius) / d;
      this.ox += dx * pull;
      this.oy += dy * pull;
    }
    this.kx = x;
    this.ky = y;
  }

  end(pointerId: number): void {
    if (pointerId === this.pointer) this.cancel();
  }

  /** Releases the stick whatever pointer owns it (blur, hidden page, scene teardown). */
  cancel(): void {
    this.pointer = null;
    this.kx = this.ox;
    this.ky = this.oy;
  }

  /** The direction in the unit circle; y grows downwards, as on screen. */
  vector(): Vec2 {
    if (this.pointer === null || this.radius <= 0) return { x: 0, y: 0 };
    return radialDeadzone(
      (this.kx - this.ox) / this.radius,
      (this.ky - this.oy) / this.radius,
      this.deadzone,
    );
  }
}
