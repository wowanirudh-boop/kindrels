import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gizzchick'),
  version: 1,
  concept:
    'A desert vulture with a bare rose head and a ruff collar that turns toxic violet; the adult mantles over carrion with huge layered wings half-open.',
  inspiration: [
    'lappet-faced and king vultures: bare wattled heads, a feather ruff at the base of the neck, a heavy hooked beak',
    'poisonous desert flowers and toxin droplets on a foxglove bell',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['dune sea', 'the tombs and the meteor crater rim'],
  plan: 'avian',
  motion: 'slow bob with the ruff puffing; swoop attack',
  typeLogic:
    'Normal: a plain scavenger bird with soft round shapes. Poison: it digests what kills others, and its ruff carries the toxin as violet drip-bulb feathers.',
  palette: { base: '#5E4A5C', second: '#E8939C', accent: '#9B4FD8', extra: '#EFE3C8' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain round, downy body and a round bare head',
    poison: 'a violet ruff whose lobes end in drip-shaped bulbs; a bulb-tipped wattle',
  },
  hook: 'the toxic-violet ruff collar at the base of the neck, small at stage 1, a great drip-lobed ruff at stage 2',
  anchors: [
    'dusky charcoal-mauve plumage',
    'bare rose-pink head, neck, wattle and legs',
    'hooked bone-cream beak and talons',
  ],
  eyes: 'round (curious) on the chick, stern on the adult, both with violet irises',
  stages: [
    {
      formId: formId('gizzchick'),
      name: 'Gizzchick',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'poison'],
      change: 'base: a downy round chick with a big bare head, a tuft of down, a small ruff and stubby wings',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('gizzcondor'),
      name: 'Gizzcondor',
      stage: 2,
      from: formId('gizzchick'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'poison'],
      change:
        'a large hunched vulture; adds huge layered wings held half-open; the ruff grows into a great drip-lobed collar; the neck lengthens',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Puffwick line (round seabird); this line is dusky with a bare pink head and a violet ruff, never a banded beak.',
    'Archetypes avoided: a vulture wearing a bone skull or bone armour; a purple sludge blob; a bird of prey with a fluffy cloud body. Nothing is worn: the ruff is its own feathers.',
  ],
  nameNotes:
    'Slot sw-x2-02. Gizz (gizzard, the scavenger\'s iron stomach) + chick / condor. Both stages keep "Gizz".',
  alternates: ['Ruffgizzard', 'Toxivult'],
  lore: 'Gizzcondors circle the crater rim after a dust storm; travellers say they eat what even the sand will not.',
};
