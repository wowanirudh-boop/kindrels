/**
 * The rivals' overworld battles in this region (track STORY2): one trainer per rival per rival
 * slot, built from the rivals' signature teams (content/story/rivalTeams.ts). The story runtime
 * names the one for the slot a rival beat plays in.
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { rivalTrainerDefs } from '../../../story/rivalTeams';

export const TIDEWATER_RIVAL_TRAINERS: readonly TrainerDef[] = rivalTrainerDefs('tidewater');
