import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-36 (forms: sh-2-36-a = fossipinch, sh-2-36-b = fossiclast), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fossipinch'),
  version: 3,
  concept:
    'A living trilobite of pale fossil limestone, seen from above: a crescent head shield with long genal spines sweeping back, a raised umber axial ridge between two flatter side lobes, many thin segments and a tapering tail shield, big eyes up on stalks and two small claws in front; the adult rears up on its hind legs and raises its claws to threaten.',
  inspiration: [
    'box crabs: a compact domed carapace and broad flattened claws with toothed crests, folded against the face',
    'ammonite fossils in split limestone',
    'scree slopes and lichen-flecked boulders',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 3,
    regions: ['terrace', 'starwell', 'fjord'],
  },
  habitats: ['terrace stream beds', 'scree under the quarries', 'fjord shingle'],
  plan: 'crustacean',
  motion: 'breathe idle; strike attack with a claw (Fossiclast slams with the crushing claw)',
  typeLogic:
    'Rock: its shell is a dome of limestone with a fossil in it, and its claws close over its face like a stone door when it hides in scree.',
  palette: {
    base: '#CDB58C',
    second: '#7A5A3A',
    accent: '#C8922A',
    extra: '#3E2E22',
  },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'a limestone dome with strata seams, a spiral ammonite fossil set in it, and toothed stone crests on the claws',
  },
  hook: 'a pale limestone trilobite: a crescent head shield with long genal spines, an umber ridge down its segmented back, eyes up on stalks',
  anchors: [
    'three lobes: a raised umber axial ridge of rings between two pale limestone side lobes with thin segments and backward pleural tips',
    'crescent head shield with an umber glabella and long genal spines; a tapering tail shield',
    'big bead eyes on umber stalks with ochre collars; small umber claws under the face',
  ],
  eyes: 'bead, two, big, on stalks rising from the head shield',
  stages: [
    {
      formId: formId('fossipinch'),
      name: 'Fossipinch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a small trilobite crawling flat, seen from above: crescent head shield, genal spines, seven thin segments, a tapering tail shield, eyes on stalks and small claws held forward',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('fossigrip'),
      name: 'Fossigrip',
      stage: 2,
      from: formId('fossipinch'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change: 'A developing crest and the emerging markings of Fossiclast',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('fossiclast'),
      name: 'Fossiclast',
      stage: 3,
      from: formId('fossigrip'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change:
        'grows longer and broader with eight segments and longer genal spines; it rears its front up on its hind legs, head shield tilted to the sky and the legs underneath showing, and raises big claws high in threat',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Vigilpod (navy horseshoe crab, smooth dome and tail spike): this one is cream and umber, side on, with separate overlapping segment plates, stalked eyes and claws.',
    'Roster: Tongpinch and Pebclaw (crabs): keep this one a long segmented trilobite, never a round crab body.',
    'Archetypes avoided: a hermit crab in a borrowed shell; a fossil skeleton creature; a living boulder with arms.',
  ],
  nameNotes: 'Fossil + pinch; fossil + -clast (a broken rock fragment). Shared "fossi" root.',
  alternates: ['Ammocrab', 'Stratapinch'],
  lore: 'Quarry workers split stones on the terrace and sometimes find a Fossipinch still asleep inside.',
};
