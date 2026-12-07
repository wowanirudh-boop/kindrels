import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('noxfuzz'),
  version: 2,
  concept:
    'A velvet tarantula: thick hairy purple legs with pink toe pads, a big hairy abdomen with poison-green urticating bristle tufts, a low heavy stance; it flicks its bristles at threats.',
  inspiration: [
    'canopy pink-toed and velvet tarantulas that flick irritating hairs from the abdomen with their hind legs',
    'the tarantula threat pose: front legs raised, fangs shown',
    'stinging-nettle and caterpillar bristles that warn by colour',
    'cooling basalt with glowing cracks (the branch)',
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
  motion: 'breathe idle with a slow leg flex; pounce attack (Noxdread and Noxcinder slam)',
  typeLogic:
    'Poison: the green urticating bristles sting and itch, carried by the accent slot. Bug: an eight-legged arachnid with jointed, ringed legs. The branch trades the venom for heat (fire/terra): it keeps the purple, darkened to basalt plum, and its tufts, toes and the cracks in its abdomen glow ember orange and molten yellow.',
  palette: { base: '#8A3FA6', second: '#2E1838', accent: '#9EE34B', extra: '#F7B3D2' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'acid-green bristle tufts like bulbs of stinging hair; violet body',
    bug: 'eight thick, jointed, hairy legs with pale rings below the knees',
    fire: 'ember-orange tufts ending in flame points; ember toe tips',
    terra: 'a heavy basalt abdomen with molten cracks; low, wide stance with legs splayed flat',
  },
  hook: 'poison-green bristle tufts standing out of the big hairy abdomen (kicked off as a cloud by Noxdread; embers on the branch)',
  anchors: [
    'velvet purple fur on every form (basalt plum on the branch)',
    'pink toe pads and pale knee rings on the near legs (ember toes and ash rings on the branch)',
    'dark plum stripes over the abdomen',
    'a small carapace in front of a much bigger abdomen',
  ],
  eyes: 'two round eyes with a green iris close together on the front of the carapace; stern lids on the finals (yellow iris on Noxcinder)',
  stages: [
    {
      formId: formId('noxfuzz'),
      name: 'Noxfuzz',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison', 'bug'],
      change:
        'base: a chubby fuzzy spiderling, mostly a round abdomen with three green bristle tufts, on short stubby legs',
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
        'a threat pose: the front of the body lifts, the first legs rear high over the head, the second pair reaches forward, fangs show; the tufts spread along the whole abdomen',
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
      change:
        'the hair flick: the abdomen turned up and back while a hind leg kicks a cloud of green bristles off its tip; a green bristle mane over the carapace, fangs bared',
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
        'low, wide and heavy, legs splayed flat; the purple darkens to basalt plum, the bristles become flame-tipped ember tufts, the toes glow ember and molten cracks open on the abdomen',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch (catalog slot ca-rb-01): reached only in Canopy Ruins when Noxbristle moults inside a volcanic burrow in the caldera lava tubes.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other arachnid-plan forms; keep the raised green tufts, the big hairy abdomen and pink toe pads as the read.',
    'Dartmite is the green jumping spider with a big head and huge eyes; Noxfuzz has a small head and a big abdomen.',
    'Archetypes avoided: a purple sludge blob (keep eight jointed legs and a clear spider body); a green bug-eyed spider with a face pattern on the back.',
    'No web, no silk accessories, no stinger: a tarantula flicks hairs, it does not sting.',
  ],
  nameNotes:
    'Nox (noxious, night) + fuzz; + bristle; + dread; + cinder. Catalog slot sh-3-44; form slots sh-3-44-a Noxfuzz, sh-3-44-b Noxbristle, sh-3-44-c Noxdread, ca-rb-01 Noxcinder (regional branch).',
  alternates: ['Nettlenap', 'Nightnap'],
  lore: 'Ruin keepers sweep a Noxfuzz off the altar with a broom, never a hand: its tufts itch for a week.',
};
