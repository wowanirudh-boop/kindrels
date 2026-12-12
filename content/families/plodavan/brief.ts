import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('plodavan'),
  version: 1,
  concept:
    'The wanderer legendary: a gentle giant grazer that walks the sea floor beneath the Sky Shelf with its head among the islands, cream-woolled and shaggy-maned, on long stilt legs, carrying three cumulus wool tufts on its back that islanders mistake for weather.',
  inspiration: [
    'giraffes and long-necked browsers (stilt legs, a near-vertical neck, a small head)',
    'llama and alpaca wool and soft ears',
    'cumulus clouds with flat bases drifting in a row',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the sea and shore beneath the Sky Shelf', 'low equatorial islands'],
  plan: 'longneck',
  motion: 'slow sway of the long neck, the cloud tufts bobbing; strike attack, a sweeping head butt',
  typeLogic:
    'Normal: a plain, gentle animal of warm neutrals and soft round shapes; its strangeness is only its size.',
  palette: { base: '#EADCC8', second: '#8C7563', accent: '#E79A8A', extra: '#FBFAF6' },
  typeCueSlot: 'base',
  shapeCues: {
    normal: 'plain round wool masses and soft wedges in warm cream, three soft cumulus puffs on the back',
  },
  hook: 'three billowy flat-based cumulus wool tufts riding the back with a trailing mist wisp, under a tall neck with a long shaggy front mane',
  anchors: [
    'cream wool with a scalloped fringe',
    'long stilt legs: woolly upper legs, bare taupe shanks, wool feathering over split hooves',
    'a long shaggy wool mane down the front of the neck and a tufted tail',
    'small llama-like head with long soft ears and a pink nose',
  ],
  eyes: 'gentle and heavy-lidded, small, on the side of the head',
  stages: [
    {
      formId: formId('plodlet'),
      name: 'Plodmoss',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('caravanter'),
      name: 'Caravorn',
      stage: 2,
      from: formId('plodlet'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Plodavan',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('plodavan'),
      name: 'Plodavan',
      stage: 3,
      from: formId('caravanter'),
      cls: 'colossal',
      scale: 1,
      types: ['normal'],
      change:
        'single form: a woolly long-necked grazer in a slow stride on stilt legs with feathered split hooves, a shaggy front mane, and three billowy cumulus tufts trailing mist along its back',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Pomagrove (its legendary pair) and the wool herd bugs of the meadow islands - Plodavan is tall and upright on stilts, never low and green.',
    'Not a sheep or a cloud with legs: the long neck and the small eared head carry the read; the clouds are three separate tufts on the back.',
    'Archetypes avoided: a white-and-blue sky dragon on cloud wings; a woolly sheep that sparks.',
  ],
  nameNotes: 'Plod + caravan. Pronounced PLOD-a-van.',
  alternates: ['Ploddercloud', 'Palanquill', 'Pastureel'],
  lore: 'Weather-watchers on the low islands count three clouds in a row moving against the wind and say Plodavan is walking by, so the fishing boats stay home.',
};
