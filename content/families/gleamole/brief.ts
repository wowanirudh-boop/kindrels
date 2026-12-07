import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gleamole'),
  version: 1,
  concept:
    'A golden mole that swims through dune sand behind a leathery nose shield, digging with huge curved claws; its fur takes on an oily teal sheen as it grows.',
  inspiration: [
    'desert golden moles that "swim" through loose dune sand',
    'iridescent sheen on the fur of golden moles and on oil-slicked beetles',
    'a prospector’s shovel and pick',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the dune sea', 'slot canyons'],
  plan: 'round',
  motion: 'bob idle (sniffing with the shield); pounce attack (Gleamburrow slams claws-first)',
  typeLogic:
    'Terra: a burrower that lives inside the sand, a flat-bottomed mound of earth-gold fur. Normal: a plain, everyday desert animal with no elemental power.',
  palette: { base: '#E0A82E', second: '#8A3F1E', accent: '#2FB5A8', extra: '#F29AA0' },
  typeCueSlot: 'base',
  shapeCues: {
    terra: 'a flat-bottomed mound body, shovel claws, ochre-gold',
    normal: 'plain round furred mass, soft wedges',
  },
  hook: 'stout forelimbs with huge curved digging claws, under a pink leathery nose shield',
  anchors: [
    'round gold-furred body with fur tufts',
    'pink leathery nose shield',
    'small squinting eyes in the fur',
  ],
  eyes: 'sleepy (squinting slits under the fur), two, small and set just above the nose shield',
  stages: [
    {
      formId: formId('gleamole'),
      name: 'Gleamole',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'normal'],
      change: 'base: a round gold furball sitting up, two big curved claws on each stout forelimb',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('gleamburrow'),
      name: 'Gleamburrow',
      stage: 2,
      from: formId('gleamole'),
      cls: 's',
      scale: 1,
      types: ['terra', 'normal'],
      change:
        'a long, low digging mound with huge three-bladed shovel claws planted forward; adds an iridescent teal sheen across the back fur',
      anatomy: ['legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: round fur forms (Echolet); keep the claws and nose shield as the read, no ears.',
    'Archetypes avoided: a brown mole that pokes its head out of a hole; a pink-nosed sand mole with three heads; a clawed ground mole with a drill nose.',
  ],
  nameNotes:
    'Slot sw-x2-03. Gleam (gold sheen) + mole; gleam + burrow. Shared morpheme: "gleam". Renamed from Gildmole, whose first syllable matched Gillsprig in the same region.',
  alternates: ['Gildmole', 'Goldig'],
  lore: 'Prospectors follow a Gleamburrow’s ripples in the dunes, because it always digs towards buried star-glass.',
};
