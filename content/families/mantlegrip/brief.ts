import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mantlegrip'),
  version: 2,
  concept:
    'A colossal caldera monitor lizard that sprawls long and low with its front half reared on thick forearms to wrestle, molten rock glowing in the seams between the basalt plates of its back and flanks. It rules the dry season.',
  inspiration: [
    'monitor lizards rearing in upright ritual wrestling bouts',
    'cooling basalt lava crust with glowing cracks',
    'the stepped stone terraces of the canopy ruins',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['the volcanic caldera rim', 'lava tubes under the caldera', 'ash slopes above the forest'],
  plan: 'saurian',
  motion: 'breathes slowly in its rearing guard; lunges and grapples with both forearms',
  typeLogic:
    'Fighting: it wrestles upright like a real monitor in a ritual bout, with heavy shoulders, thick forearms and knuckle pads. Fire: a caldera dweller whose basalt plates crack open over molten rock.',
  palette: { base: '#3D3740', second: '#B3A39C', accent: '#FF7A1F', extra: '#FFD04A' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting:
      'a long, massive body with the front half reared high on two thick pillar forearms, elbows bowed out like a wrestler, broad clawed hands planted',
    fire: 'a honeycomb of lava-orange seams glowing between low hexagonal basalt plates over the back and flanks, a yellow molten core, ember eyes',
  },
  hook: 'molten seams glowing between low stepped basalt plates across the back and flanks',
  anchors: [
    'basalt charcoal hide with ash-grey beaded rosettes',
    'the spiral glyph on the shoulder (shared with Meandrel)',
    'a broad, blunt monitor head with a heavy jowled jaw',
  ],
  eyes: 'stern, with an ember-orange iris under a heavy brow plate',
  stages: [
    {
      formId: formId('mantlet'),
      name: 'Mantlegill',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fighting', 'fire'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
    },
    {
      formId: formId('clingtide'),
      name: 'Clingtide',
      stage: 2,
      from: formId('mantlet'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'fire'],
      change: 'A developing crest and the emerging markings of Mantlegrip',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
    },
    {
      formId: formId('mantlegrip'),
      name: 'Mantlegrip',
      stage: 3,
      from: formId('clingtide'),
      cls: 'xl',
      scale: 1,
      types: ['fighting', 'fire'],
      change:
        'single legendary form: reared monitor with molten-seamed back plates, a heavy tail and grappling forearms',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Generic orange fire lizard with a flame on its tail: the tail here is a heavy ash-banded basalt tail with no flame, and the body is charcoal.',
    'Fire primate, fire fowl and fire boar archetypes: it is a reptile with a long snout, scaled hide and no fur or feathers.',
    'Striped wrestling big cat: no stripes, no mane, no muzzle pad; the monitor head and the plated back carry the read.',
    'Nearest roster forms: Zapsand (low stone lizard with a glass tube) — Mantlegrip is far longer, rears its front half on wrestler forearms, is near black with glowing seams and has no crystal.',
  ],
  nameNotes: 'Mantle (the hot rock under the crust) + grip (the wrestling hold). 10 letters.',
  alternates: ['Magmaul', 'Moltgrapple', 'Mantlewrest'],
  lore: 'In the driest month it climbs out of the caldera and wrestles the rain away; the ruin-builders carved the same spiral on its shoulder and on the river.',
};
