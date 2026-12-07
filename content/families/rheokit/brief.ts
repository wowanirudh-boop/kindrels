// Catalog slot: sh-3-43 (sh-3-43-a, sh-3-43-b, sh-3-43-c, sk-rb-03)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rheokit'),
  version: 2,
  concept:
    'A river-current dragon modelled on the gharial: a long, low, sprawling crocodilian with a needle-thin snout lined with fine interlocking teeth. On the snout tip grows a bulbous knob, a glazed copper-and-porcelain insulator bulb that gathers lightning from storm clouds over the river. Paired copper-tipped keel scutes run down its back, and its flat paddle tail carries a crest of short fins. A forge-hearted branch lies by the foundry outflows, soot-black, its scute rows glowing like embers.',
  inspiration: [
    'the gharial: a needle-snouted fish-eating crocodilian whose males grow a bulbous knob on the snout tip',
    'glazed porcelain insulators with copper collars on power and gondola lines, and cyan-white electric arcs',
    'a blacksmith forge: soot-black iron with ember-glowing seams (branch)',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 6,
    regions: ['tidewater', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  },
  habitats: [
    'storm-swollen rivers under the gondola lines',
    'mooring posts and river docks',
    'estuary channels in storm season',
  ],
  plan: 'saurian',
  motion: 'breathe idle; lunge attack (Rheostorm strikes upward, Rheoblaze slams)',
  typeLogic:
    'Dragon: a long sprawling crocodilian with a ridge of paired keel scutes and a paddle tail crested with short fins; only small skin flaps at the shoulders (the pinned wings) and two bony knobs behind the eyes (the pinned horns), never true dragon wings or horns. Electric: the porcelain insulator knob with a copper collar on the snout tip, copper scute tips, cyan-white sparks crackling round the knob. The fire branch turns the hide to soot, the scute tips to ember glow and the knob red-hot.',
  palette: { base: '#4F6B58', second: '#D8CC9C', accent: '#E4F8FA', extra: '#C7773F' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'a porcelain insulator knob with a copper collar on the snout tip, cyan-white sparks round it',
    dragon: 'a long low crocodilian body with paired keel scutes down the back and a finned paddle tail',
    fire: 'soot-black hide, ember-glowing scute rows and a red-hot snout knob (branch)',
  },
  hook: 'a needle-thin snout tipped with a porcelain-and-copper insulator knob',
  anchors: [
    'olive-verdigris hide with a pale khaki belly',
    'a very long needle snout with fine interlocking teeth and a porcelain knob on the tip',
    'paired copper-tipped keel scutes down the back and a finned paddle tail',
  ],
  eyes: 'raised on top of the skull: round with copper irises on the hatchling, slit on Rheowyrm, keen on Rheostorm; Rheoblaze has stern ember-yellow eyes',
  stages: [
    {
      formId: formId('rheokit'),
      name: 'Rheokit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'base: a small hatchling basking belly-down on a sandbank, its head raised steeply on a short needle snout tipped with only a porcelain nub, three pairs of copper-tipped scutes and the paddle tail curled up behind',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rheowyrm'),
      name: 'Rheowyrm',
      stage: 2,
      from: formId('rheokit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'sprawls long and low, belly down with its legs out to the sides and the long needle snout held straight forward; the knob swells into a porcelain bulb on a copper collar and the finned paddle tail rises in a gentle arc',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rheostorm'),
      name: 'Rheostorm',
      stage: 3,
      from: formId('rheowyrm'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'rears its front half high out of the river, braced on its hind legs and the curled paddle tail, jaws open to the sky; the big porcelain knob crackles with sparks and calls lightning down',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rheoblaze'),
      name: 'Rheoblaze',
      stage: 3,
      from: formId('rheowyrm'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'branch: a heavy, broad-bodied soot-black crocodilian lying low with its snout resting forward; the scute rows glow ember orange like forge coals and the knob turns red-hot',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Suggested condition: evolves after a battle won beside the gondola foundry furnaces on Sky Shelf.',
    },
  ],
  lookAlikeWatch: [
    'Danger list: a small purple winged quadruped dragon hero with a gold belly and swept-back horns. Nothing of that is left: no feathered or membrane wings and no swept-back horns (only small shoulder skin flaps and brow knobs), no purple or gold; this is an olive crocodilian with a needle snout.',
    'Danger list: a big-jawed blue cartoon crocodile with red back spikes, and a sandy desert crocodile with black stripes and dark eye patches. The needle snout and the porcelain knob are the signature: never a broad jaw, no red back spikes, no stripes or eye patches.',
    'Danger list: an orange dragon with a flame on its tail. The fire branch glows only in its scute tips and knob, never a tail flame.',
    'Archetypes avoided: a broad-jawed swamp gator; a dragon carrying a battery; a sail-backed reptile (the scutes stay short paired keels).',
  ],
  nameNotes:
    'Rheo (flow, current, as in rheostat) + kit; rheo + wyrm; rheo + storm; rheo + blaze. The "rheo" root now reads both as river flow and electric current, so the names fit the river dragon even better.',
  alternates: ['Rheoling', 'Rheognath'],
  lore: 'Ferry crews on the storm rivers below Sky Shelf leave the copper caps on their mooring posts, because a Rheokit basking there draws the lightning down into the water instead of onto the boats.',
};
