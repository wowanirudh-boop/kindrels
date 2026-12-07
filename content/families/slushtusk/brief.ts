// Catalog slot: ic-leg-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('slushtusk'),
  version: 1,
  concept:
    "The port's icebreaker: a colossal walrus whose back carries a pressure ridge of pack-ice floes and whose long tusks are faceted ice; when the harbour freezes it hauls out on the breakwater and the floes on its back grind the channel open.",
  inspiration: [
    'walruses hauled out on ice, with their long tusks, whiskered muzzles and fanned hind flippers',
    'pressure ridges in pack ice, where floes buckle up into tilted slabs',
    'harbour icebreakers that keep a winter channel open',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['port coast breakwaters in deep winter', 'the frozen outer harbour'],
  plan: 'pinniped',
  motion: 'slow breathe with the floes creaking; slam attack (it heaves its bulk and tusks down)',
  typeLogic:
    'Ice: its tusks are faceted ice and its back is a ridge of pack-ice floes. Water: a flippered sea mammal of the harbour, its underside the deep navy of the water under the ice.',
  palette: { base: '#BFE3EE', second: '#213A5C', accent: '#F4FCFF', extra: '#C98A72' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal faceted floe slabs on the back and faceted ice tusks in white',
    water: 'fanned fore and hind flippers and a long, curved tapering body; a navy waterline belly',
  },
  hook: 'a pressure ridge of tilted hexagonal pack-ice floes standing along the back',
  anchors: [
    'faceted white ice tusks reaching the ground',
    'warm bristled muzzle pads',
    'pale ice hide over a deep navy waterline belly',
  ],
  eyes: 'stern, small and high on the head, with navy irises; no brows',
  stages: [
    {
      formId: formId('slushtusk'),
      name: 'Slushtusk',
      stage: 1,
      cls: 'xl',
      scale: 1,
      types: ['ice', 'water'],
      change: 'single legendary form: a colossal walrus with a floe ridge and ice tusks',
      anatomy: ['fins', 'jaws', 'tail', 'horns', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Spirewhal (water/ice whale with a brow spire) — Slushtusk is a hauled-out walrus raised on fore flippers, with downward twin tusks and a back ridge of slabs, never a single horn.',
    'Archetypes avoided: a seal with an ice crown; a walrus wearing armour; an iceberg with a face (the floes grow from a real walrus back with muzzle, flippers and nails).',
  ],
  nameNotes: 'Slush + tusk: harbour slush ice and the walrus tusk. Two syllables, easy to say.',
  alternates: ['Floetusk', 'Slabwhisk'],
  lore: 'Dockers say the winter channel stays open only while Slushtusk sleeps on the breakwater.',
};
