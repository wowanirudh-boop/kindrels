// Catalog slot: sh-2-06 (branch fj-rb-02: Leamstorm)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('leamling'),
  version: 1,
  concept:
    'A lighthouse sea-drake: the hatchling carries a glowing lantern in its throat; the grown drake lifts a lamp crest that throws a beam over the fjord.',
  inspiration: [
    'lighthouse lanterns: a glass lamp room behind iron glazing bars',
    'sea dragons of coastal folklore and the glassy colour of sea-worn bottle glass',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 2, regions: ['terrace', 'fjord'] },
  habitats: ['Fjord Isles lighthouse skerries', 'Terrace lake headlands'],
  plan: 'drake',
  motion: 'breathes with a pulsing throat glow and swoops; Leamstorm lunges with its wings raised',
  typeLogic:
    'Light: a warm glowing throat lantern with glazing bars, and on Leamdrake a glowing lens set in a bony crest. Dragon and Electric (Leamstorm): the crest splits into a jagged lightning fork and the wing edges turn saw-toothed.',
  palette: { base: '#6CC4B6', second: '#EEF5E4', accent: '#FFD45A', extra: '#2D6B78' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a round glowing lantern globe with glazing bars, a lens-like crest',
    dragon: 'a long neck, ribbed membrane wings and a raised drake head with horns',
    electric: 'a jagged forked crest and saw-toothed wing edges',
  },
  hook: 'a glowing lighthouse lantern in the throat, with glazing bars, kept on every form',
  anchors: [
    'sea-glass aqua scales with a pale belly',
    'deep teal membrane wings with finger struts and a teal tail fin',
    'round bright eyes with teal irises',
  ],
  eyes: 'round and bright with teal irises; Leamstorm narrows them to keen',
  stages: [
    {
      formId: formId('leamling'),
      name: 'Leamling',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['light'],
      change:
        'base: a round hatchling with a big head, stubby clawed legs, small teal wings and a lantern throat',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('leamglint'),
      name: 'Leamshine',
      stage: 2,
      from: formId('leamling'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'A developing crest and the emerging markings of Leamdrake',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('leamdrake'),
      name: 'Leamdrake',
      stage: 3,
      from: formId('leamglint'),
      cls: 'l',
      scale: 1,
      types: ['light'],
      change:
        'rears up on its hind legs with one forefoot raised, a long raised neck and wings spread up and back; adds a bony swept-back crest with a glowing lens set in it',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('leamstorm'),
      name: 'Leamstorm',
      stage: 3,
      from: formId('leamglint'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'electric'],
      change:
        'a low lunging storm-drake, head thrust forward and wings raised high with saw-toothed edges; adds a forked lightning crest',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
      branchNote: 'Fjord only: grows during a thunderstorm on the fjord (regional branch fj-rb-02).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Raydrake and Vaultmanta (teal dragon rays); Leamling stands on four clawed legs and keeps the lantern throat.',
    'Archetypes avoided: an orange fire lizard with a flame tail; a blue sea serpent with fin ears; an electric eel dragon.',
    'The lantern is a glowing body part with glazing bars, never a carried lamp.',
  ],
  nameNotes: 'Leam (an old word for a gleam of light) + -ling; leam + drake; leam + storm.',
  alternates: ['Lampwyrm', 'Gleamdrake'],
  lore: 'Keepers say the first lighthouse was built where a Leamdrake slept each night.',
};
