import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('meltbead'),
  version: 2,
  concept:
    'A golden tortoise beetle of the caldera lava tubes: a gold domed back inside a clear flat glass rim, its body glowing ember-hot through the shell; it grows from a round bead into a broad skirt clamped to hot stone, then lifts its wing cases and spreads red-hot hindwings to fly.',
  inspiration: [
    'tortoise beetles: leaf beetles with a clear, glass-like shield rim around a golden body',
    'glass-blowing: a molten gob of gold glass with a red-hot core showing through',
    'the caldera lava tubes of the Canopy Ruins and the ruin-builders’ lamp niches',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the volcanic caldera lava tubes',
    'the warm edges of the great sinkhole',
    'lamp niches in the step-pyramid',
  ],
  plan: 'shelled',
  motion:
    'breathe idle (the ember glow swells and dims); slam attack, dropping the skirt; Meltlantern bobs and pounces on open wings',
  typeLogic:
    'Bug: a six-legged leaf beetle with clubbed antennae, jointed legs, a seamed pair of elytra and a clear shield rim. Fire: its body runs ember-hot, glowing red through the gold back; the final form spreads red-hot hindwings.',
  palette: { base: '#F2B230', second: '#FFF1CF', accent: '#E8552A', extra: '#6A3A22' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'six jointed gold legs with dark tarsal hooks, elbowed antennae with dark clubs, a beetle head with mandibles under the shield front, the elytral seam',
    fire: 'an ember-red underglow and ember patches showing through the gold elytra; red-hot hindwings on the final form',
  },
  hook: 'a gold beetle back inside a clear flat glass rim, glowing ember-red from within',
  anchors: [
    'a molten-gold elytral dome with a fine seam, inside a pale clear glass rim with dark spots',
    'the ember-red glow along the lower edge of the gold back',
    'gold jointed legs and elbowed antennae with dark clubbed tips',
  ],
  eyes: 'round bead eyes on a gold head that peeks out under the front of the shield rim',
  stages: [
    {
      formId: formId('meltbead'),
      name: 'Meltbead',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug', 'fire'],
      change: 'base: a tall round bead of a beetle on six legs, a narrow clear rim, antennae held forward',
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
      change:
        'clamped down: the shield widens into a broad flat glass skirt pressed to the stone, legs hidden but for the claws, antennae raised',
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
      change:
        'take-off: stands tall, lifts its clear-rimmed elytra open and spreads red-hot hindwings; the glowing banded abdomen shows',
      anatomy: ['shell', 'legs', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the pilot Nutgrub line (green beetles with seeds); Meltbead is gold under clear glass, with no seed or leaf.',
    'Not a turtle: no scutes, no tortoise head or stumpy feet; jointed legs or claws and two clubbed antennae always show.',
    'Archetypes avoided: a spotted round beetle with black spots on red (the spots here are ember patches on gold inside a clear rim); a fire moth with fuzzy wings; a fuzzy orange fire larva; a lamp or dome object with a flame inside (no drawn flame, no cap).',
  ],
  nameNotes:
    'Melt (molten glass) + bead, dome, lantern: a round bead, a broad dome skirt, and a beetle that glows like a lantern when it opens its wings.',
  alternates: ['Glazbug', 'Emberglass', 'Lumbeetle'],
  lore: 'Walkway towns leave a pot of warm ash at the lava-tube mouths; a Meltlantern that stops by lights the path home.',
};
