// Catalog slot: fw-x2-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('vigilpod'),
  version: 3,
  concept:
    'A living-fossil horseshoe crab that reads the stars: its smooth domed shell is dotted like a star map, and when it grows it rises tall on its walking legs with its shell level, the dots join into a glowing constellation, a violet glow lights the crown and the planted spike tip glows like a comet.',
  inspiration: [
    'horseshoe crabs (the domed horseshoe shell, hinged abdomen with side spines, long tail spine, compound eyes)',
    'star charts and constellation lines',
    'comets and their glowing tails',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds tidal estuary beaches on clear nights', 'the mud flats below the fossil cliffs'],
  plan: 'crustacean',
  motion: 'both stages breathe slowly and strike with the claws; Vigilstar breathes slower',
  typeLogic:
    'Psychic: it keeps an unblinking vigil and senses what is coming from the turn of the sky. Astra: its shell is a living star map that lights up with the night sky.',
  palette: {
    base: '#4A4FA0',
    second: '#ECEAFB',
    accent: '#B07AE8',
    extra: '#FFE29A',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'violet compound eyes that watch without blinking and a violet glow on the shell',
    astra: 'star-white dots scattered like a star map, joined into a constellation with a bright star',
  },
  hook: 'a smooth domed horseshoe shell dotted like a star map, with a spined hinged tail plate and a long tail spike lying low behind',
  anchors: [
    'deep indigo-blue domed crown inside a broad star-white brim (the outline reads by value)',
    'star-white star-map dots',
    'two large violet eyes at the front of the dome',
    'the hinged spined abdomen and the long tail spine lying low behind',
  ],
  eyes: 'round, with violet irises, set side by side at the front of the dome (the median eyes of a horseshoe crab)',
  stages: [
    {
      formId: formId('vigilpod'),
      name: 'Vigilpod',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'astra'],
      change:
        'base: crouched low on the sand, a horseshoe dome seen front three-quarter from above with a star-white brim, a few star dots and two big eyes, jointed legs with small pincers peeking under the brim, a hinged spined tail plate and the tail spike swung low on the sand',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('vigilbloom'),
      name: 'Vigilbloom',
      stage: 2,
      from: formId('vigilpod'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'astra'],
      change: 'A developing crest and the emerging markings of Vigilstar',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('vigilstar'),
      name: 'Vigilstar',
      stage: 3,
      from: formId('vigilbloom'),
      cls: 'l',
      scale: 1,
      types: ['psychic', 'astra'],
      change:
        'rises tall and level on its walking legs (four near, two far), a bigger shell with a violet glow along its crown; the star dots join into a constellation of four-pointed stars with a gold bright star and a violet star, the tail plate grows longer spines and the planted spike tip glows pale gold like a comet',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
      branchNote: 'Suggested condition: level up at night under a clear sky.',
    },
  ],
  lookAlikeWatch: [
    'Not a helmet or a bowl with eyes: jointed legs, pincers, the hinged abdomen and the tail spine stay visible. The tail spike lies low or is planted as a lever, never raised like a pole.',
    'Archetypes avoided: a brown fossil shell creature with eyes peering from under a dome; a starfish with a jewel core; a trilobite with a single plate.',
  ],
  nameNotes: 'Vigil + pod; vigil + star. Shared Vigil- prefix.',
  alternates: ['Starwatch', 'Domewatch'],
  lore: 'On the night before a great storm, every Vigilpod on the estuary turns its tail spine the same way.',
};
