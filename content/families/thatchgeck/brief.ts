import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('thatchgeck'),
  version: 2,
  concept:
    'A mossy leaf-tailed gecko of the Iron Capital rooftops: night-indigo skin flecked with gold star specks, ragged moss fringes along its jaw and flanks, and a broad flat leaf of a tail; it clings to mossy slates with round toe pads and watches the night sky with huge slit eyes.',
  inspiration: [
    'mossy leaf-tailed geckos: skin fringes that break up the outline, a flat leaf-shaped tail, adhesive toe pads and large lidless eyes',
    'house geckos that hunt moths round city lamps and chimney pots at night',
    'a night sky seen over smoky rooftops, its stars glinting through the soot',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['mossy roof slates and chimney pots', 'ivy-grown walls and gutters'],
  plan: 'saurian',
  motion: 'breathe idle with the leaf tail swaying; lunge attack (a snapping dart from the wall)',
  typeLogic:
    'Grass: its skin grows living moss and lichen in ragged fringes, and its tail is a flat leaf. Astra: a night hunter whose indigo skin is flecked with gold stars and whose huge eyes drink starlight.',
  palette: { base: '#3F3F8F', second: '#D8E2C8', accent: '#F6D25A', extra: '#7EA85A' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'a leaf-shaped tail with a midrib and veins, moss fringes along jaw, flanks and back',
    astra: 'gold four-point star flecks (dot clusters) on dark indigo skin, huge night eyes',
  },
  hook: 'a broad leaf-shaped tail held curled up behind it, rimmed in moss and flecked with gold stars',
  anchors: [
    'ragged moss fringes along the jaw and flanks',
    'splayed toes ending in round pale toe pads',
    'a broad flat gecko head with a huge gold slit eye',
  ],
  eyes: 'slit, huge, gold irises; a wide flat head with a long mouth seam',
  stages: [
    {
      formId: formId('thatchling'),
      name: 'Thatchling',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['grass', 'astra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('roofscale'),
      name: 'Roofscale',
      stage: 2,
      from: formId('thatchling'),
      cls: 's',
      scale: 1,
      types: ['grass', 'astra'],
      change: 'A developing crest and the emerging markings of Thatchgeck',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('thatchgeck'),
      name: 'Thatchgeck',
      stage: 3,
      from: formId('roofscale'),
      cls: 's',
      scale: 1,
      types: ['grass', 'astra'],
      change:
        'single form: a sprawling gecko with a curled-up leaf tail, moss fringes and star-flecked indigo skin',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other saurian forms (newts, skinks, monitors); the curled leaf tail, moss fringes and toe pads are its read.',
    'Archetypes avoided: a green gecko starter with a leaf-blade tail (indigo skin, a curled-up flat leaf tail, moss fringes, no leaves on the head); a chameleon with a curled tail (no casque, no turret eyes).',
    'The stars are flecks in the skin, never stickers.',
  ],
  nameNotes: 'Twinkle + gecko. Renamed from the mushroom-era name when version 2 made it a gecko.',
  alternates: ['Tessmoss'],
  lore: 'On a clear night the moss on a Thatchgeck’s back glitters with dew, and it lies so still on the slates that it passes for a patch of starry moss.',
};
