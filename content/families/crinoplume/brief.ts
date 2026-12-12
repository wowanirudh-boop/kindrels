import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('crinoplume'),
  version: 3,
  concept:
    'A free-swimming feather star out of the fossil-cliff pools: no stalk and no roots, just a plated periwinkle cup with a big pale face on its front and a crown of long feathery arms that it sweeps in slow strokes to row through the water, the upper arms lifting while the lower pair pull down and back; each arm fades to star-stone pale at the tip and ends in a pale gold star',
  inspiration: [
    'feather stars, the unstalked crinoids that let go of the sea floor and swim by raising and lowering their feathery arms in turn; a cup-shaped calyx of plates',
    'the fossil "star stones" of crinoid plates found in cliffs: one pale star-shaped plate on the cup',
    'star charts and constellations: rays from a centre, dots of pale light on night blue',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['tidal estuary pools below the fossil cliffs', 'flooded primordial caverns'],
  plan: 'tentacled',
  motion:
    'swim idle, the feathery arms rising and falling in alternate strokes as it bobs off the ground; strike attack (it lashes the foe with its arms)',
  typeLogic:
    'Astra: a creature older than the continents that keeps the shape of the heavens: its arms spread from the cup like the rays of a star chart, a pale star-shaped plate sits on its cup, and pale star dots cap its arm tips and freckle its periwinkle body.',
  palette: { base: '#5F59C2', second: '#E4DDF4', accent: '#F3E2A0', extra: '#2E2A72' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra:
      'a five-pointed star plate on the cup, arms radiating from the rim like a star chart, pale star dots on the arm tips and body',
  },
  hook: 'a free-swimming feather star mid-stroke: pale-tipped feathery arms sweeping round a plated cup with a big face',
  anchors: [
    'a periwinkle cup (calyx) with dark navy plates, a pale star plate and a big pale face on its front',
    'five long feathery arms with comb-like pinnules, turning pale for their last third and capped with pale gold stars',
    'no stalk, holdfast or roots: it floats clear of the ground mid-swim',
  ],
  eyes: 'round, two, large with navy irises, on a big pale face patch on the front of the cup; a small mouth seam below',
  stages: [
    {
      formId: formId('crinlet'),
      name: 'Crinwing',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['shell', 'tentacles', 'floating'],
    },
    {
      formId: formId('silkplume'),
      name: 'Silkplume',
      stage: 2,
      from: formId('crinlet'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change: 'A developing crest and the emerging markings of Crinoplume',
      anatomy: ['shell', 'tentacles', 'floating'],
    },
    {
      formId: formId('crinoplume'),
      name: 'Crinoplume',
      stage: 3,
      from: formId('silkplume'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change:
        'single form: swimming free with no stalk, the face forward on the cup, upper arms lifted and curling back, lower arms pulled down and back in the power stroke',
      anatomy: ['shell', 'tentacles', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other tentacled forms (octopus, jellyfish and squid shapes); the comb-fringed feathery arms with pale tips and the plated cup with a star plate are the read, never smooth suckered tentacles.',
    'Archetypes avoided: the stalked fossil sea lily (no stalk, no holdfast, no root cirri, and the face is large on the cup, never sunk in a stalk or ringed by short petal tentacles); a spiral-shelled fossil cephalopod; a feather duster.',
    'No spiral anywhere. The star dots are markings and arm tips, never a badge.',
  ],
  nameNotes:
    'Ammonite + orbit; the ammonite half no longer fits the sea-lily design (proposed replacements in the report; not renamed).',
  alternates: ['Crinova', 'Lilystar', 'Stellalily'],
  lore: 'The star stones that wash out of the fossil cliffs after storms are the cup plates of old Crinoplume; the living ones let go of the rocks long ago and row through the pools below.',
};
