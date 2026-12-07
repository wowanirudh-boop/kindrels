// Catalog slot: fj-x2-11
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('quobwrack'),
  version: 1,
  concept:
    'A living bladderwrack: a holdfast that grips the rock like feet, a stipe stem for a body, forked fronds with paired air bladders for arms and crown.',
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
  palette: { base: '#6E9A2E', second: '#D8BE52', accent: '#6B4E2E', extra: '#B2CE62' },
  typeCueSlot: 'base',
  shapeCues: { grass: 'forked green frond blades with midribs, a stem and a rooting holdfast' },
  hook: 'forked kelp-frond arms carrying paired olive-gold air bladders',
  anchors: [
    'an umber holdfast of claw-like gripping haptera',
    'a slim swaying stipe that broadens into a frond blade around the face',
    'two-tone fronds: sea-grass green rims with a light translucent inside',
  ],
  eyes: 'round at stage 1, keen at stage 2, set on the broad upper blade; a short mouth line',
  stages: [
    {
      formId: formId('quobwrack'),
      name: 'Quobwrack',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change:
        'base: a short stipe on a holdfast, a broad blade head crowned by two forked frond tips, two forked frond arms with bladders',
      anatomy: ['roots', 'hands'],
    },
    {
      formId: formId('quobtangle'),
      name: 'Quobtangle',
      stage: 2,
      from: formId('quobwrack'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'grows tall in a thick tangle of fronds draping round the stipe; adds a crown of large air-bladder floats',
      anatomy: ['roots', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dripseed/Stiltsprout (plant plan, green); kept apart by the flat forked fronds, bladders and holdfast instead of leaves, a pod and stilt roots. The body is a stem, never a pod with a face.',
    'Archetypes avoided: a seaweed-haired sea monster; a walking kelp blob; a grass bulb on legs.',
  ],
  nameNotes:
    'Quob (a quaking bog or marsh, dialect) + wrack; Quob + tangle (an old coastal name for kelp). Shared root "Quob".',
  alternates: ['Wrackling', 'Bladdertang'],
  lore: 'After a storm, harbour children count the Quobtangles washed up on the slip, then watch them walk back into the sea.',
};
