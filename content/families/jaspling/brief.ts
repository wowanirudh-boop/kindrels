// Catalog slot: sh-2-46; forms: jaspling=sh-2-46-a, jaspermaw=sh-2-46-b, jaspernight=sw-rb-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jaspling'),
  version: 1,
  concept:
    'A canyon drake whose dusky plum-grey hide is layered with jasper-red strata like a cut canyon wall; it flares a frilled-lizard umbrella frill to warn, and grown, it rears up on its hind legs like a displaying frilled lizard. On the Starwell night battlefields its jasper bands darken to dusk, with crescent horns and a hooked tail.',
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
    'Dragon: horns, triangular back plates, membrane wings and a dusky plum hide with jasper red. Jaspernight leaves Dragon for Dark: the plum hide stays but its jasper bands and horns darken to dusk, crescent horns and a hooked tail, hunting by night.',
  palette: { base: '#58465E', second: '#D2562E', accent: '#F0C77A', extra: '#F3E3C8' },
  typeCueSlot: 'second',
  shapeCues: {
    dragon: 'triangular jasper back plates, a ribbed umbrella neck frill, small horns and membrane wings',
    dark: 'crescent horns, a hooked scythe tail and folded wings, dark jasper bands on the plum body',
  },
  hook: 'a ribbed jasper-red umbrella frill fanned round the head',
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
        'base: a chubby four-legged drakelet with a half-open umbrella frill, small folded wings and small back plates',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('jasprout'),
      name: 'Jasprout',
      stage: 2,
      from: formId('jaspling'),
      cls: 'm',
      scale: 1,
      types: ['dragon'],
      change: 'A developing crest and the emerging markings of Jaspermaw',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('jaspermaw'),
      name: 'Jaspermaw',
      stage: 3,
      from: formId('jasprout'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'rears up on its hind legs with the tail braced on the ground and small clawed forelegs raised, the frill flared into a great jasper umbrella round an open maw, wings half-spread low behind (posture change)',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('jaspernight'),
      name: 'Jaspernight',
      stage: 3,
      from: formId('jasprout'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'the plum hide stays, with darker jasper bands and a dusk-gold horn colour; crouched low with wings folded like a cloak, the frill kept, two crescent horns and a tail ending in a raised hook',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      branchNote:
        'Regional branch (Starwell only, slot sw-rb-02): Jaspling levelled up at night on the Starwell battlefields.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Raydrake (ray plan, teal with coral): Jaspling is plum, not teal, with four legs, a neck frill and red strata bands, no ray wings.',
    'Archetypes avoided: an orange fire lizard that becomes a winged dragon (no flame tail, not orange); a blue dragon with a fin-ear crest; a teal four-legged dragon with great red wings (plum not teal, the final rears up on two legs and its wings stay small and low behind the frill).',
    'The frill is a ribbed fan of skin lobes, never a collar.',
  ],
  nameNotes: 'Jasper (the banded red stone) + -ling; jasper + maw (a jaw); jasper + night.',
  alternates: ['Frillstrata', 'Canyrake'],
  lore: 'Canyon guides read the cliff strata and the Jaspermaw frill the same way: red means turn back.',
};
