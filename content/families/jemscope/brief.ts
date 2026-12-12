// Catalog slot: sw-x1-01; forms: jemscope=sw-x1-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jemscope'),
  version: 1,
  concept:
    'A quick, stargazing tarsier of the observatory range: great round eyes, long padded fingers, constellation dots in its indigo fur, and a long tail whose curl rings a pale moon orb.',
  inspiration: [
    'tarsier and slow loris: enormous forward eyes, long fingers with round pads, crouched clinging pose',
    'an observatory telescope sighting the moon, and star-chart constellations',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['observatory domes and scaffolds', 'rocky ledges of the observatory range at night'],
  plan: 'climber',
  motion: 'a slow sway while it stares; pounces with its long fingers spread',
  typeLogic:
    'Astra: a night watcher of the sky; its fur carries constellation dot clusters and its tail rings a small pale moon like an orbit.',
  palette: { base: '#3A3D7C', second: '#CFCAE8', accent: '#F4E6A6', extra: '#E9A7B6' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra:
      'a tail curl orbiting a pale moon orb; pale dot clusters joined by a constellation line on the back',
  },
  hook: 'a long tail curling up into a ring around a pale moon orb',
  anchors: [
    'huge round moon-gold eyes in a pale face mask',
    'big round thin ears',
    'long fingers and toes ending in pink round pads',
    'constellation dots on the indigo back',
  ],
  eyes: 'wide: enormous round forward eyes with moon-gold irises, the face built round them',
  stages: [
    {
      formId: formId('jemblink'),
      name: 'Jemblink',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('farspark'),
      name: 'Farspark',
      stage: 2,
      from: formId('jemblink'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change: 'A developing crest and the emerging markings of Jemscope',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('jemscope'),
      name: 'Jemscope',
      stage: 3,
      from: formId('farspark'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change: 'single form: a crouched stargazer on long arms, tail ringing a moon orb overhead',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Heedkit also carries indigo star dots; Jemscope is dark indigo with a pale mask, crouched on long arms, and its tail rings an orb.',
    'Archetypes avoided: a big-eyed psychic primate with a spoon; a ghost-eyed lemur; a moon rabbit. No crescent forehead mark.',
    'The moon orb is held by the tail curl, not worn or carried as a tool.',
  ],
  nameNotes: 'Gem (a bright star) + scope (telescope): the stargazer.',
  alternates: ['Moonsier', 'Orbiteye'],
  lore: 'Astronomers say a Jemscope blinks once for every shooting star it sees.',
};
