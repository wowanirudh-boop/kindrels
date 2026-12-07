// Catalog slot: fw-leg-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wraithcoil'),
  version: 1,
  concept:
    'The wanderer of the fossil cliffs: the ghost of an ancient coiled-shell cephalopod, a great ribbed spiral shell in pale spectral lilac with a dusky glow at its heart, a hooded mantle over one glowing eye, and many trailing tentacles that fade into wisps as it drifts above the ground.',
  inspiration: [
    'ammonites, the spiral-shelled cephalopods of the deep past whose fossils fill sea cliffs',
    'the living nautilus, with its leathery hood and many arms',
    'will-o-the-wisp lights drifting over old ground at night',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds fossil cliffs at night', 'primordial caverns (fossil galleries)'],
  plan: 'tentacled',
  motion: 'hover idle, drifting slowly with its tentacles trailing; strikes with its arms',
  typeLogic:
    'Ghost: the spirit of a creature long turned to stone, pale and drifting, its body fading into wisps; it wanders the cliffs where its fossil lies.',
  palette: { base: '#B08CC0', second: '#EEE6F6', accent: '#4A2E64', extra: '#8FE3D6' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost:
      'pale spectral lilac, a dusky glow in the coil, tentacles that fray into pale glowing wisps, one glowing eye, floating',
  },
  hook: 'a great ribbed spiral (ammonite) shell with inner whorls and a dusky glow at the navel',
  anchors: [
    'a dusky plum hood over the head',
    'pale trailing tentacles that fade into wisps, one tip glowing aqua',
    'one large glowing eye',
  ],
  eyes: 'one large glowing eye with an aqua iris under the hood (allowed for a ghost)',
  stages: [
    {
      formId: formId('wraithcoil'),
      name: 'Wraithcoil',
      stage: 1,
      cls: 'xl',
      scale: 1,
      types: ['ghost'],
      change:
        'single legendary form: a ribbed spiral shell with three inner whorls, a dusky hood over a pale head with one glowing eye, five trailing tentacles that fray into glowing wisps (hook: the shell; features: the hood and the tentacles)',
      anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other tentacled forms (mantle over arms); the spiral ribbed shell set behind the head is the read.',
    'Archetypes avoided: a blue spiral-shelled fossil with tentacles and a face in the opening; a spiked-shell fossil cephalopod; a squid-ghost with a crown; a jellyfish ghost with a frilled cap.',
    'The shell is drawn as a ribbed coil with whorls and the creature drifts with its tentacles trailing, never a shell with a face set in it.',
  ],
  nameNotes: 'Wraith (a ghost) + coil (the spiral shell).',
  alternates: ['Spiralshade', 'Whorlwraith', 'Fossilwisp'],
  lore: 'Fossil hunters on the cliffs leave the best spirals where they lie: the Wraithcoil comes back at night to look for its shell.',
};
