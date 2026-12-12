// Catalog slot: ic-x2-08 (forms ic-x2-08-a, ic-x2-08-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('slinkpaw'),
  version: 1,
  concept:
    'A night thief of the Old Quarter: a masked genet that walks upright on its toes, picks locks with long clever fingers and hangs from gutters by a ringed tail that ends in a crescent hook.',
  inspiration: [
    'genets and civets: slim spotted-and-ringed night hunters with masked faces',
    'the cat burglar of old city tales, slinking over rooftops',
    'a crescent moon over a sleeping street',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'Old Quarter rooftops and gutters in the capital wards',
    'canal-side warehouses at night',
    'the metro after the last train',
  ],
  plan: 'biped',
  motion: 'sway idle, the tail hook swinging; strike attack',
  typeLogic:
    'Dark: a nocturnal thief that works by moonlight; its tail and ear tufts curl into crescents and hooks, and its fur is the plum of the night sky.',
  palette: { base: '#3D2E45', second: '#8E8798', accent: '#E8CF7A', extra: '#4FB3A6' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'a tail ending in a crescent hook, ear tips curling back into crescent tufts, near-black plum fur',
  },
  hook: 'a long grey-ringed tail that curls into a crescent hook, under a pale gold bandit mask',
  anchors: [
    'deep plum fur with a grey belly and grey tail rings',
    'the pale gold mask across the eyes',
    'crescent-tipped ears and long three-fingered hands',
  ],
  eyes: 'keen with teal irises, set in the pale gold mask; no brows; a narrow pointed muzzle',
  stages: [
    {
      formId: formId('slinkpaw'),
      name: 'Slinkpaw',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: a slim masked genet on its toes, one long-fingered hand raised, a ringed crescent-hook tail',
      anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('slinkstep'),
      name: 'Slinkstep',
      stage: 2,
      from: formId('slinkpaw'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change: 'A developing crest and the emerging markings of Slinkshade',
      anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('slinkshade'),
      name: 'Slinkshade',
      stage: 3,
      from: formId('slinkstep'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'taller and upright; a fur cowl rises around the head and shoulders; the tail and its crescent hook grow longer',
      anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard/Platefist (a scaled pangolin biped): Slinkpaw is slim, furred and long-tailed, with no plates.',
    'Danger list: a cream cat with a coin on its forehead; a dark fox with a red mane; a raccoon-masked bandit. No forehead marks, no mane: the mask is a pale band, the cowl is plum fur.',
    'Archetypes avoided: a thief in a hood and cape (the cowl is the animal’s own ruff, not clothing).',
  ],
  nameNotes: 'Slink + paw; slink + shade (a shadow).',
  alternates: ['Gutterglint', 'Hookgenet'],
  lore: 'Old Quarter shopkeepers leave a bright button on the sill so a Slinkpaw takes that and not the till.',
};
