/**
 * The shared parts of the character looks (track C1): outfits as data, skin tones and hair
 * colours. Region, class and cast looks pick from these.
 */
import type { OutfitDef } from './types';

/** Skin tones, light to deep. NPC variety picks among them deterministically. */
export const SKIN_TONES: readonly number[] = [
  0xf6d7bf, 0xeec3a0, 0xdca37c, 0xc68a62, 0xa86f4b, 0x8a5838, 0x6b4129, 0x51301f,
];

/** Natural hair colours. */
export const HAIR_COLOURS: readonly number[] = [
  0x231a16, 0x3b2a20, 0x5a3b26, 0x7a4e2c, 0xa8703c, 0xc99a52, 0xe0c27c, 0x8c3a24, 0x6f6a66, 0xd8d4cc,
];

/** Grey and white, for elders. */
export const ELDER_HAIR: readonly number[] = [0x9a958e, 0xbab5ae, 0xd8d4cc, 0xeeeae2];

/** Every outfit the looks use. Keys are outfit ids. */
export const OUTFITS = {
  // --- everyday ---
  tunic: {
    hem: 'hip',
    flare: 0,
    sleeves: 'short',
    legs: 'trousers',
    collar: 'round',
    panel: 'none',
    belt: true,
  },
  shirt: {
    hem: 'hip',
    flare: 0,
    sleeves: 'long',
    legs: 'trousers',
    collar: 'v',
    panel: 'buttons',
    belt: false,
  },
  jacket: {
    hem: 'hip',
    flare: 0,
    sleeves: 'long',
    legs: 'trousers',
    collar: 'high',
    panel: 'zip',
    belt: false,
  },
  vest: { hem: 'hip', flare: 0, sleeves: 'long', legs: 'trousers', collar: 'v', panel: 'vest', belt: true },
  dress: {
    hem: 'knee',
    flare: 2,
    sleeves: 'short',
    legs: 'boots',
    collar: 'round',
    panel: 'none',
    belt: true,
  },
  // --- Tidewater: stilt-town fishers and traders ---
  'fisher-smock': {
    hem: 'hip',
    flare: 1,
    sleeves: 'short',
    legs: 'shorts',
    collar: 'round',
    panel: 'bib',
    belt: false,
  },
  'trader-wrap': {
    hem: 'knee',
    flare: 1,
    sleeves: 'short',
    legs: 'wraps',
    collar: 'v',
    panel: 'cross',
    belt: true,
  },
  // --- Terrace: monastery and rope-bridge folk ---
  'monk-robe': {
    hem: 'ankle',
    flare: 1,
    sleeves: 'wide',
    legs: 'wraps',
    collar: 'v',
    panel: 'cross',
    belt: true,
  },
  'bridge-harness': {
    hem: 'hip',
    flare: 0,
    sleeves: 'long',
    legs: 'wraps',
    collar: 'high',
    panel: 'cross',
    belt: true,
  },
  // --- Starwell: observatory scholars in desert garb ---
  'desert-robe': {
    hem: 'ankle',
    flare: 2,
    sleeves: 'wide',
    legs: 'wraps',
    collar: 'cowl',
    panel: 'stripe',
    belt: true,
  },
  'scholar-kaftan': {
    hem: 'knee',
    flare: 1,
    sleeves: 'long',
    legs: 'trousers',
    collar: 'high',
    panel: 'hem-band',
    belt: true,
  },
  // --- Fjord: sailors and lighthouse keepers ---
  'sailor-jersey': {
    hem: 'hip',
    flare: 0,
    sleeves: 'long',
    legs: 'trousers',
    collar: 'high',
    panel: 'stripe',
    belt: false,
  },
  oilskin: {
    hem: 'knee',
    flare: 1,
    sleeves: 'long',
    legs: 'boots',
    collar: 'high',
    panel: 'buttons',
    belt: false,
  },
  // --- Canopy: ruin explorers ---
  'explorer-vest': {
    hem: 'hip',
    flare: 0,
    sleeves: 'short',
    legs: 'shorts',
    collar: 'v',
    panel: 'vest',
    belt: true,
  },
  // --- Sky Shelf: lab staff ---
  'lab-coat': {
    hem: 'knee',
    flare: 0,
    sleeves: 'long',
    legs: 'trousers',
    collar: 'v',
    panel: 'buttons',
    belt: false,
  },
  // --- Iron Capital: workers and officers ---
  overalls: {
    hem: 'hip',
    flare: 0,
    sleeves: 'short',
    legs: 'boots',
    collar: 'round',
    panel: 'bib',
    belt: true,
  },
  'officer-coat': {
    hem: 'knee',
    flare: 0,
    sleeves: 'long',
    legs: 'boots',
    collar: 'high',
    panel: 'buttons',
    belt: true,
    epaulettes: true,
  },
  // --- First Wilds: elders ---
  'elder-shawl': {
    hem: 'ankle',
    flare: 1,
    sleeves: 'long',
    legs: 'wraps',
    collar: 'cowl',
    panel: 'hem-band',
    belt: false,
  },
  'hide-tunic': {
    hem: 'knee',
    flare: 1,
    sleeves: 'none',
    legs: 'wraps',
    collar: 'v',
    panel: 'hem-band',
    belt: true,
  },
  // --- roles ---
  // The healer's uniform: an ankle-length gown with a high collar, a white apron and a belt.
  'healer-gown': {
    hem: 'ankle',
    flare: 1,
    sleeves: 'long',
    legs: 'trousers',
    collar: 'high',
    panel: 'apron',
    belt: true,
  },
  // The shopkeeper's uniform: a shirt under a striped apron with a pocket.
  'shop-apron': {
    hem: 'hip',
    flare: 0,
    sleeves: 'short',
    legs: 'trousers',
    collar: 'v',
    panel: 'striped-apron',
    belt: false,
  },
  uniform: {
    hem: 'hip',
    flare: 0,
    sleeves: 'long',
    legs: 'boots',
    collar: 'high',
    panel: 'buttons',
    belt: true,
    epaulettes: true,
  },
  jumpsuit: {
    hem: 'hip',
    flare: 0,
    sleeves: 'long',
    legs: 'boots',
    collar: 'high',
    panel: 'zip',
    belt: true,
  },
  longcoat: {
    hem: 'knee',
    flare: 1,
    sleeves: 'long',
    legs: 'boots',
    collar: 'high',
    panel: 'none',
    belt: true,
  },
  cloak: {
    hem: 'ankle',
    flare: 2,
    sleeves: 'wide',
    legs: 'boots',
    collar: 'hood',
    panel: 'none',
    belt: false,
  },
  'battle-gi': {
    hem: 'hip',
    flare: 1,
    sleeves: 'short',
    legs: 'trousers',
    collar: 'v',
    panel: 'cross',
    belt: true,
  },
  parka: { hem: 'hip', flare: 1, sleeves: 'long', legs: 'boots', collar: 'hood', panel: 'zip', belt: false },
  'track-top': {
    hem: 'waist',
    flare: 0,
    sleeves: 'long',
    legs: 'trousers',
    collar: 'high',
    panel: 'zip',
    belt: false,
  },
} as const satisfies Record<string, OutfitDef>;

export type OutfitId = keyof typeof OUTFITS;

export function outfitOf(id: string): OutfitDef {
  return (OUTFITS as Record<string, OutfitDef>)[id] ?? OUTFITS.tunic;
}
