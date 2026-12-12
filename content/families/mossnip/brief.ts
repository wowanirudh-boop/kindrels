import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mossnip'),
  version: 1,
  concept:
    'A small raptor of the forest floor with a curled fiddlehead fern for a crest, fern fronds on its tail, moss on its back and a big sickle toe claw; it grows into a moss-maned dragon raptor with fern-notched horns and a leaf-blade tail.',
  inspiration: [
    'small sickle-clawed raptor dinosaurs: a level body, a stiff tail, a raised killing claw on the second toe',
    'tree ferns and their curled fiddlehead shoots unrolling on the rainforest floor',
    'moss and fern carpets growing over the stones of overgrown ruins',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['the forest floor under the canopy', 'the great sinkhole', 'overgrown ruin terraces'],
  plan: 'theropod',
  motion: 'breathe idle with a crest bob; lunge attack',
  typeLogic:
    'Grass: fern fronds and moss grow from its hide. Dragon: a scaled raptor with a sickle claw that becomes a horned, maned dragon raptor.',
  palette: { base: '#2F7D4F', second: '#E6DDB0', accent: '#A6CF4E', extra: '#E0A030' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'a curled fiddlehead fern crest, fern frond leaflets on the tail, moss tufts on the back',
    dragon:
      'a scaled raptor with a sickle claw and keen eyes, swept-back horns and a leaf-blade tail on the final stage',
  },
  hook: 'a curled fiddlehead fern crest on the back of the head',
  anchors: [
    'forest-green scaled hide with a cream belly and jaw',
    'a bright fern-green fiddlehead crest and moss tufts',
    'a big cream sickle claw on each foot',
  ],
  eyes: 'keen with amber irises; a long toothy mouth line',
  stages: [
    {
      formId: formId('mossnip'),
      name: 'Mossnip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'dragon'],
      change:
        'base: a big-headed fern-crested hatchling sitting up on folded legs, moss on its back, its frond-tipped tail curled on the ground and a sickle claw',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('mossbite'),
      name: 'Mossbite',
      stage: 2,
      from: formId('mossnip'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'dragon'],
      change: 'A developing crest and the emerging markings of Mosstalon',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('mosstalon'),
      name: 'Mosstalon',
      stage: 3,
      from: formId('mossbite'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'dragon'],
      change:
        'a larger dragon raptor in a level sprint, head thrust forward and tail held straight out: the moss grows into a mane, two cream horns, notched like fern stalks, sweep back and the tail fronds fuse into a leaf blade',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Moxidart (P09) is a four-legged lizard with a dewlap and rib wings; Mossnip is a two-legged raptor with a fern crest. Platefist and Glasstorm (pilot) are upright but scaled and stone.',
    'Archetypes avoided: a green gecko with a leafy tail; a leaf-collared dinosaur; a sauropod with a leaf neck ruff; a grass lizard with a palm-leaf head; a crowned grass serpent.',
  ],
  nameNotes: 'Moss + snip (a quick nip); moss + talon. Shared "moss" root.',
  alternates: ['Fernsnap', 'Mossclaw', 'Croziraptor'],
  lore: 'Where a fiddlehead pokes up through the leaf litter and blinks, step back: a Mossnip pack is waiting.',
};
