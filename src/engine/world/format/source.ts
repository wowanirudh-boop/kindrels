/**
 * The authoring format of an Area now lives in the contracts (`src/contracts/area.ts`), so
 * content can type its `*.area.ts` files; this module re-exports it for the engine.
 */
import type { TileFlagName } from '../../../contracts/area';
import type { Capability } from '../../../contracts/world';

export {
  type AreaObjectSource,
  type AreaSource,
  DIRECTIONS,
  type Direction,
  type GateSource,
  type Legend,
  type LegendEntry,
  type Rect,
  type SeamSource,
  type WarpSource,
} from '../../../contracts/area';

/** The capability each tile flag needs before it can be entered, if any. */
export const FLAG_CAPABILITY: Readonly<Partial<Record<TileFlagName, Capability>>> = {
  WATER: 'water',
  CLIMB: 'climb',
  DARK: 'light',
  DIVE: 'dive',
};
