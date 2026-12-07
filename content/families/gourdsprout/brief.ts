import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gourdsprout'),
  version: 1,
  concept:
    'A walking bottle-palm of the oases whose swollen trunk stores water to a visible waterline; it grows from a gourd-bellied sprout into a date palm that keeps its own pool.',
  inspiration: [
    'bottle trees and baobabs that store water in a swollen trunk',
    'desert date palms with pinnate fronds and hanging date clusters at an oasis spring',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['desert oases', 'the gallery forest on the mountain-fed river'],
  plan: 'plant',
  motion: 'slow sway from the roots with a slosh of the waterline; strike with a frond arm (Gourdwell slams)',
  typeLogic:
    'Water first: its trunk is a living cistern, drawn with an aqua water belly and a wavy waterline. Grass: a palm with pinnate fronds, root feet and dates.',
  palette: { base: '#3F9A86', second: '#86C24A', accent: '#6FD6EE', extra: '#E5A23A' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a drop-like swollen trunk filled to a wavy aqua waterline; long curving fronds',
    grass: 'pinnate palm fronds with toothed leaflets and a midrib; rootlet toes',
  },
  hook: 'the swollen water-trunk with its wavy waterline, round at stage 1, bottle-necked at stage 2, a great gourd at stage 3',
  anchors: [
    'teal bark trunk with leaf-scar rings on the neck',
    'a face on the trunk: bark brow ridge, gentle eyes, a lipped mouth',
    'jointed root legs with rootlet toes',
  ],
  eyes: 'gentle (lower lid, calm) with aqua irises under a bark brow ridge',
  stages: [
    {
      formId: formId('gourdsprout'),
      name: 'Gourdsprout',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water', 'grass'],
      change: 'base: a round water-gourd on two stubby root legs, two sprout fronds, little frond hands',
      anatomy: ['roots', 'legs', 'hands'],
    },
    {
      formId: formId('gourdpalm'),
      name: 'Gourdpalm',
      stage: 2,
      from: formId('gourdsprout'),
      cls: 'm',
      scale: 1,
      types: ['water', 'grass'],
      change:
        'the trunk stretches into a bottle neck with a crown of four fronds; walks on jointed root legs, one frond arm raised',
      anatomy: ['roots', 'legs', 'hands'],
    },
    {
      formId: formId('gourdwell'),
      name: 'Gourdwell',
      stage: 3,
      from: formId('gourdpalm'),
      cls: 'l',
      scale: 1,
      types: ['water', 'grass'],
      change:
        'a great gourd trunk on a fan of arching roots under five drooping fronds; adds hanging date clusters; a small pool gathers at its roots',
      anatomy: ['roots', 'legs', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dropod line (mangrove plant, green pod body); here the body is a teal bottle trunk with a waterline, never a pod or a leaf head.',
    'Archetypes avoided: a walking tree that is really a rock; a coconut-headed palm with three heads; a pot or jug with a face. The face is on living bark with a brow ridge and lips, on root legs.',
  ],
  nameNotes:
    'Slot sw-x3-06. Gourd (the swollen water-trunk) + sprout / palm / well. Every stage keeps "Gourd"; the last stage becomes the oasis well itself.',
  alternates: ['Bottlefrond', 'Cisternpalm'],
  lore: 'Caravans that lose the road follow Gourdwell tracks: where one stops to root, the sand turns damp by morning.',
};
