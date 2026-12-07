// Catalog slot: fj-x2-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kizzgrub'),
  version: 3,
  concept:
    'A heath-moor emperor-moth caterpillar whose bristle warts build static as it crawls through the heather; grown huge, it rears up like a sphinx and lightning arcs between its tufts.',
  inspiration: [
    'emperor moth caterpillars of northern heaths: bright green, ringed in black, each ring set with yellow warts carrying bristle tufts; the sphinx-like rearing threat pose',
    'static crackle in dry heather before a thunderstorm',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['heath and moor', 'pine islands'],
  plan: 'myriapod',
  motion: 'slither idle at stage 1, a rearing sway at stage 2; strike attack',
  typeLogic:
    'Grass: a leaf-green heather-eating caterpillar with gripping prolegs. Electric: the bristle tufts on its warts build static and crackle electric yellow, flaring larger once it rears.',
  palette: {
    base: '#58B83E',
    second: '#25282E',
    accent: '#FFDC3C',
    extra: '#E86A9C',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'a leaf-green segmented caterpillar body with stubby gripping prolegs',
    electric:
      'electric-yellow bristle tufts crackling from the wart on every ring, flaring larger when it rears',
  },
  hook: 'a leaf-green caterpillar ringed in near-black, each ring crowned with a pink wart whose bristles crackle electric yellow',
  anchors: [
    'a green caterpillar head capsule with a head seam, short antenna stubs, a dark mouth and mandibles',
    'near-black segment rings, each with a pink bristle wart',
    'stubby dark-soled green prolegs and near-black true legs',
  ],
  eyes: 'small bead eyes on Kizzgrub, keen on Kizzbristle; dark iris; on the side of the head capsule',
  stages: [
    {
      formId: formId('kizzgrub'),
      name: 'Kizzgrub',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass', 'electric'],
      change: 'base: a low crawling caterpillar, head up, a row of spark-tuft warts along its back',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kizzbristle'),
      name: 'Kizzbristle',
      stage: 2,
      from: formId('kizzgrub'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'electric'],
      change:
        'rears its front half upright like a sphinx on gripping prolegs, head tucked down and true legs held up in front; every wart flares a bigger sparking bristle tuft',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: myriapod-plan millipedes (Thrumbit, Voltmite) carry many legs and plates; Zoltpillar is a gold hair teardrop; Sumpcrawl is an acid-green centipede. This is the only leaf-green soft caterpillar, black-ringed with pink warts, and an upright rearing final.',
    'Archetypes avoided: a green caterpillar with a red antenna fork; a mushroom with a face (the former concept); a bee.',
  ],
  nameNotes: 'Kizz (the fizz of static) + grub, bristle. Shared root: Kizz-.',
  alternates: ['Kizzlarva', 'Kizzrear'],
  lore: 'Before a storm the heath is said to crackle where Kizzbristles stand up out of the heather.',
};
