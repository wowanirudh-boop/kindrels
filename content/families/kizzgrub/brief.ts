// Catalog slot: fj-x2-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kizzgrub'),
  version: 2,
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
    'Grass: a leaf-green heather-eating caterpillar with gripping prolegs. Electric: its bristle warts are electric-yellow spark tufts, and lightning zigzags jump between them once it rears.',
  palette: { base: '#9CCB34', second: '#353B47', accent: '#FFD23C', extra: '#5E7A22' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'a leaf-green segmented caterpillar body with stubby gripping prolegs',
    electric: 'electric-yellow spark-star bristle tufts on every ring, and yellow zigzag bolts between them',
  },
  hook: 'a leaf-green caterpillar ringed in near-black, each ring crowned with an electric-yellow spark tuft',
  anchors: [
    'round green head with an olive mouth',
    'near-black segment rings',
    'stubby green prolegs and olive true legs',
  ],
  eyes: 'round on Kizzgrub, keen on Kizzbristle; dark iris; high on the round head',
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
        'rears its front half upright like a sphinx on gripping prolegs, true legs held up in front; bigger spark tufts and lightning bolts arcing between them',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: myriapod-plan millipedes (Thrumbit, Voltmite) carry many legs and plates; this is a soft caterpillar with few prolegs, round warts and an upright rearing final.',
    'Archetypes avoided: a green caterpillar with a red antenna fork; a mushroom with a face (the former concept); a bee.',
  ],
  nameNotes: 'Kizz (the fizz of static) + grub, bristle. Shared root: Kizz-.',
  alternates: ['Kizzlarva', 'Kizzrear'],
  lore: 'Before a storm the heath is said to crackle where Kizzbristles stand up out of the heather.',
};
