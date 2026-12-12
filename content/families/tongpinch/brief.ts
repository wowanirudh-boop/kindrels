import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tongpinch'),
  version: 1,
  concept:
    "A forge crab of the Iron Capital smithies: a land crab with a tucked abdomen whose two great claws grew like a smith's tools, one a long tong pincer, the other a blunt hammer-headed crusher. Both are its own living claws.",
  inspiration: [
    'the coconut crab: a heavy land crab with a tucked abdomen, long walking legs and crushing claws',
    "a blacksmith's long-jawed tongs and cross-peen hammer",
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['Iron Capital smithy yards', 'forge-warm drains and slag heaps'],
  plan: 'crustacean',
  motion: 'breathe idle with a claw clack; strike attack (tong grab, then hammer blow)',
  typeLogic:
    'Fighting: a brawler that grabs with one claw and pounds with the other; the blocky hammer fist and the ember-red claw faces and tips carry the Fighting cue.',
  palette: { base: '#3F6E73', second: '#EFE3CF', accent: '#E0603A', extra: '#22383C' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting: 'a blocky trapezoid hammer fist with an ember-red striking face, and a long gripping pincer',
  },
  hook: 'two mismatched claws grown like smith tools: a long tong pincer and a blunt hammer-headed crusher',
  anchors: [
    'teal carapace with a cream underside and a tucked, banded abdomen',
    'ember-red striking face on the hammer claw and red tong tips',
    'black bead eyes on short stalks',
  ],
  eyes: 'bead eyes on stalks, dark and alert',
  stages: [
    {
      formId: formId('tongpinch'),
      name: 'Tongpinch',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change:
        'base: a small round juvenile with a small tong pincer and a clearly bigger hammer claw, both raised',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('tongclasp'),
      name: 'Tongclasp',
      stage: 2,
      from: formId('tongpinch'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change: 'A developing crest and the emerging markings of Tongcrusher',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('tongcrusher'),
      name: 'Tongcrusher',
      stage: 3,
      from: formId('tongclasp'),
      cls: 'l',
      scale: 1,
      types: ['fighting'],
      change:
        'wide and massive, a huge hammer claw raised over its head and the tong cocked to the side; adds dark spines on the carapace rim',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other crabs; keep the mismatched tong and hammer claws as the hook, and never draw them as held tools (no handles, no wood).',
    'Archetypes avoided: a crab with one giant boxing claw; a hermit crab in a borrowed shell; a pistol shrimp with a water cannon claw.',
  ],
  nameNotes: 'Tongs + pinch; tongs + crusher. Shared sound: "Tong".',
  alternates: ['Tongclaw', 'Tongfist'],
  lore: 'Smiths leave scrap iron by the forge door; a Tongcrusher pays for it by straightening bent bars overnight.',
};
