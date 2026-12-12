import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tuskpup'),
  version: 3,
  concept:
    'A quarry-harbour water deer: a small antlerless deer with long fang-tusks that swims well; its coat sets into granite with gold lichen spots and its tusks are stone. Inland the buck grows heavy and humped and stands its ground on the quarry ledges; on the cold port coast it wades the floes and frosts over.',
  inspiration: [
    'water deer: no antlers, long curved upper canine tusks, big rounded ears, reed-bed swimmers',
    'granite quarry blocks and ledges with orange crust lichen',
    'harbour ice floes in a hard winter',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 4,
    regions: ['terrace', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'flooded quarries and their ledges',
    'harbour reed beds and breakwaters',
    'river stone banks',
    'the frozen port coast',
  ],
  plan: 'quadruped',
  motion: 'breathe idle; lunge with the tusks (the buck slams; the floe form braces low and butts)',
  typeLogic:
    'Rock: granite coat with lichen spots and stone fang-tusks; the buck grows a heavy granite-grey hump and butts like a falling boulder. Water/Ice branch: on the port coast it wades among the floes; ice shards crust its back, frost patches its coat and the tusks turn to icicles, on the same granite body.',
  palette: { base: '#8F8579', second: '#E8E1D6', accent: '#D9A441', extra: '#4A4440' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'stone tusks, a granite coat with lichen spots and, on the buck, a heavy hump over the withers',
    water: 'a low braced wading stance with white frost patches and belly, as spray frozen on the coat',
    ice: 'angular ice shards crusting the back and frosted tusks',
  },
  hook: 'long curved fang-tusks from the upper jaw under a cream muzzle, longer every stage',
  anchors: [
    'granite-grey coat with a cream belly and gold lichen spots',
    'a long cream muzzle with a dark nose and two curved fang-tusks hanging below it',
    'big rounded dark-lined ears and no antlers',
  ],
  eyes: 'dark round eyes; stern and lidded on the stage 2 forms',
  stages: [
    {
      formId: formId('tuskpup'),
      name: 'Tuskpup',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change:
        'base: a small spotted granite fawn on pencil legs with huge rounded ears and two short stone fang-tusks',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('tuskruff'),
      name: 'Tuskruff',
      stage: 2,
      from: formId('tuskpup'),
      cls: 'm',
      scale: 1,
      types: ['rock'],
      change: 'A developing crest and the emerging markings of Tuskboulder',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('tuskboulder'),
      name: 'Tuskboulder',
      stage: 3,
      from: formId('tuskruff'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'grows into a heavy buck with a deep chest and a high hump over the withers, braced on long legs with its head lowered on a thick neck to butt; long curved stone tusks hook down past the chin (no antlers)',
      anatomy: ['legs', 'tail', 'jaws'],
      branchNote: 'Suggested condition: grows inland, in quarries and on river stones.',
    },
    {
      formId: formId('tuskfloe'),
      name: 'Tuskfloe',
      stage: 3,
      from: formId('tuskruff'),
      cls: 'l',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'the same granite deer braced low on the ice with its fore legs splayed and head dropped to charge; frost patches over the coat and belly, ice shards along the spine and long icicle tusks',
      anatomy: ['legs', 'tail', 'jaws'],
      branchNote:
        'Iron Capital regional branch. Suggested condition: grows on the frozen port coast in winter.',
    },
  ],
  lookAlikeWatch: [
    'Not the walrus or seal lines, nor the giant ice-age beaver legendary: a slender deer with fang-tusks and no flippers or paddle tail.',
    'Not Nookfern (chestnut mouse-deer with fern antlers), Torchkin (long-necked forge beast) or Wakefoal (dawn horse): no antlers, no mane, granite coat, fang-tusks and big rounded ears.',
    'Archetypes avoided: a fanged vampire deer; a tusked ice mammoth; a white seal with a horn.',
  ],
  nameNotes:
    'Tusk (its long fang-tusks) + pup (a young one); tusk + boulder; tusk + floe (a sheet of floating sea ice).',
  alternates: ['Tuskling', 'Quarrytusk'],
  lore: 'Quarry workers know a Tuskpup is near when they hear splashing in the flooded cuts: the fawns swim from ledge to ledge and sleep on the warm cut stone.',
};
