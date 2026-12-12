import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bonfox'),
  version: 1,
  concept:
    'A mangrove flying fox that roosts above the hot springs; heat glows through the finger bones of its wings like embers, and the grown bat wears a mane of flame-coloured fur.',
  inspiration: [
    'fruit bats (flying foxes): a fox face, big eyes, membranes stretched over long finger bones, a thumb claw',
    'embers glowing through cracks in charcoal',
    'mangrove roosts at dusk over steaming mud pools',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove canopy roosts', 'mud-volcano hot springs at dusk', 'Lantern Market rooftops'],
  plan: 'chiropter',
  motion: 'hover idle with slow wingbeats; swoop attack',
  typeLogic:
    'Fire: its finger bones glow like embers through the dark membranes, and the grown bat has a flame mane. Air: it lives on the wing, with swept crescent wings.',
  palette: { base: '#C2502F', second: '#F7DDBF', accent: '#FFB23E', extra: '#4A2633' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'ember-gold finger bones glowing through dark membranes; a mane of flame-tipped fur locks',
    air: 'swept crescent membrane wings with a scalloped trailing edge',
  },
  hook: 'raised charcoal membrane wings strutted with glowing ember finger bones',
  anchors: [
    'a rust-red fox face with a long muzzle, cream cheeks and pointed ears',
    'big dark eyes for night flight',
    'clawed hind feet trailing behind and a thumb claw on each wrist',
  ],
  eyes: 'round and large, two, set high on the fox face; ember irises on the grown bat',
  stages: [
    {
      formId: formId('bonfox'),
      name: 'Bonfox',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'air'],
      change:
        'base: a small round-bodied fruit bat with a fox face, wings raised in an upstroke, three ember finger bones each',
      anatomy: ['wings', 'jaws', 'floating', 'claws'],
    },
    {
      formId: formId('bonvixen'),
      name: 'Bonvixen',
      stage: 2,
      from: formId('bonfox'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'air'],
      change: 'A developing crest and the emerging markings of Bonflare',
      anatomy: ['wings', 'jaws', 'floating', 'claws'],
    },
    {
      formId: formId('bonflare'),
      name: 'Bonflare',
      stage: 3,
      from: formId('bonvixen'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'air'],
      change:
        'a long-bodied flying fox with wings spread wide in a glide; adds a mane of flame-coloured fur over the neck and shoulders',
      anatomy: ['wings', 'jaws', 'floating', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the cave-echo bat line (round mauve ear-ball): this one has a long fox muzzle, small pointed ears and rust fur.',
    'Archetypes avoided: a blue cave bat with a huge mouth and no eyes; a purple fanged bat with four wings; a small brown fox with a cream ruff (the mane here is flame-orange fur on a bat, never cream).',
    'Wings are never tents: every wing shows arm bones, finger bones, a thumb claw and a scalloped trailing edge.',
  ],
  nameNotes: 'Bon (bonfire) + fox (flying fox); bon + flare. Shared morpheme "bon".',
  alternates: ['Emberbat', 'Cinderwing'],
  lore: 'Lantern Market sellers say a Bonflare circling overhead means the night will be warm enough to sleep on the barges.',
};
