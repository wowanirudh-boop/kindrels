// Catalog slot: sh-2-46; forms: jaspling=sh-2-46-a, jaspermaw=sh-2-46-b, jaspernight=sw-rb-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jaspling'),
  version: 1,
  concept:
    'A canyon drake whose hide is layered in teal and jasper-red strata like a cut canyon wall; it flares a frilled-lizard neck frill to warn, and grows great banded membrane wings. On the Starwell night battlefields its jasper bands darken to dusk, with crescent horns and a hooked tail.',
  inspiration: [
    'frilled lizard: the umbrella neck frill flared in display',
    'red jasper and banded canyon strata',
    'pterosaur and bat membrane wings with finger bones',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
    tier: 6,
    regions: ['terrace', 'starwell', 'canopy', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['canyon walls and ledges', 'mesa tops', 'the Starwell night battlefields (Jaspernight)'],
  plan: 'drake',
  motion: 'breathe idle with the frill twitching; swoop attack (Jaspernight pounces)',
  typeLogic:
    'Dragon: horns, triangular back plates and deep saturated teal with jasper red. Jaspernight leaves Dragon for Dark: the teal hide stays but its jasper bands and horns darken to dusk, crescent horns and a hooked tail, hunting by night.',
  palette: { base: '#1F6F73', second: '#C2523A', accent: '#F0C77A', extra: '#F3E3C8' },
  typeCueSlot: 'second',
  shapeCues: {
    dragon: 'triangular jasper back plates, a ribbed neck frill, small horns and membrane wings',
    dark: 'crescent horns, a hooked scythe tail and folded wings, dark jasper bands on the teal body',
  },
  hook: 'a ribbed jasper-red neck frill fanned behind the head',
  anchors: [
    'jasper-red strata bands on the hide',
    'triangular jasper back plates along the spine',
    'cream belly and ochre horns and claws',
  ],
  eyes: 'round on Jaspling, keen on the finals; ochre irises; mouth a jaw seam',
  stages: [
    {
      formId: formId('jaspling'),
      name: 'Jaspling',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon'],
      change:
        'base: a chubby four-legged drakelet with a half-open frill, stubby wings and small back plates',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('jaspermaw'),
      name: 'Jaspermaw',
      stage: 2,
      from: formId('jaspling'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'a long raised neck with the frill flared wide, great banded membrane wings spread high, a heavy jaw',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('jaspernight'),
      name: 'Jaspernight',
      stage: 2,
      from: formId('jaspling'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'the teal hide stays, with darker jasper bands and a dusk-gold horn colour; crouched low with wings folded like a cloak, the frill kept, two crescent horns and a tail ending in a raised hook',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-02): Jaspling levelled up at night on the Starwell battlefields.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Raydrake (ray plan, teal with coral) shares the teal: Jaspling has four legs, a neck frill and red strata bands, no ray wings.',
    'Archetypes avoided: an orange fire lizard that becomes a winged dragon (no flame tail, teal not orange); a blue dragon with a fin-ear crest.',
    'The frill is a ribbed fan of skin lobes, never a collar.',
  ],
  nameNotes: 'Jasper (the banded red stone) + -ling; jasper + maw (a jaw); jasper + night.',
  alternates: ['Frillstrata', 'Canyrake'],
  lore: 'Canyon guides read the cliff strata and the Jaspermaw frill the same way: red means turn back.',
};
