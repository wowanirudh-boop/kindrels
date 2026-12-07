import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pagofin'),
  version: 2,
  concept:
    'A crocodile icefish of the meltwater lakes on the high cold islands: a ghost-white, clear-blooded fish with a flat toothy crocodile snout and huge spiny fan fins whose membranes freeze into hexagonal ice facets.',
  inspiration: [
    'crocodile icefish of the Southern Ocean: clear blood, ghost-white skin, a long flat snout of fine teeth and large spiny fan fins',
    'hexagonal ice crystals forming on a lake edge',
    'sailfish raising its dorsal sail to hunt',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['meltwater lakes on the high cold islands', 'ice shelves at the island rims'],
  plan: 'swimmer',
  motion:
    'swim idle with fins fanned; the fry and hunter lunge snout-first, the adult slams with its sails raised',
  typeLogic:
    'Water: a lean finned fish with a fan tail that hunts in meltwater lakes. Ice: clear blood and ghost-white skin, and fin membranes that freeze into hexagonal ice facets, growing into ice sails.',
  palette: { base: '#E4ECEF', second: '#86B8D0', accent: '#CDF3FF', extra: '#2E4A5E' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a lean fish body with spiny fan fins and a fan tail in ice-blue',
    ice: 'hexagonal ice facets set in the fin membranes, and tall ice sails on the adult',
  },
  hook: 'clear ice-blue fan fins whose membranes freeze into hexagonal facets, more each stage',
  anchors: [
    'ghost-white body with a faint ice-blue belly',
    'a long flat crocodile snout with a zigzag of fine teeth',
    'spiny fan fins with hexagonal ice facets',
  ],
  eyes: 'round and dark with slate irises, set high on the flat head; huge on the fry, heavier-lidded on the adult',
  stages: [
    {
      formId: formId('pagofin'),
      name: 'Pagofin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'base: a small curled fry, big-headed with huge dark eyes, a short toothy snout and small fan fins with one ice facet',
      anatomy: ['fins', 'jaws', 'tail', 'noLegs'],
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
        'a lean, darting hunter stretched out level: the snout grows long and flat with the jaw open on fine teeth, and the fins sweep back',
      anatomy: ['fins', 'jaws', 'tail', 'noLegs'],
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
        'big and deep-bodied: both dorsal fins rise into tall sails of hexagonal ice and the pectoral fans spread wide',
      anatomy: ['fins', 'jaws', 'tail', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Narwee and Spirewhal (water/ice whales with a tusk spire) and the walrus Keeper of the Sound. Pagofin is a fish: no flippers, tusks, whiskers or round seal body.',
    'Archetypes avoided: a round ice-blue seal ball; a tusked walrus; a sailfish with a sword bill. The snout is flat and toothy, never a spear.',
  ],
  nameNotes: 'Greek pagos, ice: pago- + fin; pago- + floe (the hunter roams under the floes); pago- + rime.',
  alternates: ['Pagofry', 'Pagosail', 'Pagofrost'],
  lore: 'On the high cold islands, the first ice on a meltwater lake is said to form where a Pagorime raised its sails in the night.',
};
