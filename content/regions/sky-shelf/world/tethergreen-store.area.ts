/** Tethergreen's store (track WD-sky-shelf): the shared interior, with a second tip-giver (`services.ts`). */
import { defineArea } from '../../../_lib';
import { skyShelfStore } from './services';

export const AREA = defineArea(skyShelfStore('tethergreen', 'Tethergreen'));
