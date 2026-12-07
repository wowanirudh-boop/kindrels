import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mizzlet'),
  version: 1,
  concept:
    'A parachute tree frog of the bromeliad pools whose huge webbed feet open into blue glide sails; the froglet grows into a glider that leaps from the canopy on four spread webs.',
  inspiration: [
    'flying (parachute) tree frogs that glide between rainforest trees on webbed hands and feet',
    'red-eyed tree frogs: leaf-green skin, cream belly, red-orange eyes and toe discs',
    'bromeliad tank pools in the canopy, where tree frogs raise their tadpoles',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['bromeliad pools in the canopy', 'the vine-choked aqueduct', 'rain-soaked walkway towns'],
  plan: 'hopper',
  motion: 'breathe idle with a throat pulse; pounce attack (Mizzlesail hovers on its webs and swoops)',
  typeLogic:
    'Water: a pool-born frog, wet glossy skin, blue webbing and a drop on the brow. Air: the webs are sails it glides on between trees.',
  palette: { base: '#3FAE5A', second: '#F3E3A2', accent: '#3F8FDB', extra: '#F2552C' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'glossy wet skin, blue webbing between the toes, a drop-shaped tadpole tail and drop markings',
    air: 'webs spread as sails, scalloped like a kite, forearm skin flaps on the final stage',
  },
  hook: 'huge spread webbed feet with blue webs and yellow toe discs, opening like sails',
  anchors: [
    'leaf-green glossy skin with a cream belly and throat',
    'bulging red-orange eyes on top of a wide head',
    'blue webs between long toes ending in yellow discs',
  ],
  eyes: 'slit (red-orange eyeball, vertical pupil) set high in bulging eye mounds; a wide frog mouth line',
  stages: [
    {
      formId: formId('mizzlet'),
      name: 'Mizzlet',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water', 'air'],
      change: 'base: a squat froglet with a stub of tadpole tail and one webbed hind foot fanned out',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('mizzlehop'),
      name: 'Mizzlehop',
      stage: 2,
      from: formId('mizzlet'),
      cls: 's',
      scale: 1,
      types: ['water', 'air'],
      change: 'loses the tail and sits up as a long-legged tree frog; its hands grow webs too',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('mizzlesail'),
      name: 'Mizzlesail',
      stage: 3,
      from: formId('mizzlehop'),
      cls: 'm',
      scale: 1,
      types: ['water', 'air'],
      change: 'leaps into a glide: skin flaps along the forearms and all four webs spread wide as sails',
      anatomy: ['legs', 'jaws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Moonwisp (same hopper plan) is a furred, upright, big-eared ghost tarsier; Mizzlet stays a smooth glossy green frog with no ears, no fur and webbed feet.',
    'Archetypes avoided: a blue frog with a plant bulb on its back; a frog with a foam scarf or a long wrapped tongue; a ninja frog; a poison dart frog in warning colours; a fat toad with warts.',
  ],
  nameNotes: 'Mizzle (fine rain) + -let; + hop; + sail. The three names share the rain sound.',
  alternates: ['Mizzlewing', 'Dripsail', 'Mistfrog'],
  lore: 'Walkway towns say rain is coming when the Mizzlesail drop from the high branches, sails open, by the hundred.',
};
