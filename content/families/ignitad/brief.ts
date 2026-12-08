import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-3-13 (forms: sh-3-13-a = ignitad, sh-3-13-b = ignisage, sh-3-13-c = ignaugur, te-rb-04 = ignilorn), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('ignitad'),
  version: 1,
  concept:
    'A hot-spring newt whose external gill frills burn like flame fronds; it sits as still as a meditator and reads minds through a pigment eye-spot on its brow.',
  inspiration: [
    'axolotl and its feathery external gills',
    'fire salamander legends and its spotted skin',
    'steaming mountain hot springs and still meditation',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 3, regions: ['tidewater', 'terrace', 'iron-capital'] },
  habitats: ['Terrace Highlands hot springs', 'Tidewater warm tide pools', 'Iron Capital boiler canals'],
  plan: 'saurian',
  motion: 'slow breathe idle with the gill flames flickering; lunge attack',
  typeLogic:
    'Psychic: a calm, unblinking meditator with a violet eye-spot on the brow. Fire: the gill fronds burn like flames in the hot springs. The Terrace branch drowns in the cold glacier lake and becomes a Ghost/Water veil-newt.',
  palette: { base: '#E2475E', second: '#FFE6C4', accent: '#FF7A2F', extra: '#7B4FC9' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'a round violet eye-spot on the brow and paired, symmetric frond fans',
    fire: 'teardrop flame fronds with cream hot cores fanning from both sides of the head',
    ghost: 'a tail and hind half that dissolve into a scalloped veil of smoke; hollow glow eyes',
    water: 'long fin curves along the back and a paddle tail',
  },
  hook: 'flame-frond gills fanning out on both sides of the head',
  anchors: [
    'ember-rose newt body with a warm cream belly and chin',
    'a violet pigment eye-spot on the brow',
    'splayed legs with four-fingered hands and a flat paddle tail',
  ],
  eyes: 'gentle, half-lidded and calm, violet irises, set at the front of a wide flat head; a long closed smile',
  stages: [
    {
      formId: formId('ignitad'),
      name: 'Ignitad',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic', 'fire'],
      change: 'base: a small big-headed newt with three short flame frills a side and a paddle tail',
      anatomy: ['legs', 'tail', 'jaws', 'hands'],
    },
    {
      formId: formId('ignisage'),
      name: 'Ignisage',
      stage: 2,
      from: formId('ignitad'),
      cls: 's',
      scale: 1,
      types: ['psychic', 'fire'],
      change:
        'a long low body in a sprawling high-walk, the head raised on a neck; the frills grow into three long flame fronds a side streaming up and back; adds a dorsal crest fin',
      anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
    },
    {
      formId: formId('ignaugur'),
      name: 'Ignaugur',
      stage: 3,
      from: formId('ignisage'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'fire'],
      change:
        'a big salamander that sits upright in a meditation pose, legs folded and hands pressed together; the fronds form a sunburst crown of gill flames and a glowing third eye-spot opens on the brow; a crested back and a long tail curled on the ground',
      anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins'],
    },
    {
      formId: formId('ignilorn'),
      name: 'Ignilorn',
      stage: 3,
      from: formId('ignisage'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'water'],
      change:
        'the drowned glacier-lake form: the same ember-rose newt, paled at the belly, rears up and hovers with forelimbs spread and the flame fronds flared wide; hollow glow eyes, a violet back fin, and the hind legs and tail dissolve into a scalloped violet veil of smoke',
      anatomy: ['legs', 'tail', 'jaws', 'hands', 'fins', 'floating'],
      branchNote:
        'Terrace Highlands only: Ignisage levels up in the glacier lake water (climate cold; the glacier-water habitat once Terrace habitats are registered).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Sandsift and other low reptiles; the frond fans on the head and the paddle tail keep it apart.',
    'Archetypes avoided: a smiling pink axolotl water starter; a fire lizard with a flame on its tail tip; a psychic creature with a forehead gem.',
    'The eye-spot is a flat pigment ring, never a jewel; the flames grow from the gills, never from the tail tip.',
  ],
  nameNotes:
    'Ignis (fire) + tad(pole); ignis + sage; ignis + augur (a seer); ignis + forlorn (the drowned branch).',
  alternates: ['Pyrnewt', 'Kindlotl'],
  lore: 'Bathers at the high springs say an Ignaugur that closes its eyes is listening to your thoughts.',
};
