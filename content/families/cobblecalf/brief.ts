import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cobblecalf'),
  version: 1,
  concept:
    'A pygmy hippo of the delta whose hide sets river cobbles into its back as it wallows; the cobbles grow into boulder plates.',
  inspiration: [
    'pygmy hippos wallowing in forest rivers, eyes and nostrils on top of the head',
    'smooth river cobbles bedded in a gravel bar',
    'lotus lagoons where water lilies lie flat on the surface',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 2, regions: ['tidewater', 'terrace'] },
  habitats: ['delta gravel bars', 'rice-grass floodplain wallows', 'lotus lagoons (Cobblebloom)'],
  plan: 'heavy',
  motion: 'breathe idle with a slow head bob; slam attack (a shoulder charge)',
  typeLogic:
    'Rock: angular river cobbles bedded in the hide, growing into boulder plates. The lagoon branch is Grass for the lily pads that replace the plates and Light for the glowing lotus.',
  palette: { base: '#7E7A8E', second: '#D9C3A0', accent: '#E8968C', extra: '#A3927A' },
  typeCueSlot: 'second',
  shapeCues: {
    rock: 'angular sand-grey cobbles and boulder plates set into the back',
    grass: 'flat notched lily pads lying over the back like the plates they replace',
    light: 'a lotus with radial gold star points on the head',
  },
  hook: 'a row of angular river cobbles set into the hide along the back, one more size each stage',
  anchors: [
    'broad hippo muzzle with a pink lip and nostril bumps on top',
    'eye bumps high on the head with small round ears',
    'short thick legs on four-toed feet',
  ],
  eyes: 'sleepy (heavy-lidded, calm), two, high on the head on raised eye bumps',
  stages: [
    {
      formId: formId('cobblecalf'),
      name: 'Cobblecalf',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change: 'base: a round pygmy-hippo calf with a big muzzle and a row of small cobbles on its back',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('cobblehorn'),
      name: 'Cobblehorn',
      stage: 2,
      from: formId('cobblecalf'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change: 'A developing crest and the emerging markings of Cobblebrute',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('cobblebrute'),
      name: 'Cobblebrute',
      stage: 3,
      from: formId('cobblehorn'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'a massive bull hippo with a shoulder hump and a blocky muzzle carried low; the cobbles grow into tall boulder slabs standing in a ridge; adds lower tusks',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('cobblebloom'),
      name: 'Cobblebloom',
      stage: 3,
      from: formId('cobblehorn'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'light'],
      change:
        'a massive hippo with its head raised; flat lily pads lie over the back where the plates would be, and a glowing lotus opens on its head',
      anatomy: ['legs', 'jaws', 'tail'],
      branchNote:
        'Evolves instead of Cobblebrute if Cobblecalf levels up while wallowing in a Tidewater lotus lagoon.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other heavy and ungulate forms (the charcoal hog line, the yak line); the hippo muzzle and the cobble row keep it apart.',
    'Archetypes avoided: a quadruped with a plant bulb or tree on its back (the pads lie flat, the lotus sits on the head, not the back); a rock-armoured rhino; a sleepy pink hippo.',
    'Cobbles are set flush into the hide like a gravel bar, never a shell or a carried load.',
  ],
  nameNotes: 'Cobble + calf; cobble + hulk; cobble + bloom. The cobble sound carries the line.',
  alternates: ['Pebblepotamus', 'Gravelcalf'],
  lore: 'Ferrymen read the river by the cobbles on a Cobblebrute: each one was picked up at a different bend.',
};
