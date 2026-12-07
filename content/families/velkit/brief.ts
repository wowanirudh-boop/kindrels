// Catalog slot: fw-x3-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('velkit'),
  version: 1,
  concept:
    'A sabre-toothed night stalker of the primordial caverns: a low, lean striped hunter whose fangs keep growing until they hang as true sabres.',
  inspiration: [
    'sabre-toothed cats (the long upper canines and deep chest)',
    'the striped marsupial wolf (stripes across the rump only, a stiff thick-based tail, a long low body)',
    'cave darkness and dusk light',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds primordial caverns', 'the cave mouths of the fossil cliffs at dusk'],
  plan: 'quadruped',
  motion:
    'Velkit breathes and pounces; Velshade sways low before it pounces; Velsabre breathes heavily and pounces',
  typeLogic:
    'Dark: it hunts only in the lightless caverns and at night; the deep indigo hide vanishes in shadow, leaving only amber eyes and pale fangs.',
  palette: { base: '#3E3A5C', second: '#D8D0E2', accent: '#8A62B4', extra: '#E8A33C' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'a low stalking crouch, deep indigo hide that swallows light, keen lidded amber eyes and pale fangs',
  },
  hook: 'a stiff, thick-based tail held level behind dusk-violet rump stripes',
  anchors: [
    'deep indigo hide with a pale dusk-grey muzzle and belly',
    'dusk-violet stripes across the rump only',
    'short rounded ears with violet insides',
    'amber keen eyes',
    'upper fangs that lengthen every stage',
  ],
  eyes: 'keen lidded eyes with amber irises, sloped forward; no brows',
  stages: [
    {
      formId: formId('velkit'),
      name: 'Velkit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: a low cub with a big head, short legs, three rump stripes, a stiff tail and two small fangs',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('velshade'),
      name: 'Velshade',
      stage: 2,
      from: formId('velkit'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'grows long and lean, stalking with its head held low and fangs that now reach past the chin; the fangs now reach past the chin',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level 22.',
    },
    {
      formId: formId('velsabre'),
      name: 'Velsabre',
      stage: 3,
      from: formId('velshade'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'a deep, humped chest and shoulders build up behind fangs that have become true sabres; the fangs become true sabres',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level 40.',
    },
  ],
  lookAlikeWatch: [
    'Not a small furry canid or feline with a neck ruff: no ruff, short rounded ears, no bushy tail.',
    'Not fox-like: no tall pointed ears, no bushy tail, no white tail tip; the tail is stiff and thick at the base.',
    'Archetypes avoided: a black panther with a glowing body pattern; a dark wolf with a pale mane; a sabre cat with a big flowing mane.',
  ],
  nameNotes: 'Vel(vet night) + kit; + shade; + sabre. All share the Vel- prefix.',
  alternates: ['Duskfang', 'Hushsabre'],
  lore: 'Cave walkers count the amber eye-pairs in the dark: two means a Velkit, and one long pair means walk back the way you came.',
};
