import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('slateling'),
  version: 4,
  concept: 'A shaggy pack-yak whose back wool sets into slate ledges, one more terrace each stage.',
  inspiration: [
    'high-mountain yak and its long wool fringe',
    'stepped dry-stone farming terraces on valley slopes',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['terraced valleys', 'the high pass'],
  plan: 'ungulate',
  motion: 'breathe idle with a slow wool sway; lunge attack (Tierback slams)',
  typeLogic:
    'Normal: a plain, sturdy herd animal. Rock arrives when the wool has packed into stone, so the stone ledges carry the Rock cue.',
  palette: { base: '#E8DBC0', second: '#4A3F3C', accent: '#5D7697', extra: '#C99A52' },
  typeCueSlot: 'accent',
  shapeCues: { normal: 'plain rounded wool mass, soft wedges', rock: 'flat-topped angular slate ledges' },
  hook: 'a stepped slate ridge growing out of the wool, one more step each stage',
  anchors: [
    'scalloped oat-wool fringe',
    'charcoal face with a pale muzzle and a smile line',
    'slender charcoal legs on cloven hooves',
  ],
  eyes: 'sleepy (heavy-lidded, calm), two, set back from the muzzle; a small smile line under the muzzle',
  stages: [
    {
      formId: formId('slateling'),
      name: 'Slateling',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change: 'base: a round woolly calf with a big head, stubby legs and a two-step ridge',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('ledgehorn'),
      name: 'Ledgehorn',
      stage: 2,
      from: formId('slateling'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'rock'],
      change:
        'long legs and a raised neck; rears up with one forehoof lifted as if climbing a ledge; adds back-swept cream horns; three steps',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('tierback'),
      name: 'Tierback',
      stage: 3,
      from: formId('ledgehorn'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'rock'],
      change:
        'heavy pillar legs; the head drops low behind thick curled ram horns; four steps make the whole back a staircase',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other woolly quadrupeds; keep the stepped back as the only hook (no rings, no plating).',
    'Archetypes avoided: a bull with flaming mane; a woolly sheep with electric fleece; a mossy-backed grazing goat.',
    'The ledges rise towards the head like stairs, so the back never reads as a seat.',
  ],
  nameNotes: 'Shag (wool) + -ling; ledge + horn; tier + back. Shared sound: the stepped "ledge/tier" idea.',
  alternates: ['Woolstep', 'Terrayak'],
  lore: 'Herders say a Tierback is as old as the number of terraces on its back.',
};
