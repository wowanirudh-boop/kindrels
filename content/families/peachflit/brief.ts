import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('peachflit'),
  version: 1,
  concept:
    'An orchard fruit bat that rides the wind lifts between the Sky Shelf islands: sky-grey fur, apricot wing membranes with crescent-scalloped edges and a fox-like muzzle; it grows into a swift-winged glider with a crescent tail membrane.',
  inspiration: [
    'flying foxes (fruit bats with fox-like faces, a pale mantle, finger-boned membranes)',
    'apricot orchards in summer',
    'swifts and wind-lift updrafts (swept, crescent wings)',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the orchard islands', 'wind lifts and gondola lines between islands'],
  plan: 'chiropter',
  motion: 'Peachflit hovers and flutters; Peachgale glides and swoops on the updrafts',
  typeLogic:
    'Air: it lives on the wind lifts; its wings are swept crescents of membrane and its fur is the grey-blue of the sky between islands.',
  palette: { base: '#8CC4EA', second: '#F3A86B', accent: '#FBF1DE', extra: '#3D4B66' },
  typeCueSlot: 'second',
  shapeCues: {
    air: 'wings whose trailing edges are swept crescents between finger bones; Peachgale adds a crescent tail membrane',
  },
  hook: 'apricot membrane wings with crescent-scalloped trailing edges and dark finger bones',
  anchors: [
    'sky blue-grey fur with a cream mantle ruff',
    'fox-like muzzle with a dark nose and pointed apricot-lined ears',
    'apricot membranes with dark finger bones and thumb claws',
  ],
  eyes: 'round, large and dark (fruit bats see well), set above the muzzle',
  stages: [
    {
      formId: formId('peachflit'),
      name: 'Peachflit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air'],
      change:
        'base: a round furry fruit bat hovering on broad apricot wings with three crescent scallops each, a cream mantle and a fox muzzle',
      anatomy: ['wings', 'jaws', 'floating', 'legs'],
    },
    {
      formId: formId('peachwing'),
      name: 'Peachwing',
      stage: 2,
      from: formId('peachflit'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change: 'A developing crest and the emerging markings of Peachgale',
      anatomy: ['wings', 'jaws', 'floating', 'legs'],
    },
    {
      formId: formId('peachgale'),
      name: 'Peachgale',
      stage: 3,
      from: formId('peachwing'),
      cls: 'm',
      scale: 1,
      types: ['air'],
      change:
        'the wings grow long and swept back to pointed tips with deep crescent edges, and a crescent tail membrane spans the hind legs',
      anatomy: ['wings', 'jaws', 'floating', 'legs', 'tail'],
      branchNote: 'Suggested condition: level up while a wind-lift or gondola line is nearby.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Echolet and Choirwing (round bat with huge ears) - Peachflit has small pointed ears, a long fox muzzle, sky-blue fur and apricot wings; Prismoth (spread wings) has insect wings with eyespots.',
    'Avoid tent wings: each membrane runs between visible finger bones, with scallops between the tips.',
    'Archetypes avoided: a blue cave bat with a huge mouth and no eyes; a purple fanged vampire bat with four wings.',
  ],
  nameNotes: 'Peach + flit; peach + gale. The family keeps the Peach- prefix.',
  alternates: ['Pipfling', 'Pomflit', 'Peachwisp'],
  lore: 'Gondola riders say that where Peachflits roost under the cable towers, the orchards on both islands bear the same fruit.',
};
