/**
 * Talent assignments for the 30 pilot forms (12 families; creatures-progression draft §3.9):
 * three shared trees and 2–4 family nodes each. The family data files (`content/families/
 * <id>/data.ts`, not written yet) copy these into `FormDef.talentPaths` and `talentExtras`.
 *
 * Forms of one family keep their family nodes, so a linear evolution refunds only the nodes of
 * a tree the new form drops (dripseed, sandsift). Echolet branches: Choirwing keeps the tempo
 * tree and gains mindweaver, Hushfang keeps the skirmisher tree and gains duskstalker, so each
 * branch refunds the other's tree.
 */
import type { TalentNodeDef } from '../../src/contracts/talent';
import type { Raw } from '../_lib';
import {
  accuracy,
  airborne,
  costMul,
  crit,
  familyNode,
  immune,
  pool,
  regen,
  statBoost,
  typeBoost,
} from './_tree';

export interface PilotTalents {
  talentPaths: readonly [string, string, string];
  talentExtras: readonly Raw<TalentNodeDef>[];
}

const BRIM = [
  familyNode('brimbub', 1, {
    key: 'fume-cloud',
    name: 'Fume Cloud',
    effects: [accuracy(1.05, { type: 'poison' })],
  }),
  familyNode('brimbub', 2, {
    key: 'boil-over',
    name: 'Boil Over',
    effects: [typeBoost('fire', 1.05)],
    minStage: 2,
  }),
  familyNode('brimbub', 3, { key: 'crater-born', name: 'Crater-Born', effects: [pool(5)] }),
];
const CURL = [
  familyNode('curlguard', 1, { key: 'curl-up', name: 'Curl Up Tight', effects: [statBoost('def', 1.04)] }),
  familyNode('curlguard', 2, {
    key: 'plated-knuckles',
    name: 'Plated Knuckles',
    effects: [typeBoost('metal', 1.05)],
  }),
  familyNode('curlguard', 3, {
    key: 'counterpunch',
    name: 'Counterpunch',
    effects: [crit(1, { tag: 'contact' })],
    minStage: 2,
  }),
];
const DROP = [
  familyNode('dripseed', 1, { key: 'stilt-roots', name: 'Stilt Roots', effects: [statBoost('def', 1.03)] }),
  familyNode('dripseed', 2, {
    key: 'tidal-roots',
    name: 'Tidal Roots',
    effects: [typeBoost('water', 1.05)],
    minStage: 2,
  }),
  familyNode('dripseed', 3, {
    key: 'mangrove-wall',
    name: 'Mangrove Wall',
    effects: [statBoost('spd', 1.06)],
    minStage: 3,
  }),
];
const ECHO = [
  familyNode('echolet', 1, {
    key: 'big-ears',
    name: 'Big Ears',
    effects: [accuracy(1.05, { tag: 'sound' })],
  }),
  familyNode('echolet', 2, { key: 'echo-sense', name: 'Echo Sense', effects: [accuracy(1.03)] }),
];
const KITE = [
  familyNode('kiteray', 1, { key: 'kite-tail', name: 'Kite Tail', effects: [regen(1)] }),
  familyNode('kiteray', 2, { key: 'ray-glide', name: 'Ray Glide', effects: [airborne], minStage: 2 }),
  familyNode('kiteray', 3, {
    key: 'vault',
    name: 'Vault',
    effects: [typeBoost('dragon', 1.06)],
    minStage: 3,
  }),
];
const NAR = [
  familyNode('narwee', 1, { key: 'blubber', name: 'Blubber', effects: [statBoost('def', 1.03)] }),
  familyNode('narwee', 2, { key: 'spire-horn', name: 'Spire Horn', effects: [crit(1, { tag: 'contact' })] }),
];
const NUT = [
  familyNode('nutgrub', 1, { key: 'seed-store', name: 'Seed Store', effects: [pool(3)] }),
  familyNode('nutgrub', 2, {
    key: 'roll-out',
    name: 'Roll Along',
    effects: [costMul(0.95, { tag: 'contact' })],
  }),
  familyNode('nutgrub', 3, {
    key: 'scarab-shell',
    name: 'Scarab Shell',
    effects: [statBoost('def', 1.06)],
    minStage: 3,
  }),
];
const PUFF = [
  familyNode('puffwick', 1, { key: 'puff-up', name: 'Puff Up', effects: [statBoost('spd', 1.03)] }),
  familyNode('puffwick', 2, {
    key: 'beacon-bill',
    name: 'Beacon Bill',
    effects: [typeBoost('light', 1.05)],
    minStage: 2,
  }),
];
const RAG = [
  familyNode('raggard', 1, { key: 'loose-threads', name: 'Loose Threads', effects: [accuracy(1.03)] }),
  familyNode('raggard', 2, {
    key: 'pennant-wind',
    name: 'Pennant Wind',
    effects: [typeBoost('air', 1.05)],
    minStage: 2,
  }),
];
const SAND = [
  familyNode('sandsift', 1, { key: 'sand-swim', name: 'Sand Swim', effects: [regen(1)] }),
  familyNode('sandsift', 2, { key: 'dune-coil', name: 'Dune Coil', effects: [statBoost('def', 1.05)] }),
  familyNode('sandsift', 3, {
    key: 'star-coil',
    name: 'Star Coil',
    effects: [typeBoost('astra', 1.06)],
    minStage: 3,
  }),
];
const SHAG = [
  familyNode('slateling', 1, { key: 'shaggy', name: 'Shaggy', effects: [immune('frostbite')] }),
  familyNode('slateling', 2, { key: 'ledge-step', name: 'Ledge Step', effects: [accuracy(1.03)] }),
  familyNode('slateling', 3, {
    key: 'terrace-horn',
    name: 'Terrace Horn',
    effects: [crit(1, { tag: 'contact' })],
    minStage: 2,
  }),
];
const ZAP = [
  familyNode('zapsand', 1, {
    key: 'static-sand',
    name: 'Charged Sand',
    effects: [accuracy(1.03, { type: 'electric' })],
  }),
  familyNode('zapsand', 2, {
    key: 'glass-skin',
    name: 'Glass Skin',
    effects: [statBoost('spd', 1.05)],
    minStage: 2,
  }),
];

