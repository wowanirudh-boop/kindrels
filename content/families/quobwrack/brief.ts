// Catalog slot: fj-x2-11
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('quobwrack'),
  version: 2,
  concept:
    'A living bladderwrack: a holdfast that grips the rock, a slim stipe and flat forked fronds with paired air bladders; grown, it rises tall like a kelp, lifted by one big float. A seaweed, with no face.',
  inspiration: [
    'bladderwrack seaweed, with its forked fronds, midribs and paired air bladders',
    'kelp holdfasts gripping tide-pool rock',
    'wrack-draped figures of shoreline folk tales',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'Harrowhaven harbour', 'sea cliffs'],
  plan: 'plant',
  motion: 'sways as if in a swell; strikes with a frond arm',
  typeLogic:
    'Grass: a seaweed, green fronds with midribs and forked blade tips; its air bladders let it float upright in the water.',
  palette: {
    base: '#6E9A2E',
    second: '#D8BE52',
    accent: '#6B4E2E',
    extra: '#B2CE62',
  },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'forked green frond blades with midribs, a stem and a rooting holdfast',
  },
  hook: 'forked kelp-frond arms carrying paired olive-gold air bladders',
  anchors: [
    'an umber holdfast of claw-like gripping haptera',
    'a slim swaying stipe forking into flat strap fronds with midribs',
    'two-tone fronds: sea-grass green rims with a light translucent inside',
  ],
  eyes: 'no face (a seaweed has none): the two eye slots the renderer requires are drawn as one more pair of gold air bladders on a frond (compound style, gold iris), so nothing reads as a face',
  stages: [
    {
      formId: formId('quobwrack'),
      name: 'Quobwrack',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change:
        'base: a low tuft: a short stipe on its holdfast opening into a fountain of five forked fronds with paired bladders',
      anatomy: ['roots', 'hands'],
    },
    {
      formId: formId('quobknot'),
      name: 'Quobknot',
      stage: 2,
      from: formId('quobwrack'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'A developing crest and the emerging markings of Quobtangle',
      anatomy: ['roots', 'hands'],
    },
    {
      formId: formId('quobtangle'),
      name: 'Quobtangle',
      stage: 3,
      from: formId('quobknot'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'grows tall like a kelp: a long S-swaying stipe lifted by one big gold air float, long forked blades streaming one way from it, a bladder pair at the blade bases and a young frond at the holdfast',
      anatomy: ['roots', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dripseed/Stiltsprout (plant plan, green); kept apart by the flat forked fronds, bladders and holdfast instead of leaves, a pod and stilt roots. The body is a stem, never a pod with a face.',
    'Archetypes avoided: a seaweed-haired sea monster; a walking kelp blob; a grass bulb on legs. Not a humanoid (no face, no head-and-arms layout) and not a bush (flat ribbon fronds, a holdfast and bladders).',
  ],
  nameNotes:
    'Quob (a quaking bog or marsh, dialect) + wrack; Quob + tangle (an old coastal name for kelp). Shared root "Quob".',
  alternates: ['Wrackling', 'Bladdertang'],
  lore: 'After a storm, harbour children count the Quobtangles washed up on the slip, then watch them walk back into the sea.',
};
