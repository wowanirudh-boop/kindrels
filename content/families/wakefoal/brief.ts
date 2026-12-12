// Catalog slot: fw-x2-01
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wakefoal'),
  version: 1,
  concept:
    'The dawn horse: a small striped three-toed forest horse that grows into a tall, swift steppe horse whose standing mane glows like sunrise and whose toes shine gold.',
  inspiration: [
    'the earliest small forest horses with three toes, and wild steppe horses with short upright manes',
    'sunrise over open grassland',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['giant-tree forest edges', 'the ancient grassland'],
  plan: 'ungulate',
  motion: 'breathe idle; lunge attack, rearing into a kick',
  typeLogic:
    'Light: a sunrise-gold standing mane and, on the adult, gold toes that glow. Terra: an ancient ground runner of forest floor and grassland, striped like dappled earth and shade.',
  palette: { base: '#D98C7A', second: '#F6E4D2', accent: '#F2B53C', extra: '#A2564A' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a gold standing mane fanning like rays, gold forelock and toes',
    terra: 'three-toed feet planted on the ground and earthy rust stripes over the haunch',
  },
  hook: 'a standing sunrise-gold mane that grows from a short brush into a tall fan',
  anchors: [
    'dawn salmon-rose coat with a cream belly and muzzle',
    'rust-rose stripes across the haunch',
    'three toes on every foot',
  ],
  eyes: 'gentle on the foal, keen on the adult; rust irises',
  stages: [
    {
      formId: formId('wakefoal'),
      name: 'Wakefoal',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['light', 'terra'],
      change:
        'base: a big-headed foal on splayed legs, head held high, with striped flanks, a gold glow along its back, three dark toes per foot and a short gold brush mane',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('wakecolt'),
      name: 'Wakecolt',
      stage: 2,
      from: formId('wakefoal'),
      cls: 'm',
      scale: 1,
      types: ['light', 'terra'],
      change: 'A developing crest and the emerging markings of Wakemane',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('wakemane'),
      name: 'Wakemane',
      stage: 3,
      from: formId('wakecolt'),
      cls: 'l',
      scale: 1,
      types: ['light', 'terra'],
      change:
        'grows tall and long-legged and rears on its hind legs; the mane rises into a tall gold fan with a forelock over a pale sunburst frill, a gold glow lines its back, and the toes turn shining gold',
      anatomy: ['legs', 'tail', 'jaws'],
      branchNote: 'Suggested condition: level up at dawn.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Slateling and Ledgehorn (ungulates): this line has no wool, horns or stone, a slim coat and a gold mane.',
    'Archetypes avoided: a white or cream pony with a mane and tail of fire; a unicorn. No flames, no horn, no rainbow; the mane is an upright bristle fan, the coat is rose with stripes.',
  ],
  nameNotes: 'Wake (dawn waking) + foal; wake + mane.',
  alternates: ['Dawnfoal', 'Sunbristle'],
  lore: 'Herds of Wakemane face east at first light; herders say the sun rises because they wait for it.',
};
