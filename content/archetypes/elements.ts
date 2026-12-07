/**
 * Ten shared talent trees built around one or two types (creatures-progression draft §3.9).
 * Together with the role trees they make 24. Every type is the main type of one tree or the
 * second type of another (normal is ironfist's second). The trees share one template: type
 * power at tiers 1, 2, 4 and the capstone, a cheaper stamina cost for the main type, two
 * status immunities, a reactive-combo node at tier 3 and the signature-combo capstone.
 * Three trees make their two tier-1 type nodes exclusive (a choice of focus).
 *
 * The ids flamekeeper, stoneguard and skydancer, and the nodes kindle, banked-coals,
 * pebble-hide, bedrock, updraft and lift, keep the provisional paths' ids (track T10).
 */
import type { EffectSpec } from '../../src/contracts/move';
import type { ArchetypeDef } from '../../src/contracts/talent';
import { defineContent, type Raw } from '../_lib';
import {
  accuracy,
  airborne,
  costMul,
  immune,
  type NodeSpec,
  reactive,
  regen,
  signature,
  statBoost,
  TREE_PROVENANCE,
  tree,
  typeBoost,
} from './_tree';

/** [key, name] for the 11 nodes in tier order: 3, 3, 2, 2, 1. */
type Names = [
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
];

interface ElementSpec {
  main: string;
  /** The second type, or null for a one-type tree (its slots get stamina and stat nodes). */
  second: string | null;
  immunities: [string, string];
  /** Tier-1 type nodes exclusive (choose a focus). */
  focusChoice?: boolean;
  /** Replaces a node's effects, by key. */
  override?: Record<string, EffectSpec[]>;
}

function elemental(id: string, name: string, s: ElementSpec, n: Names): Raw<ArchetypeDef> {
  const a = s.main;
  const b = s.second;
  const ofMain = { type: a };
  const effects: EffectSpec[][] = [
    [typeBoost(a, 1.04)],
    b ? [typeBoost(b, 1.04)] : [statBoost('spa', 1.03), statBoost('atk', 1.03)],
    [immune(s.immunities[0])],
    [typeBoost(a, 1.06)],
    [costMul(0.92, ofMain)],
    b ? [typeBoost(b, 1.06)] : [regen(2)],
    [reactive, accuracy(1.03, ofMain)],
    [immune(s.immunities[1])],
    [typeBoost(a, 1.08)],
    b ? [typeBoost(b, 1.08)] : [costMul(0.88, ofMain)],
    b ? [signature, typeBoost(a, 1.1), typeBoost(b, 1.1)] : [signature, typeBoost(a, 1.12)],
  ];
  const nodes: NodeSpec[] = n.map(([key, label], i) => ({
    key,
    name: label,
    effects: s.override?.[key] ?? (effects[i] as EffectSpec[]),
    ...(s.focusChoice && i < 2 ? { exclusive: 'focus' } : {}),
  }));
  const at = (i: number) => nodes[i] as NodeSpec;
  return tree(id, name, {
    t1: [at(0), at(1), at(2)],
    t2: [at(3), at(4), at(5)],
    t3: [at(6), at(7)],
    t4: [at(8), at(9)],
    t5: at(10),
  });
}

