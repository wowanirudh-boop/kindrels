// Catalog slot: fw-x2-10
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('vanaroll'),
  version: 1,
  concept:
    'An iron pill bug of the fossil cliffs: a round ball of overlapping metal plates with small legs, antennae and a face under the front plate; it grows into a big walking armoured isopod with rock spikes on its plates.',
  inspiration: [
    'pill bugs that roll into a ball (overlapping plates, antennae, many small legs, tail prongs)',
    'giant deep-sea isopods (the big, long armoured body)',
    'iron ore seams in cliff rock and rusted plate armour',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds fossil cliffs', 'the scree slopes below the cliffs'],
  plan: 'round',
  motion: 'Vanaroll bobs and pounces (rolls into foes); Vanbastion breathes and slams',
  typeLogic:
    'Metal: it eats iron ore out of the cliff rock and grows gunmetal plates, rusting at the edges. Rock: its plates bond with cliff stone, and Vanbastion grows rock spikes on them.',
  palette: { base: '#7A8698', second: '#D4DAE2', accent: '#C0652F', extra: '#8C7A62' },
  typeCueSlot: 'base',
  shapeCues: {
    metal: 'glossy gunmetal plates with rust-ore edges, riveted together like armour',
    rock: 'grey-brown stone spikes rising from every other plate',
  },
  hook: 'a dome of overlapping gunmetal plates edged in rust-ore, the seams fanning out like a rolled-up pill bug',
  anchors: [
    'gunmetal plates with rust-ore edges',
    'a pale steel face, legs and tail prongs under the front plate',
    'two jointed antennae sweeping forward',
  ],
  eyes: 'small round glossy eyes on the pale face under the front plate',
  stages: [
    {
      formId: formId('vanaroll'),
      name: 'Vanaroll',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['metal', 'rock'],
      change:
        'base: a half-rolled ball of six plates on four small legs, the face and antennae peeking out under the front',
      anatomy: ['legs', 'shell'],
    },
    {
      formId: formId('vanbastion'),
      name: 'Vanbastion',
      stage: 2,
      from: formId('vanaroll'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'rock'],
      change:
        'it unrolls into a long walking isopod with rock spikes on every other plate; it unrolls into a long walking isopod with seven plates, six leg pairs and a broad rust-rimmed head shield over its face',
      anatomy: ['legs', 'shell'],
      branchNote: 'Suggested condition: level 32.',
    },
  ],
  lookAlikeWatch: [
    'Not a boulder or a ball with a face: plate seams, many jointed legs, antennae and tail prongs stay visible.',
    'Archetypes avoided: a rock boulder with arms; a steel-armoured bug that rolls into a spiky wheel; a spiked iron shell creature with a single eye.',
  ],
  nameNotes:
    'Vana (vanadium, an iron alloy metal) + roll; Van + bastion (shortened to three syllables). Shared Van- prefix.',
  alternates: ['Ironroll', 'Platepill'],
  lore: 'Climbers on the fossil cliffs check every round stone before they grab it; some of them have legs.',
};
