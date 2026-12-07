import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('noxfuzz'),
  version: 1,
  concept:
    'A velvet tarantula, purple with poison-green urticating bristle tufts and a dark warning pattern on the abdomen.',
  inspiration: [
    'canopy pink-toed and velvet tarantulas that flick irritating hairs from the abdomen',
    'stinging-nettle and caterpillar bristles that warn by colour',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 2, regions: ['starwell', 'canopy'] },
  habitats: [
    'rainforest canopy (silk retreats in bromeliads)',
    'overgrown ruins and vine-choked aqueducts',
    'sinkholes',
    'Starwell night scrub and crater rims',
    'caldera lava tubes (Noxcinder only)',
  ],
  plan: 'arachnid',
  motion: 'breathe idle with a slow leg flex; pounce attack (Noxdread rears and slams)',
  typeLogic:
    'Poison: the green urticating bristles sting and itch, carried by the accent slot. Bug: an eight-legged arachnid with jointed, ringed legs. The branch trades the venom for heat: its hairs become embers and the abdomen ash (fire/terra).',
  palette: { base: '#A23FB0', second: '#3B1F4A', accent: '#9EE34B', extra: '#F7B3D2' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'acid-green bristle tufts like bulbs of stinging hair; violet body',
    fire: 'ember hair tufts ending in teardrop flame points',
  },
  hook: 'poison-green bristle tufts standing out of the fuzzy abdomen (embers on the branch)',
  anchors: [
    'velvet purple fur with deep-plum knee rings',
    'pink toe pads on all eight legs',
    'dark tapering warning stripes over the abdomen',
    'round eyes with a green iris',
  ],
  eyes: 'a small cluster on the front of the carapace: two big round eyes with a green iris plus two tiny side eyes; stern lids on the finals',
  stages: [
    {
      formId: formId('noxfuzz'),
      name: 'Noxfuzz',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison', 'bug'],
      change:
        'base: a chubby fuzzy spiderling, mostly abdomen, with three green bristle tufts and short legs',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('noxbristle'),
      name: 'Noxbristle',
      stage: 2,
      from: formId('noxfuzz'),
      cls: 's',
      scale: 1,
      types: ['poison', 'bug'],
      change:
        'long arched legs and a threat pose with the front pair raised; the tufts spread along the whole abdomen',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('noxdread'),
      name: 'Noxdread',
      stage: 3,
      from: formId('noxbristle'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'bug'],
      change: 'a green bristle mane over the carapace and large curved fangs bared under the face',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('noxcinder'),
      name: 'Noxcinder',
      stage: 3,
      from: formId('noxbristle'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'terra'],
      change:
        'basalt-dark legs with ember-orange joints; the bristles become flame-tipped ember tufts and the abdomen turns ash grey with glowing cracks',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch (catalog slot ca-rb-01): reached only in Canopy Ruins when Noxbristle moults inside a volcanic burrow in the caldera lava tubes.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other arachnid-plan forms; keep the raised green tufts and pink toe pads as the read.',
    'Archetypes avoided: a purple sludge blob (keep eight jointed legs and a clear spider body); a green bug-eyed spider with a face pattern on the back.',
    'No web, no silk accessories, no stinger: a tarantula flicks hairs, it does not sting.',
  ],
  nameNotes:
    'Nox (noxious, night) + fuzz; + bristle; + dread; + cinder. Catalog slot sh-3-44; form slots sh-3-44-a Noxfuzz, sh-3-44-b Noxbristle, sh-3-44-c Noxdread, ca-rb-01 Noxcinder (regional branch).',
  alternates: ['Nettlenap', 'Nightnap'],
  lore: 'Ruin keepers sweep a Noxfuzz off the altar with a broom, never a hand: its tufts itch for a week.',
};
