// Catalog slot: fj-x2-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kavespin'),
  version: 2,
  concept:
    'A sea-cave spider whose glossy round abdomen carries pale tide lines; it hunts the cave floor with long forelegs reaching ahead, and grown, it hangs head-down from a dripping silk line under the cave roof, legs folded round it like a cage.',
  inspiration: [
    'cave spiders (orb-weavers of cave mouths): a glossy round abdomen, long front legs, and a habit of hanging from a single line in the dark',
    'tide marks on sea-cave walls, dripstone and the drip of a cave at low water',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['sea caves', 'the drowned church'],
  plan: 'arachnid',
  motion: 'slow breathe (Kavelurk hovers, swaying on its line); pounce attack',
  typeLogic:
    'Dark: a hunter of lightless sea caves, dark slate-green with bone fangs, hanging head-down in the dark; the line and the folded leg cage carry the shape cue.',
  palette: { base: '#2B4A48', second: '#CDE6DB', accent: '#9479B4', extra: '#E9DDC2' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'dark slate-green chitin, bone fangs, and (Kavelurk) a head-down hang from a silk line with legs folded like a cage',
  },
  hook: 'a glossy round slate-green abdomen crossed by pale wavy tide lines; Kavelurk hangs it head-down from a dripping silk line',
  anchors: [
    'glossy round abdomen with pale wavy tide lines',
    'eight bent legs with sea-foam bands, the front pair longest',
    'bone-tipped fangs and violet eyes',
  ],
  eyes: 'two, round (stern on Kavelurk), muted violet iris; a small violet simple eye on the head of Kavespin',
  stages: [
    {
      formId: formId('kavespin'),
      name: 'Kavespin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: standing on the cave floor, a big glossy tide-lined abdomen raised behind a low head, long front legs reaching forward',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kavelurk'),
      name: 'Kavelurk',
      stage: 2,
      from: formId('kavespin'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'hangs head-down from a dripping silk line under a dripstone, abdomen up, legs folded down round its body like a cage; seen face-on (posture change)',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the other arachnids; this is the only slate sea-green one, the only one with a glossy round tide-lined abdomen, and the only one that hangs from a single line.',
    'Archetypes avoided: a green spider with a face pattern on its back; a red-and-yellow striped long-legged spider. No face pattern, no stripes: wavy tide lines only.',
  ],
  nameNotes: 'Kave (cave) + spin, lurk. Shared root: Kave-.',
  alternates: ['Tidespinner', 'Grottoweb'],
  lore: 'Fishers rowing into sea caves look for its pale tide lines first; where a Kavelurk hangs, the tide never reaches.',
};
