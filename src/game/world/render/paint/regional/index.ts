/** Every region's own props (track E1), merged by name. */
import type { PropFn } from '../props';
import { PROPS as canopy } from './canopy';
import { PROPS as firstWilds } from './first-wilds';
import { PROPS as fjord } from './fjord';
import { PROPS as hub } from './hub';
import { PROPS as ironCapital } from './iron-capital';
import { PROPS as skyShelf } from './sky-shelf';
import { PROPS as starwell } from './starwell';
import { PROPS as terrace } from './terrace';
import { PROPS as tidewater } from './tidewater';

export const REGIONAL_PROPS: Readonly<Record<string, PropFn>> = {
  ...tidewater,
  ...terrace,
  ...starwell,
  ...fjord,
  ...canopy,
  ...skyShelf,
  ...ironCapital,
  ...firstWilds,
  ...hub,
};
