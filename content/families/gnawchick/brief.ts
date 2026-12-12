import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gnawchick'),
  version: 2,
  concept:
    'A verdigris-teal desert carrion bird with a bare rose head crowned by fleshy caruncles tipped with violet toxin bulbs, and a toxic-violet ruff; the adult thrusts its neck forward and throws both great wings up in a threat display.',
  inspiration: [
    'lappet-faced and king vultures: bare wattled heads, a feather ruff at the base of the neck, a heavy hooked beak',
    'poisonous desert flowers and toxin droplets on a foxglove bell',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['dune sea', 'the tombs and the meteor crater rim'],
  plan: 'avian',
  motion: 'slow bob with the ruff puffing; swoop attack',
  typeLogic:
    'Normal: a plain scavenger bird with soft round shapes. Poison: it digests what kills others; the toxin shows as a violet ruff, violet bulb-tipped caruncles on the crown and a wattle that drips violet.',
  palette: { base: '#2F5F5C', second: '#E8939C', accent: '#9B4FD8', extra: '#EFE3C8' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a plain round, downy body and a round bare head',
    poison:
      'a crown of violet bulb-tipped caruncles and a wattle ending in a violet bulb and drip; a toxic-violet feather ruff',
  },
  hook: 'a crown of rose caruncles tipped with violet toxin bulbs (three on the chick, four taller ones on the adult) over a toxic-violet ruff at the base of the bare neck',
  anchors: [
    'deep verdigris-teal plumage',
    'bare rose-pink head, neck, wattle and legs',
    'hooked bone-cream beak and talons; bone-cream wing bars and secondaries',
  ],
  eyes: 'round (curious) on the chick, stern on the adult, both with violet irises',
  stages: [
    {
      formId: formId('gnawchick'),
      name: 'Gnawchick',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'poison'],
      change:
        'base: a downy round chick sitting upright, with a big bare head crowned by three violet-bulbed caruncles, a short dripping wattle, a small ruff and stubby wings',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('gnawbill'),
      name: 'Gnawbill',
      stage: 2,
      from: formId('gnawchick'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'poison'],
      change: 'A developing crest and the emerging markings of Gnawcondor',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('gnawcondor'),
      name: 'Gnawcondor',
      stage: 3,
      from: formId('gnawbill'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'poison'],
      change:
        'a large striding bird with its neck thrust forward low; both great wings thrown up in a threat display; four taller caruncles on the crown, a long dripping wattle and a bigger ruff',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Puffwick line (round seabird); this line is verdigris-teal with a bare pink head, a violet-bulbed caruncle crown and a violet ruff, never a banded beak.',
    'Archetypes avoided: a vulture wearing a bone skull or bone armour; a purple sludge blob; a bird of prey with a fluffy cloud body. Nothing is worn: the ruff is its own feathers.',
  ],
  nameNotes:
    'Slot sw-x2-02. Gizz (gizzard, the scavenger\'s iron stomach) + chick / condor. Both stages keep "Gizz".',
  alternates: ['Ruffgizzard', 'Toxivult'],
  lore: 'Gizzcondors circle the crater rim after a dust storm; travellers say they eat what even the sand will not.',
};
