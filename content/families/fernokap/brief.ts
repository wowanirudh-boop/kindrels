import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('fernokap'),
  version: 1,
  concept:
    'A shy canopy browser, part okapi and part giraffe, whose ossicones bud into fern fiddleheads and then unfurl into a crown of fronds.',
  inspiration: [
    'okapi: dark body, cream-striped hindquarters and legs, pale face, big ears',
    'giraffe neck and ossicones; tree-fern fiddleheads unrolling into fronds',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['fern understorey', 'canopy edges'],
  plan: 'longneck',
  motion: 'slow sway idle, neck bobbing; strike with the head',
  typeLogic:
    'Grass: fern fiddleheads, then fronds, grow from its ossicones; its ears are leaf-shaped. Normal joins at the final stage as a plain, gentle grazer grown tall.',
  palette: { base: '#2F6B4F', second: '#EDE3C8', accent: '#9BCB5A', extra: '#4A2E24' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'leaf-shaped ears with midribs; fern fiddleheads and pinnate fronds on the ossicones',
    normal: 'a plain soft-wedged grazer body with gentle eyes',
  },
  hook: 'ossicones that bud into curled fern fiddleheads, then unfurl into a fern crown',
  anchors: [
    'forest-green hide with cream okapi stripes on the rump and legs',
    'cream face with a chestnut nose',
    'big leaf-shaped ears with a midrib',
  ],
  eyes: 'gentle (lower lid) with chestnut irises, set high on the head',
  stages: [
    {
      formId: formId('fernokap'),
      name: 'Fernokap',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'base: an okapi-shaped browser with a medium neck, striped legs and two fiddlehead ossicones',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('fernstride'),
      name: 'Fernstep',
      stage: 2,
      from: formId('fernokap'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'A developing crest and the emerging markings of Fernspire',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('fernspire'),
      name: 'Fernspire',
      stage: 3,
      from: formId('fernstride'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'normal'],
      change:
        'very tall giraffe neck and long forelegs with a steep back; the fiddleheads unfurl into a crown of fronds',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Stiltsprout and other leafy long-legged forms; keep the okapi stripes and a mammal head.',
    'Archetypes avoided: a long-necked plant-eating dinosaur with a leaf collar; a leafy deer with a flower crown.',
  ],
  nameNotes: 'Fern + okapi; fern + spire. Shared "fern".',
  alternates: ['Frondokap', 'Fiddlehorn'],
  lore: 'They say a Fernspire crown unrolls one frond for every year it has browsed the canopy.',
};
