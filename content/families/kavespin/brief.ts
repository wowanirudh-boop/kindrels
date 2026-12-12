// Catalog slot: fj-x2-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kavespin'),
  version: 2,
  concept:
    'A sea-cave spider whose glossy ink-indigo abdomen is drawn out into a point like a drip of cave limestone, its tip pale above a wavy tide mark; it hunts the cave floor with long forelegs reaching ahead, and grown, it hangs head-down from a dripping silk line under the cave roof, legs curled round it like a cage and a silk-wrapped catch in its fangs.',
  inspiration: [
    'cave spiders (orb-weavers of cave mouths): a glossy round abdomen, long front legs, and a habit of hanging from a single line in the dark',
    'tide marks on sea-cave walls, dripstone and the drip of a cave at low water',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['sea caves', 'the drowned church'],
  plan: 'arachnid',
  motion: 'slow breathe (Kavelurk hovers, swaying on its line); pounce attack',
  typeLogic:
    'Dark: a hunter of lightless sea caves, ink-indigo with amber eyes and bone fangs, hanging head-down in the dark; the line and the curled leg cage carry the shape cue.',
  palette: { base: '#36345A', second: '#D9D2BE', accent: '#E8B84A', extra: '#F2E9D2' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'ink-indigo chitin, amber eyes, bone fangs, and (Kavelurk) a head-down hang from a silk line with legs curled like a cage',
  },
  hook: 'a glossy dripstone-pointed abdomen with a pale limestone tide cap, long forelegs reaching ahead',
  anchors: [
    'glossy ink-indigo abdomen drawn to a dripstone point, pale limestone above a wavy tide mark',
    'eight bent legs with pale limestone bands, the front pair longest',
    'bone-tipped fangs and big amber eyes at the front of the head',
  ],
  eyes: 'two, big and round at the front of the head, amber iris (lidded on Kavelurk)',
  stages: [
    {
      formId: formId('kavespin'),
      name: 'Kavespin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: crouched on the cave floor, side-on, a glossy dripstone abdomen tilted up behind a low head with big amber eyes, long front legs reaching forward',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kavetwist'),
      name: 'Kavetwist',
      stage: 2,
      from: formId('kavespin'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change: 'A developing crest and the emerging markings of Kavelurk',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kavelurk'),
      name: 'Kavelurk',
      stage: 3,
      from: formId('kavetwist'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'hangs head-down from a dripping silk line under a dripstone, seen face-on: the abdomen grows long and points up to the line, the legs spread wide and curl in below like a cage, and the front legs and bone fangs clutch a pale silk-wrapped catch (posture change, new feature)',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the other arachnids; this is the only ink-indigo one, the only one with a pointed dripstone abdomen, and the only one that hangs from a single line.',
    'Archetypes avoided: a green striped spider; a green spider with a face pattern on its back; a red-and-yellow striped long-legged spider. Not green, no face pattern, no stripes: one pale tide cap and one tide line on a pointed abdomen.',
  ],
  nameNotes: 'Kave (cave) + spin, lurk. Shared root: Kave-.',
  alternates: ['Tidespinner', 'Grottoweb'],
  lore: 'Fishers rowing into sea caves look for its pale tide cap first; where a Kavelurk hangs, the tide never reaches.',
};
