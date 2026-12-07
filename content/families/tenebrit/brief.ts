import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tenebrit'),
  version: 2,
  concept:
    'A soot harvestman of the smokestacks: a small plum pill body with magenta poison chevrons, slung high between eight very long bent legs that splay out over the chimney pots; grown, it bobs low between its knees and waves its long second legs as feelers.',
  inspiration: [
    'harvestmen (daddy longlegs): one fused oval body with no waist, an eye turret on top, very long legs and a bobbing defence; they ooze a foul defensive fluid',
    'chimney sweeps, soot plumes and smokestacks',
    'warning-coloured venomous animals (magenta chevrons)',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['sky-shelf', 'iron-capital'] },
  habitats: ['Iron Capital smokestacks and rooftops', 'warm flues and soot lofts', 'Sky Shelf beacon towers'],
  plan: 'arachnid',
  motion: 'breathes with a slow bob on its long legs and pounces; Tenebrach bobs low and waves its feelers',
  typeLogic:
    'Dark: a night-coloured soot creature of shadows and chimneys. Poison: magenta warning chevrons on the back and cream fangs; harvestmen defend themselves with a foul fluid.',
  palette: { base: '#5A2850', second: '#E9C8DC', accent: '#E0407A', extra: '#1E1420' },
  typeCueSlot: 'accent',
  shapeCues: {
    dark: 'a plum-black body and legs, with two dark eyes on a turret',
    poison: 'magenta warning chevrons across the back and cream fangs',
  },
  hook: 'a small plum pill body with magenta chevrons, slung high between eight very long bent legs',
  anchors: [
    'plum pill body with magenta chevrons, no waist',
    'two eyes on a small turret on top of the body',
    'very long bent legs with pale rose bands, feet spread wide on the ground',
  ],
  eyes: 'bead, two, on a small eye turret on top of the body',
  stages: [
    {
      formId: formId('tenebrit'),
      name: 'Tenebrit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark', 'poison'],
      change:
        'base: a small harvestman, its pill body held high, eight very long legs splayed out to feet all round',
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
      change: 'a bigger body bobbed low between its knees; the long second legs are raised high as feelers',
      anatomy: ['legs', 'jaws', 'stinger'],
      branchNote: 'Suggested condition: level up in the Iron Capital.',
    },
  ],
  lookAlikeWatch: [
    'Keep it appealing, not horror: a round little body, glossy eyes, no gaping mouth or dripping gore.',
    'Nearest roster forms: the other arachnid-plan families; the tiny waistless body and very long legs set it apart.',
    'Archetypes avoided: a black spider with a red hourglass; a striped yellow-and-black orb weaver.',
  ],
  nameNotes: 'Tenebrae (darkness) + -it (small); tenebr- + arach (arachnid).',
  alternates: ['Tenebrix', 'Sootweave'],
  lore: 'Chimney sweeps leave the last flue of the night untouched; a Tenebrit lives there and keeps the swifts away.',
};
