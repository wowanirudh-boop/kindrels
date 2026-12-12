import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tenebrit'),
  version: 3,
  concept:
    'A soot harvestman of the smokestacks: a big round soot-black body with sulphur-yellow poison chevrons, held low on short bent legs splayed all round, two big pale eyes on a turret; grown, it rears up in defence with its front legs raised, a broad sulphur saddle across its back and sulphur fangs bared.',
  inspiration: [
    'harvestmen (daddy longlegs): one fused oval body with no waist, an eye turret on top, very long legs and a bobbing defence; they ooze a foul defensive fluid',
    'chimney sweeps, soot plumes and smokestacks',
    'warning-coloured venomous animals (sulphur-yellow chevrons on black)',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['sky-shelf', 'iron-capital'] },
  habitats: ['Iron Capital smokestacks and rooftops', 'warm flues and soot lofts', 'Sky Shelf beacon towers'],
  plan: 'arachnid',
  motion: 'breathes with a slow bob on its bent legs and pounces; Tenebrach rears and lunges with its fangs',
  typeLogic:
    'Dark: a night-coloured soot creature of shadows and chimneys. Poison: sulphur-yellow warning chevrons and a sulphur saddle on the back, a sulphur thorn and fangs; harvestmen defend themselves with a foul fluid.',
  palette: { base: '#2E2A2D', second: '#F3E07A', accent: '#E8B81A', extra: '#141113' },
  typeCueSlot: 'accent',
  shapeCues: {
    dark: 'a soot-black body and legs, with two big pale-ringed eyes on a turret',
    poison:
      'sulphur-yellow warning chevrons and leg bands, a sulphur thorn; Tenebrach adds a sulphur saddle and bared fangs',
  },
  hook: 'a big round soot-black body with sulphur chevrons, held low on short bent legs splayed all round',
  anchors: [
    'big round soot-black body with sulphur chevrons, no waist',
    'two big pale-ringed eyes on a turret on top of the body',
    'short bent legs with sulphur bands, splayed in depth all round the body',
  ],
  eyes: 'round, two, big with pale sulphur irises, on an eye turret on top of the body',
  stages: [
    {
      formId: formId('tenebrit'),
      name: 'Tenebrit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark', 'poison'],
      change:
        'base: a small harvestman, its big round body held low, eight short bent legs splayed out to feet all round, a sulphur thorn at the rear',
      anatomy: ['legs', 'jaws', 'stinger'],
    },
    {
      formId: formId('tenebloom'),
      name: 'Tenebloom',
      stage: 2,
      from: formId('tenebrit'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'poison'],
      change: 'A developing crest and the emerging markings of Tenebrach',
      anatomy: ['legs', 'jaws', 'stinger'],
    },
    {
      formId: formId('tenebrach'),
      name: 'Tenebrach',
      stage: 3,
      from: formId('tenebloom'),
      cls: 'l',
      scale: 1,
      types: ['dark', 'poison'],
      change:
        'a bigger body reared up in defence, its two front legs raised; a broad sulphur saddle across the back and big sulphur fangs bared',
      anatomy: ['legs', 'jaws', 'stinger'],
      branchNote: 'Suggested condition: level up in the Iron Capital.',
    },
  ],
  lookAlikeWatch: [
    'Keep it appealing, not horror: a round little body, glossy eyes, no gaping mouth or dripping gore.',
    'Nearest roster forms: the other arachnid-plan families; the round waistless body, soot black with sulphur yellow (never plum), sets it apart from Cowlwhip, Lycespin and Zodiweb; Voidhatch is lighter grey with cream and no yellow.',
    'Archetypes avoided: a black spider with a red hourglass; a striped yellow-and-black orb weaver (no web, no long thin legs, chevrons not stripes); a bee or wasp.',
  ],
  nameNotes: 'Tenebrae (darkness) + -it (small); tenebr- + arach (arachnid).',
  alternates: ['Tenebrix', 'Sootweave'],
  lore: 'Chimney sweeps leave the last flue of the night untouched; a Tenebrit lives there and keeps the swifts away.',
};
