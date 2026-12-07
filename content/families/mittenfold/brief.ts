import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mittenfold'),
  version: 2,
  concept:
    'A snow-white tent-making bat of the frosty summit canopy: it roosts upside down wrapped in its pale wings like a pair of mittens, and flies out on wide frosted wings led by a glowing gold nose-leaf.',
  inspiration: [
    'white tent-making bats: small fluffy white bats with a yellow leaf-shaped nose-leaf and yellow-rimmed ears that roost in tight groups under leaves',
    'hoarfrost on fur and icicles on eaves; knitted mittens with a thumb, like the folded wing with its thumb claw',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['frost-capped table-mountain summit', 'misty summit meadows by the ruin steps'],
  plan: 'chiropter',
  motion: 'sways gently while roosting; swoops on wide wings',
  typeLogic:
    'Ice: snow-white frosted fur and pale, frosted wing membranes with icicles dripping from the ear tips and finger tips. Light: a glowing gold nose-leaf and gold-rimmed ears that light its way through the summit fog.',
  palette: { base: '#D2E6EC', second: '#5E7480', accent: '#F4C23E', extra: '#F7FBFF' },
  typeCueSlot: 'base',
  shapeCues: {
    ice: 'frost-white fur tufts and pale frosted membranes, with small icicles hanging from the ear tips and wing finger tips',
    light: 'a glowing gold leaf-shaped nose-leaf and gold-lined ears',
  },
  hook: 'a snow-white bat with a glowing gold nose-leaf and gold-rimmed, icicle-tipped ears',
  anchors: [
    'snow-white fur with a cold ice-blue sheen, a frost-white chest ruff',
    'a gold leaf-shaped nose-leaf rising between the eyes',
    'big leaf ears lined in gold with a slate core, icicles at the tips',
    'pale frosted wing membranes with fine finger bones and white thumb claws',
    'slate-grey feet with hooked claws',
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
        'base: roosts hanging upside down from its hooked feet, the body wrapped in both wings like mittens (forearm ridges and a thumb claw at each wrist), the head at the bottom with the ears pointing down and dripping icicles',
      anatomy: ['wings', 'legs', 'jaws', 'floating'],
    },
    {
      formId: formId('mittenglow'),
      name: 'Mittenglow',
      stage: 2,
      from: formId('mittenfold'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'light'],
      change:
        'turns upright and takes flight: the wings unfold into a wide frosted span with four finger bones and icicles at the finger tips, the legs hang below, and the nose-leaf grows into a tall glowing lancet between taller gold-rimmed ears',
      anatomy: ['wings', 'legs', 'jaws', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: pilot Echolet line (mauve-grey big-eared bats with plum membranes) and Micaflit (a colugo with a furred kite membrane and a short face): this line is snow white with pale frosted wings, a gold nose-leaf and gold-rimmed ears, and roosts wrapped upside down.',
    'Archetypes avoided: a vampire bat with fangs (no fangs, a leaf nose); a ghost or snowball with wings (visible finger bones, thumb claws, hooked feet and a real nose-leaf); a fruit bat with a dog-like muzzle.',
  ],
  nameNotes:
    'Mitten + fold (it roosts folded in its wings like mittens); mitten + glow (the glowing nose-leaf). Stage 1 renamed from Mittenbud when the concept changed from a rosette plant to a bat; Mittenglow keeps its name.',
  alternates: ['Tentwhisk', 'Frostleaf'],
  lore: 'Summit walkers follow the Mittenglow lights through the fog; they always fly where the path is safe.',
};
