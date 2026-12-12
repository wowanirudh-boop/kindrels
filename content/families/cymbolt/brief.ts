import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cymbolt'),
  version: 2,
  concept:
    'A storm lizard that roosts on the tidal lighthouse: a teal frilled lizard with rib-wings like a gliding lizard; when a storm comes it flings open a round brass neck frill like a struck cymbal, rears up and runs on its hind legs with the rib-wings spread and lightning crackling in the webs.',
  inspiration: [
    'the frilled lizard, which flares a round neck frill and runs upright on its hind legs',
    'gliding (flying) lizards, whose wings are skin stretched over long movable ribs',
    'a brass crash cymbal with hammered rings, and forked lightning over a flat delta',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 3,
    regions: ['tidewater', 'starwell', 'first-wilds'],
  },
  habitats: ['the tidal lighthouse gallery', 'storm-lashed headlands', 'high open plains before a storm'],
  plan: 'drake',
  motion: 'breathe idle with the frill and rib-wings half-lifted and a slow tail sway; swoop attack',
  typeLogic:
    'Dragon: short swept horns on a scaled reptile that spreads wings. Electric: the brass frill rings like a cymbal (the thunderclap) and forked lightning runs through the rib-wing webs.',
  palette: { base: '#2A6B70', second: '#CFE6E0', accent: '#F2C230', extra: '#F3EBD3' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'short swept-back horns and wings on a scaled four-legged reptile',
    electric:
      'a round brass frill disc with hammered rings and spines, and forked zigzag lightning in the rib-wing webs',
  },
  hook: 'a round brass cymbal frill around the neck: half raised as a collar on the hatchling, flung open as a full disc on the adult',
  anchors: [
    'storm-teal scales with a sea-mist belly',
    'the brass frill with radiating spines',
    'rib-wings: pale webbing over long ribs along the flanks',
  ],
  eyes: 'keen with a brass-yellow iris, two, set on the side of a long lizard head',
  stages: [
    {
      formId: formId('cymbolt'),
      name: 'Cymbolt',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon', 'electric'],
      change:
        'base: a hatchling crouched on four clawed legs, neck raised, its brass frill half raised behind the head like a collar and its rib-wings still folded along the flanks as short ribbed buds; stubby horns',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('cymcharge'),
      name: 'Cymcharge',
      stage: 2,
      from: formId('cymbolt'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'electric'],
      change: 'A developing crest and the emerging markings of Cymbastorm',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('cymbastorm'),
      name: 'Cymbastorm',
      stage: 3,
      from: formId('cymcharge'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'electric'],
      change:
        'rears up and runs on its hind legs with the forelegs held up; the brass frill opens into a full round cymbal disc around the head and the rib-wings spread wide like sails with forked lightning in the webs; longer swept horns',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the Raydrake (teal ray with one broad wing) and Claydrake (horned mudskipper); Cymbolt is a frilled lizard with rib-wings and a round brass frill, not a bat-winged dragon.',
    'Archetypes avoided: a generic blue bat-winged dragon (no finger-boned wings, no blue); an orange winged fire lizard with a flame at the tail tip; a yellow electric mouse. No flame or spark on the tail tip.',
    'The lightning sits inside the wing webs as veins, never as a sticker or a bolt held like an object.',
  ],
  nameNotes: 'Cymb- (cymbal crash, thunder) + bolt; cymbal + storm. Shared sound: "cymb".',
  alternates: ['Thundrake', 'Clashwing'],
  lore: 'Lighthouse keepers say the lamp is never lit on nights a Cymbastorm spreads its wings over the gallery, because the sky lights the sea for it.',
};
