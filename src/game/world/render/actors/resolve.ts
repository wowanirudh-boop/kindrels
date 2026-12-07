/**
 * Who looks like what (track C1): maps an NPC or trainer to a character look through its cast
 * id, its role, faction, hall, class, title or id keywords, and its region, with a
 * deterministic fallback. Pure: no Phaser, so it runs in unit tests.
 *
 * Order: cast member → healer / shopkeeper → hall master → faction member → council and
 * champion → mechanical class → title or id keyword → the region's townsfolk.
 */
import { CAST_LOOKS } from '../../../../../content/art/characters/cast';
import { FACTION_LOOKS } from '../../../../../content/art/characters/factions';
import {
  CLASS_LOOKS,
  COUNCIL_LOOK,
  HALL_THEME_LOOKS,
  HALL_TYPE_LOOKS,
  HEALER_LOOK,
  PLAYER_LOOKS,
  REGION_FOLK,
  REGION_MASTER_MARKS,
  SHOPKEEPER_LOOK,
  TITLE_ARCHETYPES,
} from '../../../../../content/art/characters/looks';
import { ELDER_HAIR, HAIR_COLOURS, SKIN_TONES } from '../../../../../content/art/characters/parts';
import type {
  BodyId,
  CharacterLook,
  HairId,
  LookTemplate,
} from '../../../../../content/art/characters/types';
import { hashStr } from '../paint/util';

/** What the resolver knows about a trainer standing in the world. */
export interface TrainerInfo {
  id: string;
  title: string;
  role: string;
  regionId: string;
  classId?: string;
  factionId?: string;
  rivalId?: string;
  name?: string;
  /** The hall's type, for a hall master. */
  hallType?: string;
  /** The hall's philosophy and what it teaches, for a master of a hall without a type. */
  hallTheme?: string;
}

export interface LookContext {
  /** The area's region (or `hub`). */
  regionId?: string;
  trainer?: TrainerInfo;
}

/** Ids whose last word names a thing, not a person: these stay world markers. */
const NOT_PEOPLE = new Set([
  'inscription',
  'core',
  'tent',
  'gate',
  'statue',
  'terminal',
  'plaque',
  'monument',
  'altar',
  'console',
  'board',
  'stone',
  'tablet',
  'crate',
]);

const tokens = (s: string): string[] =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** False for interaction points authored as NPCs (an inscription, a terminal, a tent). */
export function isPerson(npcId: string): boolean {
  const t = tokens(npcId);
  const last = t[t.length - 1] ?? '';
  return !NOT_PEOPLE.has(last);
}

export function playerLook(index = 0): CharacterLook {
  return PLAYER_LOOKS[index] ?? (PLAYER_LOOKS[0] as CharacterLook);
}

/** The index of a player preset by id (the save keeps the id); 0, the default, when unknown. */
export function playerLookIndex(id: string | undefined): number {
  return Math.max(
    0,
    PLAYER_LOOKS.findIndex((l) => l.id === id),
  );
}

const pick = <T>(list: readonly T[], h: number, salt: number): T =>
  list[(((h >>> salt) ^ (h >>> (salt + 7))) >>> 0) % list.length] as T;

/** Hair styles that sit under each kind of headwear without fighting it. */
const SHORT_HAIR: readonly HairId[] = [
  'crop',
  'tousled',
  'swept',
  'bob',
  'curls',
  'ponytail',
  'braids',
  'long',
];

type Variation = {
  /** Vary build among adult, tall and stout. */
  body?: boolean;
  /** Vary the hair style. */
  hair?: boolean;
  /** Recolour the garment from these. */
  cloth?: readonly number[];
};

/** Fills a template's skin and hair colours (and optional variety) from the id's hash. */
export function realise(id: string, t: LookTemplate, v: Variation = {}): CharacterLook {
  const h = hashStr(id);
  let body: BodyId = t.body;
  if (v.body && (body === 'adult' || body === 'tall' || body === 'stout')) {
    body = pick<BodyId>(['adult', 'adult', 'tall', 'stout'], h, 3);
  }
  let hair: HairId = t.hair;
  if (v.hair && hair !== 'bald' && t.headwear !== 'hood' && t.headwear !== 'headwrap') {
    hair = pick(SHORT_HAIR, h, 11);
  }
  const elder = body === 'elder';
  const palette = {
    ...t.palette,
    skin: t.palette.skin ?? pick(SKIN_TONES, h, 0),
    hair: t.palette.hair ?? pick(elder ? ELDER_HAIR : HAIR_COLOURS, h, 5),
    main: v.cloth && v.cloth.length > 0 && (h & 3) !== 0 ? pick(v.cloth, h, 17) : t.palette.main,
  };
  return { id, body, hair, outfit: t.outfit, headwear: t.headwear, accessory: t.accessory, palette };
}

