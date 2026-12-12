// Catalog slot: fj-x1-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lichenback'),
  version: 1,
  concept:
    'A slow sea-cliff tortoise whose peaked granite shell, ribbed like a limpet, is crusted with orange lichen and topped by a cushion of sea thrift.',
  inspiration: [
    'old land tortoises and their stout clawed legs',
    'limpet shells clamped to wave-washed granite',
    'orange cliff lichen and pink sea-thrift cushions on fjord headlands',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['granite headlands above the surf', 'thrift-covered sea cliffs'],
  plan: 'shelled',
  motion: 'breathe idle with a slow head bob; slam attack (drops its shell like a boulder)',
  typeLogic:
    'Rock: a shell of angular granite plates that clamps to the cliff like a limpet. Grass: the lichen rosettes and the thrift cushion that grow on it; the plants are alive and feed on the spray.',
  palette: { base: '#8DA683', second: '#424B4B', accent: '#E8A23A', extra: '#F28CB8' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'angular granite plates split by radial limpet ribs',
    grass: 'a sprouting cushion of thrift blades with round pink flower heads; leafy lichen rosettes',
  },
  hook: 'a peaked limpet-ribbed granite shell crowned by a cushion of pink sea thrift',
  anchors: [
    'sage-green granite shell with orange lichen rosettes',
    'dark slate skin, a hooked beak and stout clawed legs',
    'pink thrift flower heads on the shell peak',
  ],
  eyes: 'sleepy (old and patient), two, with slate lids and amber irises',
  stages: [
    {
      formId: formId('mosspeck'),
      name: 'Mosspeck',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['rock', 'grass'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['shell', 'legs', 'jaws', 'tail'],
    },
    {
      formId: formId('lichenshell'),
      name: 'Lichenshell',
      stage: 2,
      from: formId('mosspeck'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'grass'],
      change: 'A developing crest and the emerging markings of Lichenback',
      anatomy: ['shell', 'legs', 'jaws', 'tail'],
    },
    {
      formId: formId('lichenback'),
      name: 'Lichenback',
      stage: 3,
      from: formId('lichenshell'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'grass'],
      change:
        'single form: a low, heavy tortoise with a tall peaked shell, its neck stretched forward to sniff the spray',
      anatomy: ['shell', 'legs', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other shelled forms; Lichenback is the only one with a peaked, radially ribbed shell and a flower cushion.',
    'Archetypes avoided: a turtle carrying a full tree on its back; a cannon-shelled water turtle; a smooth domed grass turtle with a leaf on its head.',
    'The thrift is a low cushion of blades and pom-poms, never a tree or a bush.',
  ],
  nameNotes: 'Lichen + back: the plants it carries. Plain compound in the batch letter.',
  alternates: ['Thriftshell', 'Limpetor'],
  lore: 'Fjord climbers tie off on a Lichenback when no rock will hold, and it does not mind.',
};
