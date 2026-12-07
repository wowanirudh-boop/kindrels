import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tenebrit'),
  version: 1,
  concept:
    'A soot spider of the smokestacks: a velvety plum-black spider with a fuzzy raised abdomen marked with magenta poison chevrons, spinning sooty silk among the chimneys.',
  inspiration: [
    'velvety jumping spiders (big front eyes, fuzzy bodies, an eye row)',
    'chimney sweeps, soot plumes and smokestacks',
    'warning-coloured venomous animals (magenta chevrons)',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['sky-shelf', 'iron-capital'] },
  habitats: ['Iron Capital smokestacks and rooftops', 'warm flues and soot lofts', 'Sky Shelf beacon towers'],
  plan: 'arachnid',
  motion: 'breathes with a slow sway of the abdomen and pounces; Tenebrach rears up',
  typeLogic:
    'Dark: a night-coloured soot creature of shadows and chimneys, with a dark eye row. Poison: magenta warning chevrons on the abdomen and dripping cream fangs.',
  palette: { base: '#5A2850', second: '#E9C8DC', accent: '#E0407A', extra: '#1E1420' },
  typeCueSlot: 'accent',
  shapeCues: {
    dark: 'a velvety plum body with soot-black far legs, a row of small dark eyes over two big ones',
    poison: 'magenta warning chevrons down the abdomen and two cream fangs on the chelicerae',
  },
  hook: 'a raised, fuzzy velvet abdomen with three magenta warning chevrons',
  anchors: [
    'velvety plum body with magenta chevrons on the abdomen',
    'two big front eyes under a row of small dark eyes',
    'chelicerae with cream fangs, long legs arching high above the body, with joint seams and hairs',
  ],
  eyes: 'two big round front eyes with magenta irises (jumping-spider style) and small dark bead eyes above them',
  stages: [
    {
      formId: formId('tenebrit'),
      name: 'Tenebrit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark', 'poison'],
      change: 'base: a small fuzzy spider with a raised chevron abdomen and eight legs arching high',
      anatomy: ['legs', 'jaws', 'stinger'],
    },
    {
      formId: formId('tenebrach'),
      name: 'Tenebrach',
      stage: 2,
      from: formId('tenebrit'),
      cls: 'l',
      scale: 1,
      types: ['dark', 'poison'],
      change: 'a bigger abdomen held higher; rears up its forelegs in a threat pose over larger fangs',
      anatomy: ['legs', 'jaws', 'stinger'],
      branchNote: 'Suggested condition: level up in the Iron Capital.',
    },
  ],
  lookAlikeWatch: [
    'Keep it appealing, not horror: big glossy front eyes, rounded fuzzy body, no gaping mouth or dripping gore.',
    'Nearest roster forms: other arachnid-plan forms of this batch; the raised chevron abdomen and arching legs set it apart.',
    'Archetypes avoided: a black spider with a red hourglass; a striped yellow-and-black orb weaver.',
  ],
  nameNotes: 'Tenebrae (darkness) + -it (small); tenebr- + arach (spider).',
  alternates: ['Tenebrix', 'Sootweave'],
  lore: 'Chimney sweeps leave the last flue of the night untouched; a Tenebrit lives there and keeps the swifts away.',
};
