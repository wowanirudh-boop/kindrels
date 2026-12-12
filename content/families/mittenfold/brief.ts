import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mittenfold'),
  version: 3,
  concept:
    'A slim, frost-grey tent-making bat of the frosty summit canopy: it roosts upside down wrapped in its ice-blue wings like a pair of mittens, and flies out on wide ice-blue wings led by a tall, narrow, glowing gold nose-leaf shaped like a lance.',
  inspiration: [
    'tent-making and spear-nosed bats: small bats with a tall, narrow, spear-shaped nose-leaf that roost in tight groups under leaves',
    'hoarfrost and icicles on eaves; knitted mittens with a thumb, like the folded wing with its thumb claw',
    'a lantern carried on a pole through the fog',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['frost-capped table-mountain summit', 'misty summit meadows by the ruin steps'],
  plan: 'chiropter',
  motion: 'sways gently while roosting; swoops on wide wings',
  typeLogic:
    'Ice: frost-grey fur, ice-blue ears and wing membranes, and small icicles dripping from the ear tips and wing finger tips. Light: the tall gold nose-leaf glows like a lantern on a pole and lights its way through the summit fog.',
  palette: { base: '#D3DAE0', second: '#7FB6D6', accent: '#F4C23E', extra: '#F7FBFF' },
  typeCueSlot: 'base',
  shapeCues: {
    ice: 'cool ice-blue ears and wing membranes over frost-grey fur, with small icicles hanging from the ear tips and wing finger tips',
    light: 'a tall, narrow, glowing gold nose-leaf shaped like a lance (the only gold on the body)',
  },
  hook: 'a slim frost-grey bat with ice-blue wings and ears and a tall, narrow, glowing gold lance of a nose-leaf',
  anchors: [
    'pale frost-grey fur with a frost-white chest tuft; a slim, narrow body',
    'a tall gold lance-shaped nose-leaf (narrow shaft, diamond point) rising from a small horseshoe round the nostrils',
    'tall, narrow ice-blue ears with a frost-white inner fold and icicles at the tips',
    'ice-blue wing membranes with fine finger bones and white thumb claws',
    'ice-blue hooked claws on frost-grey feet',
  ],
  eyes: 'small, round and dark, set either side of the nose-leaf',
  stages: [
    {
      formId: formId('mittenfold'),
      name: 'Mittenfold',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ice', 'light'],
      change:
        'base: roosts hanging upside down from its hooked feet, the slim body wrapped in both ice-blue wings like mittens (forearm ridges and a thumb claw at each wrist), the head at the bottom with the ears pointing down and dripping icicles and the gold lance pointing down between them',
      anatomy: ['wings', 'legs', 'jaws', 'floating'],
    },
    {
      formId: formId('mittencurl'),
      name: 'Mittencurl',
      stage: 2,
      from: formId('mittenfold'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'light'],
      change: 'A developing crest and the emerging markings of Mittenglow',
      anatomy: ['wings', 'legs', 'jaws', 'floating'],
    },
    {
      formId: formId('mittenglow'),
      name: 'Mittenglow',
      stage: 3,
      from: formId('mittencurl'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'light'],
      change:
        'turns upright and takes flight: the wings unfold into a wide ice-blue span with four finger bones and icicles at the finger tips, the legs hang below, and the glowing gold lance rises tall between the ears',
      anatomy: ['wings', 'legs', 'jaws', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: pilot Echolet line (mauve-grey big-eared bats with plum membranes) and Micaflit (a colugo with a furred kite membrane and a short face): this line is frost-grey with ice-blue wings and ears and a tall gold lance nose-leaf, and roosts wrapped upside down.',
    'Archetypes avoided: a round, fluffy, pale ball of a bat with a round or heart-shaped nose (this line is slim, with a tall, narrow lance-shaped nose-leaf and cool ice-blue wings); a vampire bat with fangs (no fangs, a leaf nose); a ghost or snowball with wings (visible finger bones, thumb claws, hooked feet and a real nose-leaf); a fruit bat with a dog-like muzzle.',
  ],
  nameNotes:
    'Mitten + fold (it roosts folded in its wings like mittens); mitten + glow (the glowing nose-leaf). Stage 1 renamed from Mittenbud when the concept changed from a rosette plant to a bat; Mittenglow keeps its name. The v3 redesign (slim body, lance nose-leaf, ice-blue wings) keeps both names.',
  alternates: ['Tentwhisk', 'Frostleaf'],
  lore: 'Summit walkers follow the Mittenglow lights through the fog; they always fly where the path is safe.',
};