export const ELEMENT_TREES = defineContent('archetype', TREE_PROVENANCE, [
  elemental(
    'flamekeeper',
    'Flamekeeper',
    { main: 'fire', second: 'light', immunities: ['burn', 'frostbite'] },
    [
      ['kindle', 'Kindle'],
      ['glow', 'Glow'],
      ['ash-skin', 'Ash Skin'],
      ['banked-coals', 'Banked Coals'],
      ['slow-fuse', 'Slow Fuse'],
      ['lamplight', 'Lamplight'],
      ['flashback', 'Flashback'],
      ['hearth-warmth', 'Hearth Warmth'],
      ['forge-heart', 'Forge Heart'],
      ['beacon', 'Beacon'],
      ['wildfire', 'Wildfire'],
    ],
  ),
  elemental(
    'tidecaller',
    'Tidecaller',
    { main: 'water', second: 'ice', immunities: ['frostbite', 'burn'], focusChoice: true },
    [
      ['ripple', 'Ripple'],
      ['rime', 'Rime'],
      ['cold-blood', 'Cold Blood'],
      ['undertow', 'Undertow'],
      ['easy-current', 'Easy Current'],
      ['hoarfrost', 'Hoarfrost'],
      ['rip-tide', 'Rip Tide'],
      ['steam-veil', 'Steam Veil'],
      ['spring-tide', 'Spring Tide'],
      ['pack-ice', 'Pack Ice'],
      ['moon-tide', 'Moon Tide'],
    ],
  ),
  elemental('wildgrowth', 'Wildgrowth', { main: 'grass', second: 'bug', immunities: ['poison', 'sleep'] }, [
    ['sprout', 'Sprout'],
    ['hive-sense', 'Hive Sense'],
    ['bitter-sap', 'Bitter Sap'],
    ['deep-roots', 'Deep Roots'],
    ['sun-feeder', 'Sun Feeder'],
    ['chitin', 'Chitin'],
    ['snapvine', 'Snapvine'],
    ['dawn-chorus', 'Dawn Chorus'],
    ['old-growth', 'Old Growth'],
    ['brood-crown', 'Brood Crown'],
    ['green-tide', 'Green Tide'],
  ]),
  elemental(
    'skydancer',
    'Skydancer',
    {
      main: 'air',
      second: 'dragon',
      immunities: ['paralysis', 'frostbite'],
      override: { lift: [airborne] },
    },
    [
      ['updraft', 'Updraft'],
      ['wyrm-spark', 'Wyrm Spark'],
      ['loose-feathers', 'Loose Feathers'],
      ['tailwind-rider', 'Tailwind Rider'],
      ['glide', 'Glide'],
      ['lift', 'Lift'],
      ['wingover', 'Wingover'],
      ['high-cold', 'High Cold'],
      ['squall-heart', 'Squall Heart'],
      ['elder-scale', 'Elder Scale'],
      ['jetstream', 'Jetstream'],
    ],
  ),
  elemental(
    'stormcaller',
    'Stormcaller',
    { main: 'electric', second: 'metal', immunities: ['paralysis', 'burn'] },
    [
      ['humming-wire', 'Humming Wire'],
      ['tempered', 'Tempered'],
      ['grounded', 'Grounded'],
      ['live-wire', 'Live Wire'],
      ['short-path', 'Short Path'],
      ['rivet', 'Rivet'],
      ['arc-flash', 'Arc Flash'],
      ['heat-sink', 'Heat Sink'],
      ['thunderhead', 'Thunderhead'],
      ['alloy-core', 'Alloy Core'],
      ['tempest-engine', 'Tempest Engine'],
    ],
  ),
  elemental(
    'stoneguard',
    'Stoneguard',
    { main: 'rock', second: 'terra', immunities: ['poison', 'paralysis'] },
    [
      ['gravel', 'Gravel'],
      ['loam', 'Loam'],
      ['pebble-hide', 'Pebble Hide'],
      ['bedrock', 'Bedrock'],
      ['quarry-rhythm', 'Quarry Rhythm'],
      ['fault-line', 'Fault Line'],
      ['slide-reflex', 'Slide Reflex'],
      ['steady-pulse', 'Steady Pulse'],
      ['quarry-fist', 'Quarry Fist'],
      ['tectonic', 'Tectonic'],
      ['mountain-root', 'Mountain Root'],
    ],
  ),
  elemental(
    'duskstalker',
    'Duskstalker',
    { main: 'dark', second: 'ghost', immunities: ['sleep', 'venom'], focusChoice: true },
    [
      ['shade', 'Shade'],
      ['wisp-touch', 'Wisp Touch'],
      ['night-eyes', 'Night Eyes'],
      ['umbra', 'Umbra'],
      ['soft-tread', 'Soft Tread'],
      ['grave-chill', 'Grave Chill'],
      ['from-behind', 'From Behind'],
      ['bloodless', 'Bloodless'],
      ['eclipse', 'Eclipse'],
      ['haunting', 'Haunting'],
      ['nightfall', 'Nightfall'],
    ],
  ),
  elemental(
    'mindweaver',
    'Mindweaver',
    { main: 'psychic', second: 'astra', immunities: ['sleep', 'paralysis'], focusChoice: true },
    [
      ['inkling', 'Inkling'],
      ['stardust', 'Stardust'],
      ['lucid', 'Lucid'],
      ['thought-loom', 'Thought Loom'],
      ['easy-focus', 'Easy Focus'],
      ['orbit', 'Orbit'],
      ['insight-flash', 'Flash of Insight'],
      ['clear-nerve', 'Clear Nerve'],
      ['mind-palace', 'Mind Palace'],
      ['comet-trail', 'Comet Trail'],
      ['starweave', 'Starweave'],
    ],
  ),
  elemental('venomist', 'Venomist', { main: 'poison', second: null, immunities: ['poison', 'venom'] }, [
    ['tainted', 'Tainted'],
    ['acrid', 'Acrid'],
    ['bile-proof', 'Bile-Proof'],
    ['toxic-bloom', 'Toxic Bloom'],
    ['slow-drip', 'Slow Drip'],
    ['fume-lungs', 'Fume Lungs'],
    ['sting-reflex', 'Sting Reflex'],
    ['antivenin', 'Antivenin'],
    ['blight', 'Blight'],
    ['distiller', 'Distiller'],
    ['mire-sovereign', 'Mire Sovereign'],
  ]),
  elemental(
    'ironfist',
    'Ironfist',
    { main: 'fighting', second: 'normal', immunities: ['paralysis', 'frostbite'] },
    [
      ['knuckles', 'Knuckles'],
      ['plain-strength', 'Plain Strength'],
      ['shake-it-off', 'Shake It Off'],
      ['combination', 'Combination'],
      ['footwork', 'Footwork'],
      ['honest-work', 'Honest Work'],
      ['guard-break', 'Guard Break'],
      ['warm-blood', 'Warm Blood'],
      ['dojo-master', 'Dojo Master'],
      ['everyday-hero', 'Everyday Hero'],
      ['grandmaster', 'Grandmaster Form'],
    ],
  ),
] satisfies Raw<ArchetypeDef>[]);
