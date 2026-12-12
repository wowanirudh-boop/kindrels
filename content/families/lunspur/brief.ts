// Catalog slot: sh-2-33 (branch fj-rb-04: Lunswell)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lunspur'),
  version: 1,
  concept:
    'A spur-winged swan brawler of the fjord shallows: a bony horn juts from the bend of each wing, and it settles quarrels by boxing with its wings.',
  inspiration: [
    'spur-winged geese with a sharp horn at the wrist of each wing, and mute swans that buffet rivals with their wings',
    'a boxer in a high guard, fists up and chin tucked, at the bare-knuckle bouts of harbour fairs',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 4,
    regions: ['fjord', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'rock pools and kelp shallows of the fjord',
    'river stones under the canopy',
    'old harbour piers',
  ],
  plan: 'avian',
  motion:
    'bob idle with the neck swaying; swoop attack (Lunbrute throws a wing jab; Lunswell surges forward on a wave)',
  typeLogic:
    'Fighting: coral bony spurs at the wing wrists are its fists, and Lunbrute rears upright in a boxer guard with both bent wings held forward, spurs out like knuckles. Water (fjord branch): it swims low, wings arched over the back like sails, the spurs turn sea blue and a wave crest carries it.',
  palette: { base: '#4A4560', second: '#ECE4D2', accent: '#E2483A', extra: '#F2B33D' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting: 'horn spurs at the wing wrists, an upright high-guard stance, a wide planted footing',
    water: 'wings arched high over the back like sails, a low swimming hull and a curling wave crest',
  },
  hook: 'a coral bony spur jutting forward from the bend of each wing',
  anchors: [
    'slate-plum plumage with a cream throat band and cream flight feathers',
    'a long S-curved neck',
    'a coral wedge bill with a black knob at its base',
    'gold webbed feet',
  ],
  eyes: 'two gold eyes set high on a long head; a short serious mouth line along the bill',
  stages: [
    {
      formId: formId('lunspur'),
      name: 'Lunspur',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change:
        'base: a young swan standing on short gold legs, neck in a tight S, wings folded with a small coral spur poking forward from each wrist',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('lunclaw'),
      name: 'Lunfist',
      stage: 2,
      from: formId('lunspur'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change: 'A developing crest and the emerging markings of Lunbrute',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('lunbrute'),
      name: 'Lunbrute',
      stage: 3,
      from: formId('lunclaw'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'rears upright on a wide stance with a deep chest, neck drawn back, both wings bent forward in a high guard; adds big coral spurs held out like knuckles',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('lunswell'),
      name: 'Lunswell',
      stage: 3,
      from: formId('lunclaw'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'lies long and low on the water with the neck reaching forward, both wings arched high over the back like sails; the spurs and bill turn sea blue and a wave crest rides under it',
      anatomy: ['beak', 'wings', 'tail'],
      branchNote:
        'Fjord branch: evolves only while it lives in the fjord kelp shallows (levels up in fjord water at high tide).',
    },
  ],
  lookAlikeWatch: [
    'Roster: the sea duck line (Quiddle) is a round cream eider with a flat wedge bill; Lunspur is slate-plum with a long S neck, a knobbed coral bill and wrist spurs.',
    'Archetypes avoided: a punching kangaroo-like fighter; a karate bird with a headband; a plain white swan.',
    'Lunswell keeps the plum plumage, spurs and knobbed bill so it never reads as a separate swan species.',
  ],
  nameNotes: 'Lunge + spur; lunge + brute; lunge + swell. Shared sound: "lun".',
  alternates: ['Lunwing', 'Lunbuff'],
  lore: 'Ferrymen give a Lunbrute the whole slipway: it will box a rowing boat that drifts too close to its nest.',
};
