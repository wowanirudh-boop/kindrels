/**
 * Battle fixtures: the art fixtures of the staging tests (the pilot forms from xs to xl, plus
 * stub art for shapes the pilot does not have: 4:1, 1:3, xl at scale 1.1 and colossal) and the
 * fixture battle `?scene=battle-fixture` plays, built through T13's launcher from a fixture
 * request. The 12 pilot families are the only real creature art; stats, levels and move sets
 * here are fixture values, not content.
 */
import type {
  BattleData,
  BattleFormat,
  BattleKind,
  BattleKindrel,
  BattleRequest,
  BattleSetup,
  SideSetup,
} from '../../contracts/battle';
import type { RegionId } from '../../contracts/ids';
import {
  type CallId,
  callId,
  type FormId,
  familyId,
  formId,
  type ItemId,
  itemId,
  type KindrelUid,
  type MoveId,
  type TypeId,
  trainerId,
} from '../../contracts/ids';
import type { ItemDef } from '../../contracts/item';
import type { MoveDef, PlayerCombo } from '../../contracts/move';
import { STAMINA_POOL, statsAt } from '../../engine/battle/core';
import { type BattleFeatureOptions, presetIdFor } from '../../engine/battle/features';
import type { ManifestEntry } from '../art/bake/manifest';
import { buildBattleSetup, type LaunchDeps } from './launcher';

// ---- art fixtures --------------------------------------------------------------------------

export interface StubArt {
  entry: ManifestEntry;
  /** How the stub is drawn. */
  shape: 'wide' | 'tall' | 'round';
}

const stub = (
  cls: ManifestEntry['cls'],
  scale: number,
  w: number,
  h: number,
  colour: string,
  shape: StubArt['shape'],
): StubArt => ({
  entry: { familyId: familyId('stub'), cls, scale, bbox: [w, h], anchor: [Math.round(w / 2), h], colour },
  shape,
});

/** Stub art for the extreme shapes and sizes the pilot lacks (layout fixtures, not creatures). */
export const STUB_ARTS: Readonly<Record<string, StubArt>> = {
  'stub-wide': stub('l', 1, 240, 60, '#5C8F6B', 'wide'),
  'stub-tall': stub('m', 1, 80, 240, '#7C6BA8', 'tall'),
  'stub-xl-big': stub('xl', 1.1, 230, 200, '#B5683D', 'round'),
  'stub-colossal': stub('colossal', 1.1, 236, 240, '#3E6E8E', 'round'),
};

export const isStubForm = (id: string): boolean => id in STUB_ARTS;

/** The staging fixtures: xs to xl from the pilot, then the stubs. */
export const ART_FIXTURE_IDS: readonly string[] = [
  'brimbub', // xs
  'kiteray', // s
  'grovescarab', // m
  'mangrovern', // l
  'spirewhal', // xl
  'vaultmanta', // xl, floating (ground below the art)
  'stub-wide', // 4:1
  'stub-tall', // 1:3
  'stub-xl-big', // xl at scale 1.1
  'stub-colossal', // colossal at scale 1.1
];

/** Display names of the pilot forms (the form catalog has no names yet). */
export const FORM_NAMES: Readonly<Record<string, string>> = {
  brimbub: 'Brimbub',
  brimboil: 'Brimboil',
  curlguard: 'Curlguard',
  platefist: 'Platefist',
  dripseed: 'Dripseed',
  stiltsprout: 'Stiltsprout',
  mangrovern: 'Mangrovern',
  echolet: 'Echolet',
  choirwing: 'Choirwing',
  hushfang: 'Hushfang',
  kiteray: 'Kiteray',
  raydrake: 'Raydrake',
  vaultmanta: 'Vaultmanta',
  narwee: 'Narwee',
  spirewhal: 'Spirewhal',
  nutgrub: 'Nutgrub',
  seedroller: 'Seedroller',
  grovescarab: 'Grovescarab',
  puffwick: 'Puffwick',
  beaconbill: 'Beaconbill',
  raggard: 'Raggard',
  pennantom: 'Pennantom',
  sandsift: 'Sandsift',
  duneloop: 'Duneloop',
  starcoil: 'Starcoil',
  slateling: 'Slateling',
  ledgehorn: 'Ledgehorn',
  tierback: 'Tierback',
  zapsand: 'Zapsand',
  glasstorm: 'Glasstorm',
  'stub-wide': 'Longstub',
  'stub-tall': 'Tallstub',
  'stub-xl-big': 'Bigstub',
  'stub-colossal': 'Hugestub',
};

