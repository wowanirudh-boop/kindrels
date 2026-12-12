import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tizzfly'),
  version: 1,
  concept:
    'A teal dragonfly of reed pools and harbour ditches that hunts on four glassy wings; in the city it learns to sit on the wires and hum with their current.',
  inspiration: [
    'darner and skimmer dragonflies: huge wrap-around eyes, veined wings with a dark wing-spot, a long ringed abdomen',
    'the obelisk posture, in which a perched dragonfly points its abdomen at the sun',
    'telegraph wires humming over a harbour town',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 3, regions: ['starwell', 'fjord', 'iron-capital'] },
  habitats: ['reed pools', 'fjord marsh edges', 'wire-strung city roofs'],
  plan: 'insect',
  motion: 'bob idle with a wing shiver; pounce attack (Tizzhawk swoops)',
  typeLogic:
    'Air and Bug: a hunting dragonfly on four wings. Electric/Normal branch: a city dragonfly that perches on live wires; its abdomen rings turn copper and its wing tips carry sparks.',
  palette: { base: '#3DB4A6', second: '#CDEFE4', accent: '#F0C83A', extra: '#2A3E4A' },
  typeCueSlot: 'second',
  shapeCues: {
    air: 'four long glassy wings raised in a wide X, swept by the wind',
    bug: 'big compound eyes, a ringed segmented abdomen and six thin jointed legs',
    electric: 'zigzag gold sparks on the wing tips and copper-gold rings on an abdomen raised like a rod',
    normal: 'a plain city insect shape: the same dragonfly, no other element',
  },
  hook: 'four long veined glass wings with a gold wing-spot near each tip, over a long ringed abdomen',
  anchors: [
    'teal body with slate rings on the abdomen',
    'four pale veined wings with gold wing-spots',
    'huge compound eyes on a small head',
  ],
  eyes: 'compound, two, very large and close-set on top of the head; amber-gold, faceted',
  stages: [
    {
      formId: formId('tizzfly'),
      name: 'Tizzfly',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air', 'bug'],
      change: 'base: a perched teal dragonfly, wings raised in an X, a long ringed abdomen and six thin legs',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('tizzwing'),
      name: 'Tizzglide',
      stage: 2,
      from: formId('tizzfly'),
      cls: 'm',
      scale: 1,
      types: ['air', 'bug'],
      change: 'A developing crest and the emerging markings of Tizzhawk',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('tizzhawk'),
      name: 'Tizzhawk',
      stage: 3,
      from: formId('tizzwing'),
      cls: 'm',
      scale: 1,
      types: ['air', 'bug'],
      change:
        'takes to the air: the body levels and lengthens, the wings spread flat and wide, and the legs grow spines and are held forward as a catching basket',
      anatomy: ['legs', 'jaws', 'wings', 'claws'],
      branchNote: 'Suggested condition: grows in open country away from towns.',
    },
    {
      formId: formId('tizzwire'),
      name: 'Tizzwire',
      stage: 3,
      from: formId('tizzwing'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'normal'],
      change:
        'raises its abdomen straight up like a lightning rod (copper-gold rings) and droops its wings flat, each tip ending in a spark',
      anatomy: ['legs', 'jaws', 'wings'],
      branchNote: 'Iron Capital regional branch. Suggested condition: grows while perched near city wires.',
    },
  ],
  lookAlikeWatch: [
    'Not the pilot beetle line: no domed wing cases, no oval shell; the body is a thin thorax and a long abdomen, the wings are four long narrow glassy blades.',
    'Not a moth or butterfly: no broad patterned wing panels, no feathery antennae; wings stay narrow and clear with one wing-spot each.',
    'Archetypes avoided: a red dragonfly with goggle eyes; a bee or wasp with a stinger; a fairy with insect wings.',
  ],
  nameNotes:
    'Tizz (a buzz, a dither) + fly; + hawk (dragonflies that hunt on the wing are called hawkers); + wire.',
  alternates: ['Tizzglide', 'Tazzler'],
  lore: 'On still evenings in the capital the wires hum a little louder wherever a Tizzwire has settled.',
};
