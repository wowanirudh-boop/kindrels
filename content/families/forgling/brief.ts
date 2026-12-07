import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('forgling'),
  version: 1,
  concept:
    'A cassowary of the iron capital whose casque is forged brass: it grows by beating the crest against anvils and slag heaps. The final stage turns half-wyrm, with a plated tail and a swept anvil-horn casque.',
  inspiration: [
    'the cassowary: hair-like black plumage, helmet casque, blue neck skin, red wattles, dagger toe claw, striped chicks',
    'forged and bevelled metal work: anvil horns, ground blade edges',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['slag-heap thickets', 'abandoned foundry yards'],
  plan: 'theropod',
  motion: 'Forgling bobs and pounces; Forgestrut and Forgewyrm breathe slowly and lunge casque-first',
  typeLogic:
    'Metal: the brass casque with straight bevelled edges and bevel seams, brass dagger claws, and on Forgewyrm brass shin plating. Dragon arrives on Forgewyrm: a scaled tail with brass ridge plates and a back-swept horn on the casque.',
  palette: { base: '#474B5C', second: '#3E95D8', accent: '#D2A54A', extra: '#D63B3B' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight-edged bevelled casque, faceted with a seam; brass dagger claws and shin plates',
    dragon: 'a scaled tail with ridge plates and a horn swept back from the casque',
  },
  hook: 'a forged brass casque with straight bevelled edges, larger each stage',
  anchors: [
    'charcoal hair-like plumage in layered shaggy locks over the back and rump, with a cluster of bare wing quills',
    'three-toed legs with a long brass dagger claw on the inner toe',
    'cobalt-blue neck skin and two red wattles (from stage 2)',
  ],
  eyes: 'round on the chick, keen on Forgestrut, stern on Forgewyrm; brass irises',
  stages: [
    {
      formId: formId('forgling'),
      name: 'Forgling',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal'],
      change:
        'base: a round chick with pale steel stripes (its second slot is steel grey, not blue), big feet and a small casque',
      anatomy: ['legs', 'beak', 'claws'],
    },
    {
      formId: formId('forgestrut'),
      name: 'Forgestrut',
      stage: 2,
      from: formId('forgling'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'stands tall: long cobalt neck, red wattles, shaggy plumage, a tall casque',
      anatomy: ['legs', 'beak', 'claws'],
    },
    {
      formId: formId('forgewyrm'),
      name: 'Forgewyrm',
      stage: 3,
      from: formId('forgestrut'),
      cls: 'l',
      scale: 1,
      types: ['metal', 'dragon'],
      change: 'levels its neck in a charge; a plated wyrm tail and an anvil-horn casque; brass shin plates',
      anatomy: ['legs', 'beak', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Not an ostrich or emu: the body stays a domed shaggy mass, the neck is blue skin, and the casque is the silhouette top.',
    'Archetypes avoided: a fire chick that grows into a kicking fighter bird; a steel bird with blade wings.',
  ],
  nameNotes: 'Forge + -ling; forge + strut; forge + maul.',
  alternates: ['Anvilbird', 'Casquesmith'],
  lore: 'Smiths leave their cracked hammers by the slag heaps; by spring a Forgestrut has rung them flat against its casque.',
};