const FORM_TYPES: Readonly<Record<string, readonly TypeId[]>> = {
  brimboil: ['fire', 'poison'],
  glasstorm: ['rock', 'electric'],
  stiltsprout: ['grass', 'water'],
  pennantom: ['ghost', 'air'],
  spirewhal: ['water', 'ice'],
  hushfang: ['dark'],
  seedroller: ['bug', 'grass'],
  vaultmanta: ['dragon', 'air'],
  dripseed: ['grass'],
  kiteray: ['dragon'],
};

// ---- battle fixtures -----------------------------------------------------------------------

const ITEM = (
  id: string,
  name: string,
  kind: ItemDef['kind'],
  description: string,
  effects: ItemDef['effects'],
): ItemDef => ({
  id: itemId(id),
  name,
  kind,
  description,
  effects,
  consumable: true,
});

/** Fixture items (the item catalog is empty until creatures-progression adds it). */
export const FIXTURE_ITEMS: readonly ItemDef[] = [
  ITEM('fixture-tonic', 'Tonic', 'healing', 'Restores half of the HP.', [{ kind: 'heal', num: 1, den: 2 }]),
  ITEM('fixture-revival', 'Revival', 'healing', 'Revives a fainted Kindrel with half its HP.', [
    { kind: 'revive', num: 1, den: 2 },
  ]),
  ITEM('fixture-orb', 'Orb', 'orb', 'A plain capture orb.', []),
];
export const FIXTURE_ITEM_MAP: ReadonlyMap<ItemId, ItemDef> = new Map(FIXTURE_ITEMS.map((i) => [i.id, i]));

export const FIXTURE_CALLS: readonly CallId[] = [
  callId('analyse'),
  callId('focus'),
  callId('rally'),
  callId('withdraw'),
];

/** The fixture features: fixture items, and a capture that always has middling odds. */
export const FIXTURE_FEATURES: BattleFeatureOptions = {
  items: FIXTURE_ITEM_MAP,
  capture: () => ({
    resistance: 1,
    orbQuality: 1,
    orbSpecialtyFits: false,
    classBonus: 0,
    trainerCapability: 1000,
    knowledge: 0,
  }),
};

/** Four moves for a Kindrel of these types: damaging moves of its types first, then one status move. */
export function fixtureMoves(types: readonly TypeId[], moves: ReadonlyMap<MoveId, MoveDef>): MoveId[] {
  const all = [...moves.values()].sort((a, b) => a.learnTier - b.learnTier || a.id.localeCompare(b.id));
  const out: MoveId[] = [];
  const add = (m: MoveDef | undefined) => {
    if (m && !out.includes(m.id) && out.length < 4) out.push(m.id);
  };
  const damaging = (t: TypeId) =>
    all.filter((m) => m.type === t && m.category !== 'status' && m.target === 'foe');
  const [t1, t2] = types;
  if (t1) for (const m of damaging(t1).slice(0, 2)) add(m);
  if (t2) add(damaging(t2)[0]);
  add(all.find((m) => types.includes(m.type) && m.category === 'status'));
  for (const m of all) if (m.category !== 'status' && m.target === 'foe') add(m);
  return out;
}

/** A basic combo whose two components are in this move set, if the catalog has one. */
function fixtureCombo(moveIds: readonly MoveId[], data: BattleData): PlayerCombo[] {
  for (const c of data.combos.values()) {
    const [a, b] = c.components as [MoveId, MoveId];
    if (moveIds.includes(a) && moveIds.includes(b))
      return [{ comboId: c.id, name: c.name, components: [a, b], tier: 1, masteryPts: 0 }];
  }
  return [];
}

/** A fixture Kindrel. */
export function fixtureKindrel(form: string, uid: string, level: number, data: BattleData): BattleKindrel {
  const types = FORM_TYPES[form] ?? ['normal'];
  const stats = statsAt({ hp: 80, atk: 80, def: 70, spa: 80, spd: 70, spe: 70 }, level);
  const moves = fixtureMoves(types, data.moves);
  return {
    uid: uid as KindrelUid,
    formId: formId(form),
    level,
    types,
    stats,
    hp: stats.hp,
    status: null,
    stamina: STAMINA_POOL,
    staminaMax: STAMINA_POOL,
    moves: moves.map((moveId) => ({ moveId })),
    combos: fixtureCombo(moves, data),
    talents: [],
    expertise: { [types[0] as TypeId]: 0.12 },
  };
}

