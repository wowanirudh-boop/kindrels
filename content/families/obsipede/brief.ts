import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('obsipede'),
  version: 1,
  concept:
    'A lava-tube centipede whose segments are cooled red basalt plates over a molten core that glows through every seam and flickers up between the plates; its head-shield glows at the rim, with ember forcipules and long pale segmented antennae.',
  inspiration: [
    'giant tropical centipedes: rearing head, venom forcipules, many short legs and long trailing hind legs',
    'cooling lava crust: dark plates split by glowing orange cracks in caldera lava tubes',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['caldera lava tubes', 'river caves', 'sinkholes'],
  plan: 'myriapod',
  motion: 'slither idle (a ripple runs down the legs); strike attack (the forcipules snap forward)',
  typeLogic:
    'Fire: the creature is a living lava flow; its seams glow with heat and flicker up in flame tips, and its bite is red hot.',
  palette: { base: '#C8392E', second: '#3B2F35', accent: '#FFB23A', extra: '#FFE58A' },
  typeCueSlot: 'accent',
  shapeCues: { fire: 'teardrop flame tips flickering up between the plates, glowing orange-yellow seams' },
  hook: 'glowing molten seams between the basalt plates, flickering up in flame tips',
  anchors: [
    'red basalt plates with charcoal legs and underside',
    'orange-yellow glow at every seam',
    'a glowing-rimmed head-shield, pale ember forcipules and pale segmented antennae',
  ],
  eyes: 'bead, small and dark, set on the sides of the raised head plate',
  stages: [
    {
      formId: formId('obsichip'),
      name: 'Obsichip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fire'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('glasspede'),
      name: 'Vitrapede',
      stage: 2,
      from: formId('obsichip'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'A developing crest and the emerging markings of Obsipede',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('obsipede'),
      name: 'Obsipede',
      stage: 3,
      from: formId('glasspede'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change:
        'single form: a long centipede of seven basalt plates over a glowing core, a raised flat basalt head-shield with a glowing rim, pincer forcipules, long segmented backward-curving antennae, ten jointed charcoal legs with glowing knee rings and a trailing hind leg',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other long-bodied forms (a sidewinding serpent, a segmented grub); the many jointed legs and the glow between plates set it apart.',
    'Archetypes avoided: a fire lizard with a flame-tipped tail; a magma slug; a rock serpent made of boulders; a molten centipede coiled around a heat core.',
    'The flame tips are short points along the back only, never a tail flame.',
  ],
  nameNotes:
    'Obsidian (volcanic glass and the lava tubes it forms in) + -pede. Catalog slot ca-x1-03; form slots ca-x1-03 (Obsipede).',
  alternates: ['Obsidipede', 'Ondopede'],
  lore: 'In the lava tubes a line of glowing seams moving along the wall means an Obsipede, and the way out is the other way.',
};
