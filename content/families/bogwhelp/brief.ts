import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bogwhelp'),
  version: 1,
  concept:
    'A mangrove monitor-lizard drake: a long-snouted lizard with a flicking forked tongue, a long muscular swimming tail and a sail of fin-rays along its back; the final grows a heavy jaw and a neck frill.',
  inspiration: [
    'mangrove and water monitors: long necks, forked yellow tongues, sprawling clawed legs, keeled swimming tails',
    'ancient sail-backed reptiles with a membrane stretched over long spines',
    'the frilled lizard that flares a ribbed collar when threatened',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove delta', 'tidal channels', 'the sunken customs house'],
  plan: 'drake',
  motion: 'a slow sprawling breathe with tongue flicks; lunges with the jaws',
  typeLogic:
    'Dragon: an old, deep-coloured reptile line with a fin-rayed sail; its frill and sail are the triangular plates and spines of the dragon cue.',
  palette: { base: '#8E3446', second: '#EBD5BC', accent: '#2E9C93', extra: '#F2C14E' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon:
      'a sail of tall triangular fin-ray spines and, at the final, a ribbed frill; deep saturated wine scales',
  },
  hook: 'a teal sail of fin-rays along the back',
  anchors: [
    'deep wine scales with a cream belly and jaw',
    'a long snout with a yellow forked tongue',
    'a long muscular tail with a keel',
  ],
  eyes: 'keen with gold irises; a long mouth line along the snout, a nostril near the tip',
  stages: [
    {
      formId: formId('bogwhelp'),
      name: 'Bogwhelp',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon'],
      change: 'base: a sprawling monitor with its head raised, a five-ray sail and a long low tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('bogdragoon'),
      name: 'Bogdragoon',
      stage: 2,
      from: formId('bogwhelp'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'stands high on its legs with a heavy, deep jaw; a ribbed teal frill flares around the neck and the sail grows tall',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Brewdash (a sprinting sail-backed basilisk lizard, teal-green with an orange sail) shares a sail; Bogwhelp is wine-red, low and sprawling on four legs, with a teal sail and no head crest.',
    'Roster: Raydrake and Platefist are the nearest heavy reptiles in the dex; neither has a sail or a forked tongue.',
    'Archetypes avoided: a winged orange fire lizard; a blue sea serpent; a frilled dinosaur with a parasol. Bogwhelp has no wings, no flame and a ribbed collar, not a plated shield.',
  ],
  nameNotes:
    'Bog + whelp (a young dragon); bog + dragoon (an old word for a heavy soldier that echoes dragon).',
  alternates: ['Mirewhelp', 'Bogmonitor'],
  lore: 'Bogdragoons bask on the roof of the sunken customs house at low tide; the stilt towns count them as harbour guards.',
};
