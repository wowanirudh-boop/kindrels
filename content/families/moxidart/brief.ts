import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('moxidart'),
  version: 1,
  concept:
    'A flying dragon lizard that glides on skin wings held out on its own ribs and flashes a yellow throat dewlap; with each stage the rib wings grow until it is a true drake whose wings still show the rib struts.',
  inspiration: [
    'flying dragon lizards (Draco): rib-supported patagia, a bright extendable throat dewlap, head-bobbing push-up displays',
    'stepped crests on carved ruin-temple serpent and dragon heads',
    'classic winged drakes: horns, a long neck, four legs and membrane wings',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['tree trunks of the canopy', 'the forest edge savanna', 'the overgrown step-pyramid ruins'],
  plan: 'drake',
  motion: 'breathe idle with a dewlap flick; swoop attack',
  typeLogic:
    'Normal: a plain sage lizard with a common, everyday look. Dragon: even the hatchling has rib struts and a spiny nuchal crest; it grows into a drake, horns and rib-strutted wings appearing as it matures.',
  palette: { base: '#7FA36A', second: '#EFE3B4', accent: '#F5C52A', extra: '#C2603A' },
  typeCueSlot: 'extra',
  shapeCues: {
    normal: 'plain sage hide, a round lizard body and simple rounded snout',
    dragon:
      'a spiny nuchal crest, rib struts through the wing membranes, rust wing bars, curved horns and a stepped head crest',
  },
  hook: 'rib-strutted skin wings plus a broad yellow throat fan (dewlap)',
  anchors: [
    'plain sage hide with a cream belly',
    'a broad yellow throat fan (dewlap) with a rust rim and cartilage ribs',
    'cream rib wings with rust bars and visible rib struts',
  ],
  eyes: 'keen with yellow irises; a long lizard mouth line',
  stages: [
    {
      formId: formId('moxidart'),
      name: 'Moxidart',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'dragon'],
      change: 'base: a small lizard doing a push-up display, rib frills folded on its flanks, dewlap out',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('moxiglide'),
      name: 'Moxiglide',
      stage: 2,
      from: formId('moxidart'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'dragon'],
      change: 'the rib frills open into spread rib wings',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings'],
    },
    {
      formId: formId('moxidrake'),
      name: 'Moxidrake',
      stage: 3,
      from: formId('moxiglide'),
      cls: 'xl',
      scale: 1,
      types: ['normal', 'dragon'],
      change:
        'a big drake with a long neck, curved horns and a stepped ruin crest; the wings still show rib struts',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Raydrake (pilot) is a teal ray with one diamond wing; Mossnip (P09) is a green upright raptor. Moxidart keeps four legs, a dewlap and rib-strut wings.',
    'Archetypes avoided: an orange fire lizard with a flame tail; a blue dragon with a red crescent wing; a green tree gecko with a leaf tail; a frilled lizard with a neck ruff (the frill here is on the ribs).',
  ],
  nameNotes: 'Mox (from moxie, nerve) + -ling; + glide; + drake. Shared "mox" root.',
  alternates: ['Ribwing', 'Dewdrake', 'Moxwing'],
  lore: 'Ruin carvings show a drake whose ribs open like a fan; walkway children copy its push-up dance to call the rains.',
};
