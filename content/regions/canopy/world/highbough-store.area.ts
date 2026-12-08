/** Highbough's store (track WD-CANOPY): the shared interior, with a regular by the west shelves. */
import { defineArea } from '../../../_lib';
import { canopyStore } from './store-regular';

export const AREA = defineArea(canopyStore('highbough', 'Highbough'));
