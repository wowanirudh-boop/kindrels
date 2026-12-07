import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-36 (forms: sh-2-36-a = fossipinch, sh-2-36-b = fossiclast), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fossipinch'),
  version: 3,
  concept:
    'A living trilobite of pale fossil limestone: an arched back of overlapping segment plates with a row of umber knobs, a high head shield with big eyes up on stalks, and two small claws under its face; the adult grows tall stone spines, long genal spines and a forked horn and raises its claws to threaten.',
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
  hook: 'a pale limestone trilobite with a row of umber knobs down its segmented back and big eyes up on stalks',
  anchors: [
    'arched back of pale limestone segment plates, each with a pleural tip and an umber axial knob',
    'high head shield with an umber brow, genal spines and a tail spike',
    'big bead eyes on umber stalks with ochre collars; small umber claws under the face',
  ],
  eyes: 'bead, two, on short stalks peeking over the folded claws',
  stages: [
    {
      formId: formId('fossipinch'),
      name: 'Fossipinch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a small round-backed trilobite, five segment plates with umber knobs, a high head shield, eyes on stalks, short genal spines and small claws held low under its face',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('fossiclast'),
      name: 'Fossiclast',
      stage: 2,
      from: formId('fossipinch'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change:
        'grows longer and higher-backed; the knobs grow into tall raking stone spines, the genal spines lengthen, a forked horn rises from the brow and the claws lift wide in threat',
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
