/**
 * Rivals in Iron Capital. An advanced region opens no rival slots (the scheduler places every
 * rival beat in the five standard expeditions, so all fifteen have played before chapter 6), and
 * it needs no per-region flavour lines. The rivals who appear are the ones the bible gives an
 * Iron Capital part (§4.7, §5.1; cast `advanced['iron-capital']`): Kasimir, at home, who chooses
 * the truth over loyalty and hands over the fleet's charts; and Nadia, the go-between who breaks
 * with Hale and keeps competing. Both enter the region's championship, as every rival does.
 */
import { type RivalId, rivalId } from '../../../../src/contracts/ids';

export const IRON_CAPITAL_RIVALS: readonly RivalId[] = [rivalId('kasimir'), rivalId('nadia')];