function castFor(npcId: string, trainer?: TrainerInfo): CharacterLook | null {
  if (trainer?.rivalId && CAST_LOOKS[trainer.rivalId]) return CAST_LOOKS[trainer.rivalId] ?? null;
  for (const t of tokens(npcId)) {
    const c = CAST_LOOKS[t];
    if (c) return c;
  }
  if (trainer?.name && ['rival', 'story', 'factionLeader', 'champion'].includes(trainer.role)) {
    for (const t of tokens(trainer.name)) {
      const c = CAST_LOOKS[t];
      if (c) return c;
    }
  }
  return null;
}

function archetypeFor(text: string): LookTemplate | null {
  const s = text.toLowerCase();
  for (const a of TITLE_ARCHETYPES) if (a.words.some((w) => s.includes(w))) return a.look;
  return null;
}

function hallThemeLook(text: string): LookTemplate | undefined {
  const s = text.toLowerCase();
  return HALL_THEME_LOOKS.find((t) => t.words.some((w) => s.includes(w)))?.look;
}

/** The look of an NPC (`null` when the id names a thing rather than a person). */
export function lookFor(npcId: string, ctx: LookContext = {}): CharacterLook | null {
  if (!isPerson(npcId)) return null;
  const tr = ctx.trainer;
  const region = tr?.regionId && tr.regionId !== 'global' ? tr.regionId : (ctx.regionId ?? 'hub');
  const folk = REGION_FOLK[region] ?? REGION_FOLK.hub;
  const cloth = folk?.cloth ?? [];

  const cast = castFor(npcId, tr);
  if (cast) return cast;

  const idText = `${npcId} ${tr?.title ?? ''}`.toLowerCase();
  if (/\b(healer|medic|nurse)\b|-healer|-medic|-nurse/.test(idText)) return realise(npcId, HEALER_LOOK);
  if (/shop|clerk|merchant|vendor/.test(idText) && !tr) return realise(npcId, SHOPKEEPER_LOOK);

  if (tr) {
    if (tr.role === 'hallMaster') {
      const theme = tr.hallType && tr.hallType !== 'normal' ? undefined : hallThemeLook(tr.hallTheme ?? '');
      const t = theme ?? HALL_TYPE_LOOKS[tr.hallType ?? 'normal'] ?? HALL_TYPE_LOOKS.normal;
      if (t) {
        // The region marks its masters: its headwear and prop, and its first cloth colour as trim.
        const mark = REGION_MASTER_MARKS[region];
        const regional: LookTemplate = {
          ...t,
          ...(mark ?? {}),
          palette: { ...t.palette, trim: cloth[0] ?? t.palette.trim },
        };
        return { ...realise(npcId, regional, { hair: true }), rank: 'master' };
      }
    }
    const faction = tr.factionId ? FACTION_LOOKS[tr.factionId] : undefined;
    if (faction) {
      const officer = tr.role === 'factionAdmin' || tr.role === 'factionLeader';
      return realise(npcId, officer ? faction.officer : faction.grunt);
    }
    if (tr.role === 'councillor' || tr.role === 'champion') {
      const t: LookTemplate = {
        ...COUNCIL_LOOK,
        palette: { ...COUNCIL_LOOK.palette, accent: cloth[0] ?? 0xe6dcc0 },
      };
      return { ...realise(npcId, t, { body: true, hair: true }), rank: 'council' };
    }
    const byTitle = archetypeFor(tr.title);
    if (byTitle) return realise(npcId, byTitle, { body: true, hair: true, cloth });
    const byClass = tr.classId ? CLASS_LOOKS[tr.classId] : undefined;
    if (byClass) return realise(npcId, byClass, { body: true, hair: true });
  }
  const byId = archetypeFor(npcId);
  if (byId) return realise(npcId, byId, { body: true, hair: true, cloth });
  const h = hashStr(npcId);
  const t = folk ? pick(folk.folk, h, 9) : HEALER_LOOK;
  return realise(npcId, t, { body: true, hair: true, cloth });
}

/** A stable texture key for a look: equal looks share one baked sheet. */
export function lookKey(look: CharacterLook): string {
  const p = look.palette;
  return [
    look.body,
    look.hair,
    look.outfit,
    look.headwear,
    look.accessory,
    look.rank ?? '',
    ...[p.skin, p.hair, p.main, p.second, p.accent, p.trim, p.shoes].map((c) => c.toString(16)),
  ].join('.');
}
