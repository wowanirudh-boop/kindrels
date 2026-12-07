// Catalog slot: sh-2-22
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lycespin'),
  version: 1,
  concept:
    'A heath orb-weaver that lives in the heather; its abdomen wears a lace pattern and it always carries a dew-beaded thread in its forelegs.',
  inspiration: [
    'garden and heath orb-weaver spiders with a leaf-shaped back pattern',
    'bobbin lace and dew-beaded webs on heather at dawn',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 3, regions: ['terrace', 'fjord', 'iron-capital'] },
  habitats: [
    'heather moor above the fjord',
    'dry-stone walls of the terraces',
    'old garden walls in the city',
  ],
  plan: 'arachnid',
  motion: 'breathe idle with a slow thread sway; pounce attack (Lyceweaver casts its web forward)',
  typeLogic:
    'Bug: an eight-legged spider with jointed, banded legs and a round segmented abdomen. The lace pattern and the beaded thread make it a weaver rather than a hunter.',
  palette: { base: '#B04A86', second: '#4E2147', accent: '#F6E7D8', extra: '#8FD6E8' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'eight jointed legs with knee seams arching above the body, a round raised abdomen with segment seams',
  },
  hook: 'a dew-beaded silk thread held up in the forelegs, which becomes a small orb web on Lyceweaver',
  anchors: [
    'heather-magenta abdomen with a cream lace folium pattern',
    'dark plum jointed legs with knee seams',
    'large round eyes with two small side eyes, and tiny fangs',
  ],
  eyes: 'round, large and glossy, two main eyes with two small plum side eyes above; tiny cream fangs below',
  stages: [
    {
      formId: formId('lycespin'),
      name: 'Lycespin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'base: a round heath spider with a big lace-backed abdomen, legs arching around it, holding one beaded thread up in its forelegs',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('lyceweaver'),
      name: 'Lyceweaver',
      stage: 2,
      from: formId('lycespin'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'stands tall on long arched legs with the abdomen tipped up behind; the thread has become a small beaded orb web held out like a fan',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other arachnids and the insect line (Grovescarab); keep eight legs, a round lace abdomen and the held thread or web.',
    'Archetypes avoided: a green spider with a face pattern on its back; a long-legged red spider hanging from its thread; a hairy tarantula.',
    'The web is held in the legs, never worn as a shield or a hat, so it never reads as an object.',
  ],
  nameNotes: 'Lyco- (wolf-spider root) blended with lace + spin; + weaver. Shared sound: "lyce".',
  alternates: ['Heatherspin', 'Dewlace'],
  lore: 'Moor folk say the dew on a Lyceweaver web shows tomorrow’s weather, one bead for each fair hour.',
};