export interface FixtureOptions {
  format: BattleFormat;
  kind: Extract<BattleKind, 'trainer' | 'wild'>;
  seed: number;
  /** The player's lead starts with this much stamina (to show disabled Moves). */
  leadStamina?: number;
  /**
   * The opposing trainers' ids (default: the fixture rival). Any id works: one in the trainer
   * data dresses its bust as in the overworld, others are dressed by their id's words. A second
   * id needs the doubles format and is ignored otherwise.
   */
  trainerIds?: readonly string[];
  /** A cooperative partner on the player's side (doubles only; ignored in singles). */
  allyId?: string;
  /** The foe's lead starts with this much HP (to reach a faint and the switch offer fast). */
  foeLeadHp?: number;
}

export const FIXTURE_TRAINER = trainerId('fixture-rival');
export const FIXTURE_PLAYER_TEAM = ['glasstorm', 'brimboil', 'stiltsprout', 'pennantom'];
export const FIXTURE_FOE_TEAM = ['spirewhal', 'hushfang', 'seedroller'];
export const FIXTURE_WILD = 'vaultmanta';

function fixtureTrainers(o: FixtureOptions) {
  const ids = (o.trainerIds ?? []).filter(Boolean).slice(0, o.format === 'doubles' ? 2 : 1);
  return ids.length > 0 ? ids.map((id) => trainerId(id)) : [FIXTURE_TRAINER];
}

/** The fixture request (C9) and its setup, through the launcher. */
export function fixtureBattle(
  o: FixtureOptions,
  data: BattleData,
): { request: BattleRequest; setup: BattleSetup } {
  const request: BattleRequest = {
    kind: o.kind,
    format: o.format,
    rulesPreset: presetIdFor(o.kind),
    environment: { weather: 'clear' },
    ...(o.kind === 'wild'
      ? {
          wild: {
            formId: formId(FIXTURE_WILD),
            level: 16,
            regionId: 'starwell' as RegionId,
            areaId: 'fixture' as never,
            habitatId: 'fixture' as never,
            climate: 'temperate' as never,
            weather: 'clear',
            period: 'day',
          },
        }
      : { trainerIds: fixtureTrainers(o) }),
    ...(o.kind === 'trainer' && o.allyId && o.format === 'doubles'
      ? { allyTrainerId: trainerId(o.allyId) }
      : {}),
  };
  const deps: LaunchDeps = {
    seed: o.seed,
    player: {
      trainerId: trainerId('fixture-player'),
      roster: FIXTURE_PLAYER_TEAM.map((f, i) => {
        const k = fixtureKindrel(f, `p${i}-${f}`, 18, data);
        return i === 0 && o.leadStamina !== undefined ? { ...k, stamina: o.leadStamina } : k;
      }),
      callIds: [...FIXTURE_CALLS],
      items: {
        [itemId('fixture-tonic')]: 2,
        [itemId('fixture-revival')]: 1,
        [itemId('fixture-orb')]: 3,
      },
    },
    trainerSide: (id): SideSetup => ({
      trainerId: id,
      // Two trainers on one side need distinct uids; the default rival keeps its plain ones.
      roster: FIXTURE_FOE_TEAM.map((f, i) =>
        fixtureKindrel(f, `${id === FIXTURE_TRAINER ? '' : `${id}-`}f${i}-${f}`, 17, data),
      ),
      controllers: [`npc:${id}`],
      callIds: [callId('rally')],
    }),
    wildSide: (enc): SideSetup => ({
      roster: [fixtureKindrel(enc.formId, `w-${enc.formId}`, enc.level, data)],
      controllers: ['wild'],
      callIds: [],
    }),
  };
  const setup = buildBattleSetup(request, deps);
  const foeLead = setup.sides[1].roster[0];
  if (o.foeLeadHp !== undefined && foeLead) foeLead.hp = Math.max(1, Math.min(foeLead.stats.hp, o.foeLeadHp));
  // A tired lead only stays tired if the rules carry stamina into the battle.
  if (o.leadStamina !== undefined)
    return { request, setup: { ...setup, rules: { ...setup.rules, carryStamina: true } } };
  return { request, setup };
}

/** The display name of a form. */
export const nameOfForm = (id: FormId | string): string => FORM_NAMES[id] ?? id;
