import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('crinoplume'),
  version: 2,
  concept:
    'A living sea lily out of the fossil cliffs: it stands on a stalk of stacked star-shaped stone plates, a night-indigo cup with big eyes at the top, and a crown of feathery, branching arms spread like a star chart, each pale-fringed and tipped with a pale star; it sways in the estuary pools and combs the current for food.',
  inspiration: [
    'crinoids (sea lilies): a jointed stalk whose segments are star-shaped (the fossil "star stones" found in cliffs), a cup-shaped calyx and feathery branching arms',
    'star charts and constellations: rays from a centre, dots of pale light on night blue',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['tidal estuary pools below the fossil cliffs', 'flooded primordial caverns'],
  plan: 'plant',
  motion:
    'sway idle from the holdfast, the feathery arms opening and closing; strike attack (it lashes the foe with its arms)',
  typeLogic:
    'Astra: a creature older than the continents that keeps the shape of the heavens: its stalk is a stack of star-shaped plates, its arms spread like the rays of a star chart, and pale star dots cluster on its night-indigo cup and arm tips.',
  palette: { base: '#36317A', second: '#E4DDF4', accent: '#F3E2A0', extra: '#5C7FB8' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra:
      'five-pointed star plates stacked up the stalk, arms radiating from a centre like a star chart, pale dot clusters on deep indigo',
  },
  hook: 'a stalk of stacked pale star-shaped stone plates under a crown of feathery, star-tipped arms',
  anchors: [
    'a night-indigo cup (calyx) with a pale face and a dusk-blue rim',
    'four feathery arms with pale pinnule fringes, the outer two forked',
    'a spreading indigo holdfast of root-like cirri',
  ],
  eyes: 'round, two, large with dusk-blue irises, on a pale face patch on the front of the cup; a small mouth seam below',
  stages: [
    {
      formId: formId('crinoplume'),
      name: 'Crinoplume',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change:
        'single form: upright on its star-plate stalk and holdfast, the feathery arms raised in a fan above the cup',
      anatomy: ['roots', 'tentacles'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other plant-plan forms (stalked flowers, sundews, kelp); the stack of star-shaped plates and the night-indigo palette are the read.',
    'Archetypes avoided: a fossil sea lily whose face sits in a ring of short petal tentacles (here the arms are long, feathery and raised in a fan above the cup, never ringing the face); a spiral-shelled fossil cephalopod; a palm tree.',
    'No spiral anywhere. The star dots are markings and arm tips, never a badge.',
  ],
  nameNotes:
    'Ammonite + orbit; the ammonite half no longer fits the sea-lily design (proposed replacements in the report; not renamed).',
  alternates: ['Crinova', 'Lilystar', 'Stellalily'],
  lore: 'The star stones that wash out of the fossil cliffs after storms are the stalk plates of old Crinoplume; the living ones still stand in the pools below.',
};
