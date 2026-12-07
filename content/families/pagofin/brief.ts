import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pagofin'),
  version: 1,
  concept:
    'A seal of the meltwater lakes on the high cold islands: a fluffy pup whose fur frosts into hexagonal ice facets, growing into a walrus-like bull with faceted ice tusks and a frosted mane.',
  inspiration: [
    'harp seal: the fluffy white pup and the dark harp-shaped saddle of the adult',
    'walrus bull: tusks, a bristled whisker pad and a heavy neck',
    'hexagonal ice crystals and frost on a lake edge',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['meltwater lakes on the high cold islands', 'ice shelves at the island rims'],
  plan: 'pinniped',
  motion: 'breathe idle; slam attack (belly-flop and tusk strike)',
  typeLogic:
    'Water: a seal with flippers and a long curving body that hunts in meltwater lakes. Ice: its coat frosts into hexagonal facets, and the bull grows faceted ice tusks.',
  palette: { base: '#BFE0EE', second: '#46688A', accent: '#EAF8FF', extra: '#25364C' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'flippers and long curves: a drop-shaped seal body with fanned hind flippers in ice-blue',
    ice: 'hexagonal facets in white and pale cyan on the back, and faceted ice tusks',
  },
  hook: 'white hexagonal frost facets on the back of an ice-blue seal, more each stage',
  anchors: [
    'pale ice-blue body with slate-blue flippers',
    'big dark eyes and a dark nose on a round seal head with whisker pads',
    'white hexagonal frost facets',
  ],
  eyes: 'wide and dark with slate irises (a seal pup’s big eyes), lids heavier on the bull',
  stages: [
    {
      formId: formId('pagofin'),
      name: 'Pagofin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'base: a round fluffy seal pup with huge dark eyes and a small cluster of frost facets on its shoulders',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('pagofloe'),
      name: 'Pagofloe',
      stage: 2,
      from: formId('pagofin'),
      cls: 'm',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'a sleek seal with its chest raised; the fluff is gone and a slate harp-shaped saddle set with frost facets runs along its back',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('pagorime'),
      name: 'Pagorime',
      stage: 3,
      from: formId('pagofloe'),
      cls: 'l',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'a heavy walrus-like bull: two long faceted ice tusks grow down from a bristled whisker pad, and the neck carries a frosted mane',
      anatomy: ['fins', 'jaws', 'tail', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Narwee and Spirewhal (water/ice swimmers with a tusk or ice spire). Pagofin has flippers on the ground, a seal face and hex facets, never a horn on the head.',
    'Archetypes avoided: a white seal with a horn on its forehead; a walrus with a human moustache and a hat. The tusks grow from the mouth and are faceted ice; the mane is frost, not hair on top of the head.',
  ],
  nameNotes:
    'From the harp seal’s genus name, which means ice-lover: pago- + fin; pago- + floe; pago- + rime.',
  alternates: ['Pagopup', 'Pagotusk', 'Pagofrost'],
  lore: 'On the high cold islands, the first ice on a meltwater lake is said to be a Pagorime breathing out in its sleep.',
};
