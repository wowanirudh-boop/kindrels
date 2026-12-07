/**
 * Props of tidewater's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/tidewater.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 */
import type { PropFn } from '../props';

export const PROPS: Readonly<Record<string, PropFn>> = {};
