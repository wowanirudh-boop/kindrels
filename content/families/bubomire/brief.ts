import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bubomire'),
  version: 1,
  concept:
    'A wanderer from the mud volcanoes: a huge squat toad whose warts are little mud cones and whose glands behind the eyes vent plumes of poison steam.',
  inspiration: [
    'cane toad and horned toads: big parotoid glands, warty skin, a pale throat sac',
    'mud volcanoes and fumaroles of the delta hot springs: small cones with steaming craters',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['the mud-volcano hot springs', 'steaming floodplain pools'],
  plan: 'hopper',
  motion: 'slow heavy breathing with the throat sac swelling; pounces',
  typeLogic: 'Poison: its glands brew a toxic steam from volcanic mud, and every wart is a tiny vent.',
  palette: { base: '#9DB33A', second: '#EDE4B6', accent: '#8A4FB5', extra: '#5E4A3C' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison:
      'billowing violet vapour clouds and a bubble rising from bulbous gland cones; dark mud-cone warts with violet craters',
  },
  hook: 'two parotoid glands raised like little mud volcanoes, venting billowing clouds of violet poison vapour',
  anchors: [
    'acid-olive warty hide with a pale cream belly and throat sac',
    'dark mud-cone warts with violet craters',
    'high bulging eyes with violet bar pupils',
  ],
  eyes: 'bar: violet eyeballs with dark horizontal pupils, set high on eye turrets',
  stages: [
    {
      formId: formId('mirepip'),
      name: 'Mirepip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['poison'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('boghoot'),
      name: 'Hootmire',
      stage: 2,
      from: formId('mirepip'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change: 'A developing crest and the emerging markings of Bubomire',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('bubomire'),
      name: 'Bubomire',
      stage: 3,
      from: formId('boghoot'),
      cls: 'l',
      scale: 1,
      types: ['poison'],
      change:
        'legendary final form: a huge squat toad with steaming glands, mud-cone warts and an inflated throat sac',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Batch: no other frog or toad in Tidewater; Bullfry (archerfish) and Bellowmaw (pouch) share a "swollen throat" motif only loosely.',
    'Archetypes avoided: a blue toad with a flower on its back; a frog with a scarf-like tongue; a purple sludge blob.',
    'The steam rises from glands on the head, never from a pipe or chimney.',
  ],
  nameNotes: 'Bubo (Latin toad) + mire.',
  alternates: ['Fumetoad', 'Mudvent'],
  lore: 'Where a Bubomire sleeps a new mud volcano rises within the year; the hot-spring keepers move their tubs.',
};
