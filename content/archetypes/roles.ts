/**
 * Fourteen shared talent trees built around a way of fighting rather than a type
 * (creatures-progression draft §3.9). Each has the §3.9 shape: three tier-1 nodes, three
 * tier-2, two tier-3, two tier-4 and one capstone. One tier-3 node per tree unlocks reactive
 * combos and every capstone unlocks signature combos (§3.8), so any build can reach both.
 * Numbers are provisional; the campaign simulation tunes them.
 */
import type { ArchetypeDef } from '../../src/contracts/talent';
import { defineContent, type Raw } from '../_lib';
import {
  accuracy,
  costAdd,
  costMul,
  crit,
  immune,
  pool,
  priority,
  reactive,
  regen,
  signature,
  statBoost,
  TREE_PROVENANCE,
  tree,
} from './_tree';

export const ROLE_TREES = defineContent('archetype', TREE_PROVENANCE, [
  tree('bruiser', 'Bruiser', {
    t1: [
      { key: 'heavy-hands', name: 'Heavy Hands', effects: [statBoost('atk', 1.04)] },
      { key: 'leathered', name: 'Leathered', effects: [statBoost('def', 1.03)] },
      { key: 'close-quarters', name: 'Close Quarters', effects: [costMul(0.95, { tag: 'contact' })] },
    ],
    t2: [
      { key: 'follow-through', name: 'Follow-Through', effects: [statBoost('atk', 1.06)] },
      { key: 'second-wind', name: 'Second Wind', effects: [regen(2)] },
      { key: 'shrug-off', name: 'Shrug Off', effects: [immune('paralysis')] },
    ],
    t3: [
      { key: 'counterweight', name: 'Counterweight', effects: [reactive, statBoost('def', 1.04)] },
      { key: 'knockout-swing', name: 'Knockout Swing', effects: [crit(1, { tag: 'contact' })] },
    ],
    t4: [
      { key: 'juggernaut', name: 'Juggernaut', effects: [statBoost('atk', 1.1)] },
      { key: 'unbowed', name: 'Unbowed', effects: [statBoost('def', 1.08), pool(5)] },
    ],
    t5: { key: 'titan-grip', name: 'Titan Grip', effects: [signature, statBoost('atk', 1.12)] },
  }),
  tree('bulwark', 'Bulwark', {
    t1: [
      { key: 'braced-stance', name: 'Braced Stance', effects: [statBoost('def', 1.04)] },
      { key: 'calm-core', name: 'Calm Core', effects: [statBoost('spd', 1.04)] },
      { key: 'shield-habit', name: 'Shield Habit', effects: [costMul(0.9, { tag: 'guard' })] },
    ],
    t2: [
      { key: 'plated', name: 'Plated', effects: [statBoost('def', 1.06)] },
      { key: 'warded', name: 'Warded', effects: [statBoost('spd', 1.06)] },
      { key: 'deep-reserve', name: 'Deep Reserve', effects: [pool(5)] },
    ],
    t3: [
      { key: 'riposte-guard', name: 'Riposte Guard', effects: [reactive, costAdd(-3, { tag: 'guard' })] },
      { key: 'unshaken', name: 'Unshaken', effects: [immune('sleep')] },
    ],
    t4: [
      { key: 'rampart', name: 'Rampart', effects: [statBoost('def', 1.1)] },
      { key: 'aegis', name: 'Aegis', effects: [statBoost('spd', 1.1)] },
    ],
    t5: {
      key: 'living-fortress',
      name: 'Living Fortress',
      effects: [signature, statBoost('def', 1.08), statBoost('spd', 1.08)],
    },
  }),
  tree('tempo', 'Tempo', {
    t1: [
      { key: 'quick-breath', name: 'Quick Breath', effects: [regen(1)] },
      { key: 'light-step', name: 'Light Step', effects: [costMul(0.97)] },
      { key: 'sure-footing', name: 'Sure Footing', effects: [accuracy(1.03)] },
    ],
    t2: [
      { key: 'paced', name: 'Paced', effects: [regen(2)] },
      { key: 'efficient', name: 'Efficient', effects: [costMul(0.95)] },
      { key: 'long-lungs', name: 'Long Lungs', effects: [pool(5)] },
    ],
    t3: [
      { key: 'beat-ahead', name: 'Beat Ahead', effects: [reactive, regen(1)] },
      { key: 'snap-strike', name: 'Snap Strike', effects: [priority({ tag: 'interrupt' })] },
    ],
    t4: [
      { key: 'flow-state', name: 'Flow State', effects: [regen(3)] },
      { key: 'economy', name: 'Economy of Motion', effects: [costMul(0.9)] },
    ],
    t5: { key: 'perpetual-motion', name: 'Perpetual Motion', effects: [signature, regen(3), pool(5)] },
  }),
  tree('hexer', 'Hexer', {
    t1: [
      { key: 'murmur', name: 'Murmur', effects: [costMul(0.95, { category: 'status' })] },
      { key: 'fixed-stare', name: 'Fixed Stare', effects: [accuracy(1.05, { category: 'status' })] },
      { key: 'warded-will', name: 'Warded Will', effects: [immune('sleep')] },
    ],
    t2: [
      {
        key: 'lingering-curse',
        name: 'Lingering Hex',
        effects: [costAdd(-2, { category: 'status' })],
        exclusive: 'focus',
      },
      {
        key: 'piercing-gaze',
        name: 'Piercing Gaze',
        effects: [accuracy(1.08, { category: 'status' })],
        exclusive: 'focus',
      },
      { key: 'quiet-mind', name: 'Quiet Mind', effects: [statBoost('spd', 1.05)] },
    ],
    t3: [
      { key: 'reflex-hex', name: 'Reflex Hex', effects: [reactive, accuracy(1.03, { category: 'status' })] },
      { key: 'thin-veil', name: 'Thin Veil', effects: [immune('poison')] },
    ],
    t4: [
      { key: 'grand-hex', name: 'Grand Hex', effects: [costMul(0.85, { category: 'status' })] },
      { key: 'cold-focus', name: 'Cold Focus', effects: [statBoost('spa', 1.08)] },
    ],
    t5: {
      key: 'witching-hour',
      name: 'Witching Hour',
      effects: [signature, priority({ category: 'status' })],
    },
  }),
  tree('medic', 'Medic', {
    t1: [
      { key: 'steady-hands', name: 'Steady Hands', effects: [costMul(0.9, { tag: 'heal' })] },
      { key: 'clean-blood', name: 'Clean Blood', effects: [immune('poison')] },
      { key: 'rest-easy', name: 'Rest Easy', effects: [regen(1)] },
    ],
    t2: [
      { key: 'quick-dressing', name: 'Quick Dressing', effects: [costAdd(-3, { tag: 'heal' })] },
      { key: 'cool-head', name: 'Cool Head', effects: [immune('burn')] },
      { key: 'bedside', name: 'Bedside Calm', effects: [statBoost('spd', 1.05)] },
    ],
    t3: [
      { key: 'first-response', name: 'First Response', effects: [reactive, regen(1)] },
      { key: 'antidote-sense', name: 'Antidote Sense', effects: [immune('venom')] },
    ],
    t4: [
      { key: 'field-surgeon', name: 'Field Surgeon', effects: [costMul(0.8, { tag: 'heal' })] },
      { key: 'vital-reserve', name: 'Vital Reserve', effects: [pool(10)] },
    ],
    t5: { key: 'lifebinder', name: 'Lifebinder', effects: [signature, priority({ tag: 'heal' })] },
  }),
  tree('skirmisher', 'Skirmisher', {
    t1: [
      { key: 'honed-edge', name: 'Honed Edge', effects: [accuracy(1.03)] },
      { key: 'darting', name: 'Darting', effects: [costMul(0.95, { category: 'physical' })] },
      { key: 'loose-limbs', name: 'Loose Limbs', effects: [immune('paralysis')] },
    ],
    t2: [
      {
        key: 'find-the-gap',
        name: 'Find the Gap',
        effects: [crit(1, { category: 'physical' })],
        exclusive: 'line',
      },
      { key: 'hit-and-fade', name: 'Hit and Fade', effects: [regen(2)], exclusive: 'line' },
      { key: 'quick-eye', name: 'Quick Eye', effects: [accuracy(1.05)] },
    ],
    t3: [
      { key: 'counter-feint', name: 'Counter-Feint', effects: [reactive, accuracy(1.03)] },
      { key: 'opening-cut', name: 'Opening Cut', effects: [statBoost('atk', 1.06)] },
    ],
    t4: [
      { key: 'killing-angle', name: 'Killing Angle', effects: [crit(1)] },
      { key: 'skirl', name: 'Skirl', effects: [statBoost('atk', 1.08)] },
    ],
    t5: {
      key: 'thousand-cuts',
      name: 'Thousand Cuts',
      effects: [signature, statBoost('atk', 1.08), accuracy(1.05)],
    },
  }),
  tree('arcanist', 'Arcanist', {
    t1: [
      { key: 'spark-of-will', name: 'Spark of Will', effects: [statBoost('spa', 1.04)] },
      { key: 'channel', name: 'Channel', effects: [costMul(0.95, { category: 'special' })] },
      { key: 'mind-ward', name: 'Mind Ward', effects: [statBoost('spd', 1.03)] },
    ],
    t2: [
      { key: 'resonance', name: 'Resonance', effects: [statBoost('spa', 1.06)] },
      { key: 'clear-sight', name: 'Clear Sight', effects: [accuracy(1.05, { category: 'special' })] },
      { key: 'still-pool', name: 'Still Pool', effects: [regen(2)] },
    ],
    t3: [
      { key: 'echo-cast', name: 'Echo Cast', effects: [reactive, statBoost('spa', 1.03)] },
      { key: 'warding-sigil', name: 'Warding Sigil', effects: [immune('frostbite')] },
    ],
    t4: [
      { key: 'overchannel', name: 'Overchannel', effects: [statBoost('spa', 1.1)] },
      { key: 'thrift', name: 'Arcane Thrift', effects: [costMul(0.88, { category: 'special' })] },
    ],
    t5: { key: 'archmage-focus', name: 'Archmage Focus', effects: [signature, statBoost('spa', 1.12)] },
  }),
  tree('marksman', 'Marksman', {
    t1: [
      { key: 'steady-aim', name: 'Steady Aim', effects: [accuracy(1.05, { tag: 'beam' })] },
      { key: 'long-sight', name: 'Long Sight', effects: [accuracy(1.03)] },
      { key: 'braced-shot', name: 'Braced Shot', effects: [costMul(0.95, { tag: 'beam' })] },
    ],
    t2: [
      { key: 'true-line', name: 'True Line', effects: [accuracy(1.08, { tag: 'beam' })] },
      { key: 'patient', name: 'Patient', effects: [regen(2)] },
      { key: 'weak-point', name: 'Weak Point', effects: [statBoost('spa', 1.05)] },
    ],
    t3: [
      { key: 'snap-shot', name: 'Snap Shot', effects: [reactive, accuracy(1.03)] },
      { key: 'bullseye', name: 'Bullseye', effects: [crit(1, { tag: 'beam' })] },
    ],
    t4: [
      { key: 'deadeye', name: 'Deadeye', effects: [crit(1)] },
      { key: 'piercer', name: 'Piercer', effects: [statBoost('spa', 1.08), statBoost('atk', 1.04)] },
    ],
    t5: {
      key: 'zero-drift',
      name: 'Zero Drift',
      effects: [signature, accuracy(1.1), crit(1, { tag: 'beam' })],
    },
  }),
  tree('marathoner', 'Marathoner', {
    t1: [
      { key: 'big-lungs', name: 'Big Lungs', effects: [pool(3)] },
      { key: 'grit', name: 'Grit', effects: [statBoost('def', 1.03)] },
      { key: 'slow-burn', name: 'Slow Burn', effects: [regen(1)] },
    ],
    t2: [
      { key: 'marathon', name: 'Marathon', effects: [pool(5)], exclusive: 'endure' },
      { key: 'catch-breath', name: 'Catch Breath', effects: [regen(2)], exclusive: 'endure' },
      { key: 'hardened', name: 'Hardened', effects: [immune('frostbite')] },
    ],
    t3: [
      { key: 'last-stand', name: 'Last Stand', effects: [reactive, statBoost('spd', 1.04)] },
      { key: 'iron-will', name: 'Iron Will', effects: [immune('sleep')] },
    ],
    t4: [
      { key: 'bottomless', name: 'Bottomless', effects: [pool(8)] },
      { key: 'second-heart', name: 'Second Heart', effects: [regen(3)] },
    ],
    t5: {
      key: 'undying-ember',
      name: 'Undying Ember',
      effects: [signature, pool(4), regen(2), statBoost('def', 1.05)],
    },
  }),
  tree('trickster', 'Trickster', {
    t1: [
      { key: 'sleight', name: 'Sleight', effects: [costMul(0.95, { category: 'status' })] },
      { key: 'misdirect', name: 'Misdirect', effects: [statBoost('spd', 1.03)] },
      { key: 'slippery', name: 'Slippery', effects: [immune('paralysis')] },
    ],
    t2: [
      { key: 'quick-trick', name: 'Quick Trick', effects: [accuracy(1.06, { category: 'status' })] },
      { key: 'smoke-and-mirrors', name: 'Smoke and Mirrors', effects: [statBoost('def', 1.05)] },
      { key: 'light-fingers', name: 'Light Fingers', effects: [costAdd(-2, { category: 'status' })] },
    ],
    t3: [
      { key: 'turnabout', name: 'Turnabout', effects: [reactive, statBoost('spd', 1.03)] },
      { key: 'sly-opener', name: 'Sly Opener', effects: [priority({ tag: 'interrupt' })] },
    ],
    t4: [
      { key: 'bag-of-tricks', name: 'Bag of Tricks', effects: [costMul(0.85, { category: 'status' })] },
      {
        key: 'vanishing-act',
        name: 'Vanishing Act',
        effects: [statBoost('def', 1.06), statBoost('spd', 1.06)],
      },
    ],
    t5: {
      key: 'grand-illusion',
      name: 'Grand Illusion',
      effects: [signature, priority({ category: 'status' })],
    },
  }),
  tree('chorister', 'Chorister', {
    t1: [
      { key: 'clear-voice', name: 'Clear Voice', effects: [costMul(0.92, { tag: 'sound' })] },
      { key: 'carrying-note', name: 'Carrying Note', effects: [accuracy(1.05, { tag: 'sound' })] },
      { key: 'deep-breath', name: 'Deep Breath', effects: [pool(3)] },
    ],
    t2: [
      { key: 'harmony', name: 'Harmony', effects: [statBoost('spa', 1.05)], exclusive: 'voice' },
      { key: 'war-chant', name: 'War Chant', effects: [statBoost('atk', 1.05)], exclusive: 'voice' },
      { key: 'refrain', name: 'Refrain', effects: [regen(2)] },
    ],
    t3: [
      { key: 'call-and-answer', name: 'Call and Answer', effects: [reactive, costAdd(-2, { tag: 'sound' })] },
      { key: 'wakeful-ear', name: 'Wakeful Ear', effects: [immune('sleep')] },
    ],
    t4: [
      { key: 'crescendo', name: 'Crescendo', effects: [crit(1, { tag: 'sound' })] },
      { key: 'echo-hall', name: 'Echo Hall', effects: [costMul(0.85, { tag: 'sound' })] },
    ],
    t5: {
      key: 'grand-chorus',
      name: 'Grand Chorus',
      effects: [signature, accuracy(1.08, { tag: 'sound' }), pool(5)],
    },
  }),
  tree('predator', 'Predator', {
    t1: [
      { key: 'sharp-teeth', name: 'Sharp Teeth', effects: [costMul(0.92, { tag: 'bite' })] },
      { key: 'stalking', name: 'Stalking', effects: [accuracy(1.03)] },
      { key: 'appetite', name: 'Appetite', effects: [statBoost('atk', 1.03)] },
    ],
    t2: [
      { key: 'locked-jaw', name: 'Locked Jaw', effects: [crit(1, { tag: 'bite' })] },
      { key: 'pack-sense', name: 'Pack Sense', effects: [statBoost('def', 1.04)] },
      { key: 'tireless-chase', name: 'Tireless Chase', effects: [regen(2)] },
    ],
    t3: [
      { key: 'ambush-reflex', name: 'Ambush Reflex', effects: [reactive, statBoost('atk', 1.03)] },
      { key: 'winter-pelt', name: 'Winter Pelt', effects: [immune('frostbite')] },
    ],
    t4: [
      { key: 'apex', name: 'Apex', effects: [statBoost('atk', 1.1)] },
      { key: 'savage', name: 'Savage', effects: [costMul(0.85, { tag: 'bite' })] },
    ],
    t5: {
      key: 'alpha',
      name: 'Alpha',
      effects: [signature, statBoost('atk', 1.08), crit(1, { tag: 'bite' })],
    },
  }),
  tree('charger', 'Charger', {
    t1: [
      { key: 'wind-up', name: 'Wind-Up', effects: [costMul(0.92, { tag: 'charge' })] },
      { key: 'set-feet', name: 'Set Feet', effects: [statBoost('def', 1.03)] },
      { key: 'hold-breath', name: 'Hold Breath', effects: [pool(3)] },
    ],
    t2: [
      { key: 'gathering-force', name: 'Gathering Force', effects: [costAdd(-3, { tag: 'charge' })] },
      { key: 'brace-for-it', name: 'Brace for It', effects: [statBoost('spd', 1.05)] },
      { key: 'big-swing', name: 'Big Swing', effects: [accuracy(1.05, { tag: 'charge' })] },
    ],
    t3: [
      { key: 'release', name: 'Release', effects: [reactive, costAdd(-2, { tag: 'charge' })] },
      { key: 'heavy-landing', name: 'Heavy Landing', effects: [statBoost('atk', 1.06)] },
    ],
    t4: [
      { key: 'overcharge', name: 'Overcharge', effects: [crit(1, { tag: 'charge' })] },
      { key: 'capacitor', name: 'Capacitor', effects: [pool(8)] },
    ],
    t5: {
      key: 'cataclysm',
      name: 'Cataclysm',
      effects: [signature, costMul(0.8, { tag: 'charge' }), statBoost('atk', 1.05), statBoost('spa', 1.05)],
    },
  }),
  tree('siphoner', 'Siphoner', {
    t1: [
      { key: 'taste', name: 'Taste', effects: [costMul(0.92, { tag: 'drain' })] },
      { key: 'draw-sense', name: 'Draw Sense', effects: [accuracy(1.05, { tag: 'drain' })] },
      { key: 'thirst', name: 'Thirst', effects: [regen(1)] },
    ],
    t2: [
      { key: 'long-draw', name: 'Long Draw', effects: [costAdd(-3, { tag: 'drain' })] },
      { key: 'tolerance', name: 'Tolerance', effects: [immune('venom')] },
      { key: 'pale-skin', name: 'Pale Skin', effects: [statBoost('spd', 1.05)] },
    ],
    t3: [
      { key: 'feedback', name: 'Feedback', effects: [reactive, regen(1)] },
      { key: 'hollow', name: 'Hollow', effects: [statBoost('spa', 1.06)] },
    ],
    t4: [
      { key: 'deep-draw', name: 'Deep Draw', effects: [costMul(0.85, { tag: 'drain' })] },
      {
        key: 'clinging-will',
        name: 'Clinging Will',
        effects: [statBoost('def', 1.06), statBoost('spd', 1.06)],
      },
    ],
    t5: {
      key: 'wellspring',
      name: 'Wellspring',
      effects: [signature, regen(3), accuracy(1.05, { tag: 'drain' })],
    },
  }),
] satisfies Raw<ArchetypeDef>[]);
