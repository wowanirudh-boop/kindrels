import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('thumpot'),
  version: 1,
  concept:
    'A river hippo that wrestles for its wallow: planted like a wrestler at first, then rearing up to box.',
  inspiration: [
    'hippopotamus: barrel body, stumpy four-toed legs, eyes, ears and nostrils on top of the head, huge gape and tusks',
    'a wrestler set low at the line, and a boxer raising both fists',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['muddy river mouths', 'tidal wallows'],
  plan: 'heavy',
  motion: 'slow heavy breathe; slam (Thumpot) and a rearing strike (Thumpjaw)',
  typeLogic:
    'Fighting: massive trapezoid shoulders, a wrestler then a boxer stance. Water: a wet glossy hide with teal droplets, and eyes, ears and nostrils on top of the head for lying low in water.',
  palette: { base: '#A86F78', second: '#EBC4BC', accent: '#2F94AE', extra: '#F4EBD6' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting: 'massive trapezoid shoulder plates over thick forelimbs; a wrestler then boxer stance',
    water: 'glossy wet hide with teal droplet marks running down the back; nostril and eye bumps on top',
  },
  hook: 'massive trapezoid forelimbs: planted like a wrestler at stage 1, raised in a boxer guard at stage 2',
  anchors: [
    'mauve glossy hide with a pale pink jaw and belly',
    'eye, ear and nostril bumps along the top of the head',
    'round four-toed feet with ivory nails',
  ],
  eyes: 'stern (lidded) with teal irises, set on top of the head',
  stages: [
    {
      formId: formId('thumpot'),
      name: 'Thumpot',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['fighting', 'water'],
      change: 'base: a barrel hippo set low with huge trapezoid shoulders, head forward, small tusk tips',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('thumpjar'),
      name: 'Thumpurn',
      stage: 2,
      from: formId('thumpot'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'water'],
      change: 'A developing crest and the emerging markings of Thumpjaw',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('thumpjaw'),
      name: 'Thumpjaw',
      stage: 3,
      from: formId('thumpjar'),
      cls: 'l',
      scale: 1,
      types: ['fighting', 'water'],
      change:
        'rears up in a three-point boxer stance: one forelimb planted, one raised forward in guard; the jaw gapes on long ivory tusks; scarred hide',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other heavy plan forms; keep the hippo head (top bumps, broad muzzle) and the trapezoid shoulders.',
    'Archetypes avoided: a sleepy blob that only sits; a big-bellied sumo bear; a hippo with a water-cannon back.',
  ],
  nameNotes: 'Wallow + pot (pot-bellied); wallow + maw. Shared "wallo-".',
  alternates: ['Wrestlepot', 'Mudmaw'],
  lore: 'Two Wallomaws settling a wallow can be heard across the whole estuary.',
};
