import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('meltbead'),
  version: 1,
  concept:
    'A tortoise beetle whose clear glassy shield has fused into a lantern dome around a living ember; it trundles along the caldera lava tubes lighting the way and grows into a walking glass lantern.',
  inspiration: [
    'tortoise beetles: leaf beetles with a clear, glass-like shield rim around a golden body',
    'hand lanterns and glass-blowing: a molten gob of glass around a glowing core',
    'the caldera lava tubes of the Canopy Ruins and the ruin-builders’ lamp niches',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the volcanic caldera lava tubes',
    'the warm edges of the great sinkhole',
    'lamp niches in the step-pyramid',
  ],
  plan: 'shelled',
  motion: 'breathe idle (the ember swells and dims); slam attack, dropping the dome',
  typeLogic:
    'Bug: a six-legged leaf beetle with clubbed antennae, jointed legs and a shield. Fire: the shield holds a living ember that heats the glass; the final form vents heat through a crown.',
  palette: { base: '#F2B230', second: '#FFF1CF', accent: '#E8552A', extra: '#6A3A22' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'six jointed gold legs with dark tarsal hooks, clubbed segmented antennae, a beetle head with mandibles tucked under a shield rim',
    fire: 'an orange-red flame core with a pale hot heart glowing inside the glass dome; a vented crown on the final form',
  },
  hook: 'a clear glass dome with a glowing ember inside it',
  anchors: [
    'molten-gold body and head under a pale glass dome',
    'the ember flame inside the dome',
    'gold jointed legs and elbowed antennae with dark clubbed tips',
  ],
  eyes: 'small round bead eyes on a gold head that peeks out under the front of the dome',
  stages: [
    {
      formId: formId('meltbead'),
      name: 'Meltbead',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug', 'fire'],
      change: 'base: a round bead of a beetle, a small ember inside a near-spherical glass dome',
      anatomy: ['shell', 'legs'],
    },
    {
      formId: formId('meltdome'),
      name: 'Meltdome',
      stage: 2,
      from: formId('meltbead'),
      cls: 's',
      scale: 1,
      types: ['bug', 'fire'],
      change: 'the dome widens and grows a flat glass flange rim with dark spots',
      anatomy: ['shell', 'legs'],
    },
    {
      formId: formId('meltlantern'),
      name: 'Meltlantern',
      stage: 3,
      from: formId('meltdome'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'fire'],
      change: 'a tall glass dome holding a three-tongued flame, capped by a vented crown plate',
      anatomy: ['shell', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the pilot Nutgrub line (green beetles with seeds); Meltbead is gold under clear glass, with no seed or leaf.',
    'Not a turtle: no scutes, no tortoise head or stumpy feet; six thin jointed legs and two clubbed antennae always show.',
    'Archetypes avoided: a fire moth with fuzzy wings; a fuzzy orange fire larva; a candle or lamp object with a face (the head, legs and antennae are anatomy).',
  ],
  nameNotes: 'Melt (molten glass) + bead, dome, lantern: the glass grows from a bead to a lantern.',
  alternates: ['Glazbug', 'Emberglass', 'Lumbeetle'],
  lore: 'Walkway towns leave a pot of warm ash at the lava-tube mouths; a Meltlantern that stops by lights the path home.',
};
