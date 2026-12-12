import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('micaflit'),
  version: 2,
  concept:
    'A big-eyed gliding canopy mammal whose furred glide membrane, stretched from neck to tail tip, sheds and regrows thin mica flakes; it sails between ruin pillars on the canopy updrafts.',
  inspiration: [
    'the colugo: a gliding mammal with large eyes, a short face and a furred membrane from the neck to the fingers, toes and tail tip',
    'mica: a rock mineral that splits into thin glassy silver-bronze sheets',
    'granite pillars of the Canopy Ruins, flecked with mica',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the rainforest canopy',
    'ruin pillars and the step-pyramid summits',
    'the rim of the great sinkhole',
  ],
  plan: 'chiropter',
  motion: 'sways while clinging to a trunk at stage 1, hovers on an updraft at stage 2; swoop attack',
  typeLogic:
    'Air: a glider whose whole body is a kite-shaped sail. Rock: granite-mottled fur and glassy mica flakes along the membrane; the final form grows stone plates on its shoulders.',
  palette: { base: '#9BB3C4', second: '#EEF2EC', accent: '#D6A85E', extra: '#647688' },
  typeCueSlot: 'second',
  shapeCues: {
    air: 'a kite-shaped glide membrane spread from neck to hands, feet and tail tip, with outstretched limbs',
    rock: 'angular silver mica flakes along the membrane edges with facet seams, granite flecks in the fur, stone shoulder plates on the final form',
  },
  hook: 'a glide membrane edged with flaking mica sheets',
  anchors: [
    'pale sky-slate fur with granite flecks',
    'large round amber eyes in a round head with a short rounded snout, a dark button nose and small round ears',
    'the kite-shaped membrane from neck to tail tip with mica flakes',
  ],
  eyes: 'large round eyes with amber irises set close together at the front of a round head; a short rounded snout and small round ears so the eyes lead the face',
  stages: [
    {
      formId: formId('micaflit'),
      name: 'Micaflit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air', 'rock'],
      change:
        'base: clings side-on to a trunk, the body diagonal, the forelimb gripping high and the hind limb low with dark claws, the slack membrane hanging like a loose cloak along the flank with mica flakes on its hem, the tail and tail membrane below and the head turned to the viewer',
      anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
    },
    {
      formId: formId('micaglint'),
      name: 'Micafleck',
      stage: 2,
      from: formId('micaflit'),
      cls: 'm',
      scale: 1,
      types: ['air', 'rock'],
      change: 'A developing crest and the emerging markings of Micaglide',
      anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
    },
    {
      formId: formId('micaglide'),
      name: 'Micaglide',
      stage: 3,
      from: formId('micaglint'),
      cls: 'm',
      scale: 1,
      types: ['air', 'rock'],
      change:
        'lets go and glides belly down in full spread: the membrane stretched taut as a kite between outstretched limbs and tail, fringed all along with mica flakes, with stone plates over the shoulders',
      anatomy: ['wings', 'jaws', 'floating', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: pilot Echolet, Choirwing and Hushfang and the Mittenfold line (bats): Micaflit has small rounded ears, no nose-leaf, no bat face or finger-strut wings; its membrane runs from neck to tail tip as one furred kite, and it clings upright rather than hanging.',
    'Archetypes avoided: a flying squirrel with a fluffy tail; a sugar-glider-like electric rodent; a stone gargoyle bat. It keeps big eyes, a short muzzle and visible clawed hands and feet.',
  ],
  nameNotes: 'Mica (the flaking mineral) + flit; mica + glide.',
  alternates: ['Micasail', 'Flakewing', 'Glimglide'],
  lore: 'Canopy kids collect the mica flakes a Micaglide sheds; held to the sun, a flake shows where the wind will blow tomorrow.',
};
