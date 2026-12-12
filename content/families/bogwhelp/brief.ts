import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bogwhelp'),
  version: 1,
  concept:
    'A mangrove monitor-lizard drake: a long-snouted lizard with a flicking forked tongue, a very long whip tail and a ridge of keeled teal osteoderm plates from neck to tail; the final grows a heavier head and a ribbed neck frill.',
  inspiration: [
    'mangrove and water monitors: long necks, forked yellow tongues, sprawling clawed legs, keeled swimming tails',
    'crocodilian osteoderms: bony keeled plates set in rows along the back',
    'the frilled lizard that flares a ribbed collar when threatened',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove delta', 'tidal channels', 'the sunken customs house'],
  plan: 'drake',
  motion: 'a slow sprawling breathe with tongue flicks; lunges with the jaws',
  typeLogic:
    'Dragon: an old, deep-coloured reptile line; its keeled plate ridge and ribbed frill are the triangular plates of the dragon cue.',
  palette: { base: '#8E3446', second: '#EBD5BC', accent: '#2E9C93', extra: '#F2C14E' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon:
      'a ridge of triangular keeled plates and, at the final, a ribbed frill; deep saturated wine scales',
  },
  hook: 'a ridge of keeled teal osteoderm plates running from neck to tail',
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
      change:
        'base: a low sprawling monitor, belly near the ground, elbows and knees bent out, head raised on a long neck and a whip tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('boghowl'),
      name: 'Boghowl',
      stage: 2,
      from: formId('bogwhelp'),
      cls: 'm',
      scale: 1,
      types: ['dragon'],
      change: 'A developing crest and the emerging markings of Bogdragoon',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('bogdragoon'),
      name: 'Bogdragoon',
      stage: 3,
      from: formId('boghowl'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change: 'a heavier, deeper head and thicker jointed legs; a ribbed teal frill flares around the neck',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Brewdash (a sprinting sail-backed basilisk lizard, teal-green with an orange sail) has a back sail; Bogwhelp has no sail at all, only a low ridge of keeled plates, and is wine-red, low and sprawling on four legs.',
    'Roster: Raydrake and Platefist are the nearest heavy reptiles in the dex; neither has a plate ridge or a forked tongue.',
    'Archetypes avoided: a winged orange fire lizard; a blue sea serpent; a frilled dinosaur with a parasol. Bogwhelp has no wings, no flame and a ribbed collar, not a plated shield.',
  ],
  nameNotes:
    'Bog + whelp (a young dragon); bog + dragoon (an old word for a heavy soldier that echoes dragon).',
  alternates: ['Mirewhelp', 'Bogmonitor'],
  lore: 'Bogdragoons bask on the roof of the sunken customs house at low tide; the stilt towns count them as harbour guards.',
};
