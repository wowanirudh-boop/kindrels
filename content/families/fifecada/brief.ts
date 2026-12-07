import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-1-22 (forms: sh-1-22 = fifecada), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fifecada'),
  version: 1,
  concept:
    'A summer cicada whose ribbed abdomen sings like a fife: a row of pale round drum organs along its side, under amber-veined wings folded like a roof.',
  inspiration: [
    'cicada and its singing tymbal organs',
    'bamboo fife and its row of finger stops',
    'the drone of a high summer afternoon',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 6,
    regions: ['terrace', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  },
  habitats: [
    'terrace orchards and bamboo groves',
    'Canopy Ruins treetops',
    'Starwell oasis palms',
    'Fjord Isles birch woods',
  ],
  plan: 'insect',
  motion: 'a fast buzzing bob; pounce attack',
  typeLogic:
    'Bug: a cicada with six jointed legs, a rostrum and veined wings; its song is the drum organs on its ribbed side.',
  palette: { base: '#3FA58C', second: '#CDEFE2', accent: '#F2B84B', extra: '#1F3A36' },
  typeCueSlot: 'base',
  shapeCues: { bug: 'a ribbed, segmented abdomen, paired jointed legs and veined folded wings' },
  hook: 'the ribbed singing side with its row of pale round drum organs, under folded amber-veined wings',
  anchors: [
    'teal-green body',
    'amber wings with dark veins and a pale edge',
    'big wide-set eyes with dark rims',
  ],
  eyes: 'compound, big and wide-set at the sides of a broad head, with dark rims; a short rostrum below',
  stages: [
    {
      formId: formId('fifecada'),
      name: 'Fifecada',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug'],
      change: 'single form: a stout cicada with thick clinging forelegs and a fife-like singing abdomen',
      anatomy: ['legs', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab and Seedroller (a green beetle line); Fifecada is teal with roof-folded amber wings and no shell cases or horn.',
    'Archetypes avoided: a cicada shed shell ghost; a ninja bug with blade arms; a cricket with a violin body.',
    'The drum organs are living round membranes on the side, not holes in a pipe; the body keeps legs, eyes and a rostrum.',
  ],
  nameNotes: 'Fife (a small flute) + cicada.',
  alternates: ['Cicafife', 'Drumcada'],
  lore: 'Terrace children time their summer naps by the Fifecada chorus: it stops at the hottest hour.',
};
