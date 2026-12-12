import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('maltap'),
  version: 2,
  concept:
    'A shaggy night primate that taps on ruin stones and hollow trunks with one long skeletal finger, listening with huge bare ears for what hides inside; the walkway towns call its knock an omen.',
  inspiration: [
    'the aye-aye: a shaggy nocturnal lemur with huge leathery ears, round eyes, rodent-like teeth and a thin tapping middle finger',
    'door-knock omens in folklore: a knock at night that nobody made',
    'the overgrown step-pyramids of the Canopy Ruins and their hollow chambers',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the rainforest canopy at night',
    'overgrown step-pyramid ruins',
    'hollow trees by the vine-choked aqueduct',
  ],
  plan: 'climber',
  motion:
    'sway idle (the finger keeps tapping; Malgloom sways upright with the finger raised); pounce attack',
  typeLogic:
    'Dark: a nocturnal omen creature with night-slate shaggy fur, black leathery ears and glowing orange night eyes; it hunts by sound in the dark.',
  palette: { base: '#4B4E6B', second: '#CFC9BC', accent: '#F29A2E', extra: '#2A2735' },
  typeCueSlot: 'extra',
  shapeCues: {
    dark: 'night-slate shaggy fur frosted with pale guard hairs, huge black bare ears, round orange night eyes and a long thin black bony finger ending in a pale hooked claw',
  },
  hook: 'one long thin dark bony finger with a pale hooked claw, growing from a black palm: tapping ahead on all fours, then raised high overhead',
  anchors: [
    'night-slate shaggy fur with a frosted patch of pale guard hairs on the back, a pale face and a pale-tipped tail',
    'huge rounded black bare ears',
    'round orange eyes and two pale front teeth',
    'a big bushy tail',
  ],
  eyes: 'large round eyes with orange irises, wide open (night sight)',
  stages: [
    {
      formId: formId('maltap'),
      name: 'Maltap',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: a small shaggy climber creeping low on all fours, huge ears, a bushy tail curled up behind, one long finger reaching ahead to tap the ground',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('maltrush'),
      name: 'Maltrush',
      stage: 2,
      from: formId('maltap'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change: 'A developing crest and the emerging markings of Malgloom',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('malgloom'),
      name: 'Malgloom',
      stage: 3,
      from: formId('maltrush'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'rears upright on its hind legs: the long finger is raised high over its head, the bushy tail lifts into a tall plume behind the back, the ears grow much larger, and a mantle of pale guard hairs frosts the shoulders',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: pilot Echolet and Hushfang (mauve bats with huge ears): Maltap has no wings, a pale face, a bushy tail and long hands; its ears are black and bare.',
    'Archetypes avoided: a mischievous dark cat or fox; a long-fingered gremlin or imp; a ghostly hand creature. It stays a furred primate with a muzzle and teeth.',
  ],
  nameNotes:
    'Mal (ill-omened) + tap (its knock); mal + gloom. Renamed from Malomen: its first syllable clashed with Mazemite.',
  alternates: ['Mallknock', 'Moonrap', 'Mutterfinger'],
  lore: 'Walkway families leave a fruit by the door at night; if a Maltap knocks and takes it, bad luck has been paid off.',
};
