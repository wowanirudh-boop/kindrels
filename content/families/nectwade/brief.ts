import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nectwade'),
  version: 2,
  concept:
    'A leaf-thin, flat pond toad that carries its brood sunk into honeycomb pockets in its back skin: a broad triangular head with tiny eyes on top, long probing fingers splayed at the tips, a patient sprawl, and pearl eggs set in the pockets.',
  inspiration: [
    'the flat aquatic toads of muddy river backwaters whose eggs sink into pockets in the mother’s back skin and hatch as finished toadlets',
    'star-tipped fingers that feel through silt for prey, and a patient sprawl just under the surface',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['silt-bottomed forest pools', 'vine-choked aqueduct', 'overgrown ruins'],
  plan: 'saurian',
  motion:
    'swim idle (the first form drifts sprawled just under the surface), breathe idle for the final; lunge attack (a sudden gulp forward)',
  typeLogic:
    'Water: a murky pond-teal toad that lives flat in still water and carries its brood like a pond on its back. The water cue is the pond-teal skin, the pearl-aqua eggs and the swimming sprawl.',
  palette: { base: '#3F6B66', second: '#D6CFAE', accent: '#A9DCD3', extra: '#E08A3C' },
  typeCueSlot: 'base',
  shapeCues: {
    water:
      'a flat, sprawled swimming body with fanned webbed feet, and round pearl eggs like bubbles set into the back',
  },
  hook: 'pearl eggs sunk in honeycomb pockets across a leaf-thin flat back',
  anchors: [
    'murky olive-teal skin with a pale silt belly and lip line',
    'rows of round pearl-aqua pockets across the back',
    'long thin fingers ending in little amber stars, and broad webbed hind feet',
  ],
  eyes: 'small dark beads set high on top of the flat triangular head, with an amber ring',
  stages: [
    {
      formId: formId('nectwade'),
      name: 'Nectwade',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water'],
      change:
        'base: a leaf-thin flat toad drifting sprawled under the surface, limbs splayed, a few rows of pearl eggs sunk in its back pockets',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('nectstride'),
      name: 'Nectstride',
      stage: 2,
      from: formId('nectwade'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'A developing crest and the emerging markings of Nectopond',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('nectopond'),
      name: 'Nectopond',
      stage: 3,
      from: formId('nectstride'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'a broad, very flat toad sitting low on the pond bed with its fingers fanned; the pockets have hatched and toadlets peek out of its back',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the other toads (Bubomire, Gulpuff, Kettoad, Leadwart) are warty hoppers with glands or vents; Nectwade is smooth, leaf-thin and sprawled flat, with egg pockets instead of warts.',
    'Archetypes avoided: a blue-green quadruped with a plant or bulb on its back (no plants or leaves anywhere, no blue-plus-green scheme); a blue swirl-bellied frog. The back carries only round eggs and toadlets sunk flush in the skin.',
    'The pockets stay flush and round (a honeycomb), never a raised shell, cup or bud.',
  ],
  nameNotes:
    'Necto- (swimming) + wade; necto- + pond: the pond it carries on its back. Catalog slot ca-x2-12; form slots ca-x2-12-a (Nectwade), ca-x2-12-b (Nectopond).',
  alternates: ['Nectank', 'Nectopool'],
  lore: 'A Nectopond is a pond that walks: when the pockets on its back open, a dozen toadlets swim off at once, and the old toad settles back into the silt.',
};