const p = (a: string, b: string, c: string, extras: readonly Raw<TalentNodeDef>[]): PilotTalents => ({
  talentPaths: [a, b, c],
  talentExtras: extras,
});

/** By form id. */
export const PILOT_TALENTS: Readonly<Record<string, PilotTalents>> = Object.freeze({
  brimbub: p('flamekeeper', 'venomist', 'siphoner', BRIM),
  brimboil: p('flamekeeper', 'venomist', 'siphoner', BRIM),
  curlguard: p('ironfist', 'bulwark', 'stormcaller', CURL),
  platefist: p('ironfist', 'bulwark', 'stormcaller', CURL),
  dripseed: p('wildgrowth', 'medic', 'bulwark', DROP),
  stiltsprout: p('wildgrowth', 'medic', 'tidecaller', DROP),
  mangrovern: p('wildgrowth', 'medic', 'tidecaller', DROP),
  echolet: p('chorister', 'tempo', 'skirmisher', ECHO),
  choirwing: p('chorister', 'tempo', 'mindweaver', [
    ...ECHO,
    familyNode('echolet', 3, {
      key: 'choir-voice',
      name: 'Choir Voice',
      effects: [typeBoost('psychic', 1.06)],
      minStage: 2,
    }),
  ]),
  hushfang: p('chorister', 'skirmisher', 'duskstalker', [
    ...ECHO,
    familyNode('echolet', 3, {
      key: 'silent-fang',
      name: 'Silent Fang',
      effects: [crit(1, { tag: 'bite' })],
      minStage: 2,
    }),
  ]),
  kiteray: p('skydancer', 'skirmisher', 'tempo', KITE),
  raydrake: p('skydancer', 'skirmisher', 'tempo', KITE),
  vaultmanta: p('skydancer', 'skirmisher', 'tempo', KITE),
  narwee: p('tidecaller', 'bruiser', 'marathoner', NAR),
  spirewhal: p('tidecaller', 'bruiser', 'marathoner', NAR),
  nutgrub: p('wildgrowth', 'bulwark', 'predator', NUT),
  seedroller: p('wildgrowth', 'bulwark', 'predator', NUT),
  grovescarab: p('wildgrowth', 'bulwark', 'predator', NUT),
  puffwick: p('tidecaller', 'flamekeeper', 'medic', PUFF),
  beaconbill: p('tidecaller', 'flamekeeper', 'medic', PUFF),
  raggard: p('duskstalker', 'trickster', 'skydancer', RAG),
  pennantom: p('duskstalker', 'trickster', 'skydancer', RAG),
  sandsift: p('stoneguard', 'predator', 'marathoner', SAND),
  duneloop: p('stoneguard', 'predator', 'marathoner', SAND),
  starcoil: p('stoneguard', 'mindweaver', 'marathoner', SAND),
  slateling: p('ironfist', 'bruiser', 'stoneguard', SHAG),
  ledgehorn: p('ironfist', 'bruiser', 'stoneguard', SHAG),
  tierback: p('ironfist', 'bruiser', 'stoneguard', SHAG),
  zapsand: p('stormcaller', 'stoneguard', 'bruiser', ZAP),
  glasstorm: p('stormcaller', 'stoneguard', 'bruiser', ZAP),
});
