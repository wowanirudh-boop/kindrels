import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-1-02 (forms: sh-1-02 = ferrumble), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('ferrumble'),
  version: 1,
  concept:
    'An armadillo rolled half into a ball, its banded plates bell bronze with cast rim seams and a bell lip; it rumbles like a temple bell when it rolls.',
  inspiration: ['three-banded armadillo rolling into a ball', 'hammered bronze temple bells with cast rims'],
  catalog: { kind: 'shared', home: 'terrace', tier: 2, regions: ['terrace', 'starwell'] },
  habitats: ['terrace shrine paths', 'dry hillside scrub', 'starwell canyon floors'],
  plan: 'round',
  motion: 'bob idle; slam attack (rolls into the foe)',
  typeLogic:
    'Metal: its bands are bronze like a temple bell, with straight rim seams and rings, and they ring when struck.',
  palette: { base: '#C08A3E', second: '#F0DCC0', accent: '#7A5226', extra: '#E79A9A' },
  typeCueSlot: 'base',
  shapeCues: {
    metal: 'bronze bands with straight rim seams, a cast bell lip, a ringed tail and a bevelled head shield',
  },
  hook: 'the banded bronze shell, rolled half into a ball',
  anchors: ['pointed pale snout with a pink nose', 'tall pink-lined ears', 'small clawed feet'],
  eyes: 'gentle, two, small and dark on the side of the head under the head shield',
  stages: [
    {
      formId: formId('ferchip'),
      name: 'Ferchip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'shell', 'claws'],
    },
    {
      formId: formId('quakeiron'),
      name: 'Quakeiron',
      stage: 2,
      from: formId('ferchip'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'A developing crest and the emerging markings of Ferrumble',
      anatomy: ['legs', 'tail', 'shell', 'claws'],
    },
    {
      formId: formId('ferrumble'),
      name: 'Ferrumble',
      stage: 3,
      from: formId('quakeiron'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'single: a half-rolled armadillo ball of bronze bands with its head, feet and tail poking out',
      anatomy: ['legs', 'tail', 'shell', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard is a red pangolin biped with leaf scales; Ferrumble is a round ball of smooth bronze bands with a head poking out, never upright.',
    'Archetypes avoided: a yellow sand armadillo that curls into a ball with spikes; a bell with a face (the bands, ears, snout, feet and tail keep it an animal).',
  ],
  nameNotes: 'Ferrum (iron, metal) + rumble (the bell-like roll).',
  alternates: ['Bellodillo', 'Bronzeroll'],
  lore: 'Shrine keepers say a Ferrumble rolling down the terrace steps rings in the new year.',
};
