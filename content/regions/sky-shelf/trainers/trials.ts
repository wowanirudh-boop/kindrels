/**
 * The Sky Shelf hall trials' sparring partners (track LEADERS-sky-shelf; owner decision
 * 2026-12-09, "1+2": each hall's trial teaches the counter to its master's plan). Each hall has a
 * trial guide by the door (`world/hall-trials.ts`) who explains the plan, asks one question about
 * its counter and then offers this short battle: the master's plan in miniature, one or two
 * Kindrels, below the hall's juniors. No tile: only the guide's script battles them.
 *
 * Kits use moves each form learns at or below its level at k = 5 (the region tests check it).
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { kitted, trainer } from './common';

export const SKY_SHELF_TRIAL_STARSTONE: TrainerDef = trainer({
  id: 'sky-shelf-trial-starstone',
  name: 'Ione',
  title: 'Star reader',
  role: 'route',
  relLevel: [100, 120],
  storyPos: 120,
  aiProfile: 'defensive',
  members: [
    kitted('tektibun', ['star-alignment', 'nebula-ray', 'furnace-breath', 'magma-surge']),
    kitted('pebblume', ['nebula-ray', 'dawn-ray', 'vortex-lance', 'radiant-mend']),
  ],
  intro: 'The sky turns first. Count the turns while it falls.',
  defeat: 'You counted well. Five turns, and the sky clears.',
});

export const SKY_SHELF_TRIAL_UPDRAFT: TrainerDef = trainer({
  id: 'sky-shelf-trial-updraft',
  name: 'Wren',
  title: 'Gust keeper',
  role: 'route',
  relLevel: [240, 260],
  storyPos: 260,
  aiProfile: 'opportunist',
  members: [
    kitted('rushpip', ['favouring-wind', 'vortex-lance', 'talon-dive', 'hold-fast']),
    kitted('peachflit', ['vortex-lance', 'talon-dive', 'arc-lance', 'jolt-dash']),
  ],
  intro: 'The gate opens with the gust. Can you move before my wind?',
  defeat: 'A quick strike beats a fast wind. Remember that up there.',
});

export const SKY_SHELF_TRIAL_MINDFORGE: TrainerDef = trainer({
  id: 'sky-shelf-trial-mindforge',
  name: 'Tibor',
  title: 'Forge apprentice',
  role: 'route',
  relLevel: [390, 410],
  storyPos: 440,
  aiProfile: 'strategist',
  members: [
    kitted('rivglim', ['bulwark-plating', 'calm-focus', 'mind-spike', 'dawn-ray'], { form: 'rivlantern' }),
  ],
  intro: 'Screen up, then focus. Stop me before I finish.',
  defeat: 'You never let me finish. That is the whole trick.',
});

export const SKY_SHELF_TRIAL_TWINSTEP: TrainerDef = trainer({
  id: 'sky-shelf-trial-twinstep',
  name: 'Lis and Pell',
  title: 'Step partners',
  role: 'route',
  relLevel: [540, 560],
  storyPos: 600,
  format: 'doubles',
  aiProfile: 'comboSpecialist',
  members: [
    kitted('plasmeda', ['storm-call', 'arc-lance', 'jolt-dash', 'hold-fast']),
    kitted('rheokit', ['coil-lash', 'horncrest-charge', 'jolt-dash', 'furnace-breath'], {
      form: 'rheostorm',
    }),
  ],
  intro: 'One of us sets the storm, the other rides it. Break us up if you can.',
  defeat: 'You split us. Do that to Marit and she will smile.',
});

export const SKY_SHELF_TRIAL_WYRMREST: TrainerDef = trainer({
  id: 'sky-shelf-trial-wyrmrest',
  name: 'Corra',
  title: 'Mirror warden',
  role: 'route',
  relLevel: [680, 700],
  storyPos: 780,
  aiProfile: 'counterSpecialist',
  members: [
    kitted('lindhelm', ['horncrest-charge', 'forge-hammer', 'ancestral-blast', 'quick-step']),
    kitted('jaspling', ['skyrend-dive', 'ambush-maul', 'crushing-hug', 'quick-step'], { form: 'jaspermaw' }),
  ],
  intro: 'I step to the door you look at. Look at both.',
  defeat: 'You hit the pair, not the one. Wyn will see that.',
});

/** The trial partners, hall by hall in story order. Battled only by the trial guides' scripts. */
export const SKY_SHELF_TRIAL_TRAINERS: readonly TrainerDef[] = [
  SKY_SHELF_TRIAL_STARSTONE,
  SKY_SHELF_TRIAL_UPDRAFT,
  SKY_SHELF_TRIAL_MINDFORGE,
  SKY_SHELF_TRIAL_TWINSTEP,
  SKY_SHELF_TRIAL_WYRMREST,
];
