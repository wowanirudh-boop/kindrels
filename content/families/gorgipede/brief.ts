import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gorgipede'),
  version: 1,
  concept:
    'The wanderer of the canyon tombs: a colossal centipede whose armoured segments are carved like tomb lintels, rearing its head on huge venom-dripping fangs.',
  inspiration: [
    'giant desert centipedes: many-legged armoured segments, forcipule fangs, long antennae',
    'rock-cut canyon tombs and their carved stone lintels over each doorway',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the slot canyons', 'the tombs underground'],
  plan: 'myriapod',
  motion: 'slither idle (a ripple down the legs); strike attack with the fangs',
  typeLogic:
    'Poison: its forcipules drip an acid-green venom that etches stone; the tombs are carved by its passing.',
  palette: { base: '#8E3FA8', second: '#2E1838', accent: '#9BEF3C', extra: '#D9B8E8' },
  typeCueSlot: 'accent',
  shapeCues: { poison: 'acid-green venom drips from the fangs and acid eyes, violet armour' },
  hook: 'huge curved forcipule fangs dripping acid-green venom under a raised head',
  anchors: [
    'carved lintel plates on every segment',
    'pale jointed legs splayed from under the plates, alternating near and far, with tarsal hooks',
    'an armoured head shield and long thin swept-back antennae',
  ],
  eyes: 'keen, two, acid-green irises under a heavy head plate',
  stages: [
    {
      formId: formId('gorgling'),
      name: 'Gorgcoil',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['poison'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('mailpede'),
      name: 'Pedeplate',
      stage: 2,
      from: formId('gorgling'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change: 'A developing crest and the emerging markings of Gorgipede',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('gorgipede'),
      name: 'Gorgipede',
      stage: 3,
      from: formId('mailpede'),
      cls: 'colossal',
      scale: 1,
      types: ['poison'],
      change: 'single form: legendary',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Sandsift and other serpents are legless tubes; Gorgipede is plated, many-legged and fanged.',
    'Archetypes avoided: a purple sludge blob; a pink-and-purple wheel centipede that rolls; a cobra with a hood.',
    'The segments are separate carved plates with legs under each, never a plain tube.',
  ],
  nameNotes: 'Slot sw-leg-04. Gorge (canyon) + -pede (feet). Legendary: no shared family sound needed.',
  alternates: ['Gorgopede', 'Gravepede'],
  lore: 'Tomb doors in the canyons are said to be the old moults of Gorgipede, set up on end.',
};
