import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bolidray'),
  version: 1,
  concept:
    'A legendary star-manta that leaps from the night estuary: its back carries constellations, and it falls back into the water trailing a meteor from its tail.',
  inspiration: [
    'manta rays breaching at night: cephalic fins, swept wings, white shoulder chevrons',
    'shooting stars and meteor trails; star charts joined by lines',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['the night estuary', 'open water off the tidal lighthouse'],
  plan: 'ray',
  motion: 'slow swimming glide; swoops down like a falling star',
  typeLogic:
    'Astra: a sky creature that lives in the water: its back is a star chart, its tail burns like a meteor. It is one of a sky pair with Brontegale, the storm bird.',
  palette: { base: '#2E3A78', second: '#E6EAF7', accent: '#F6C453', extra: '#7FD8F2' },
  typeCueSlot: 'base',
  shapeCues: {
    astra:
      'pale star dots joined into a constellation across an indigo back, and an orbit-like arc of the raised wing; a meteor tail',
  },
  hook: 'a long whip tail that burns into a gold meteor trail behind a leaping indigo manta',
  anchors: [
    'deep indigo back with a pale belly and pale shoulder chevrons',
    'constellation of pale stars joined by fine lines',
    'curled cephalic fins',
  ],
  eyes: 'keen with cyan irises, set on the sides of the head behind the cephalic fins',
  stages: [
    {
      formId: formId('coalskip'),
      name: 'Coalskip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'tail', 'floating', 'wings', 'jaws'],
    },
    {
      formId: formId('streakfin'),
      name: 'Streakfin',
      stage: 2,
      from: formId('coalskip'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change: 'A developing crest and the emerging markings of Bolidray',
      anatomy: ['fins', 'tail', 'floating', 'wings', 'jaws'],
    },
    {
      formId: formId('bolidray'),
      name: 'Bolidray',
      stage: 3,
      from: formId('streakfin'),
      cls: 'xl',
      scale: 1,
      types: ['astra'],
      change:
        'legendary final form: a breaching manta with one wing raised, a constellation back and a meteor tail',
      anatomy: ['fins', 'tail', 'floating', 'wings', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Kiteray and Vaultmanta are flat, teal and horned, drawn level; Bolidray is indigo, hornless, leaping nose-up with one wing raised and a burning tail.',
    'Archetypes avoided: a manta with a fish clinging under it; a manta that flies with a skyward tail; a blue fish with a star on its head.',
  ],
  nameNotes: 'Bolide (a bright meteor) + ray.',
  alternates: ['Starmanta', 'Meteoray'],
  lore: 'On still nights the estuary flashes once, and a star falls upward; fishers make a wish before the splash.',
};
