import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { BRIEF_LOADERS, CONTENT } from '../../content/index';
import { TYPE_IDS } from '../../src/contracts/ids';
import type { HabitatSlot } from '../../src/contracts/world';
import { STAMINA_COST } from '../../src/engine/battle/core/constants';
import { ABILITY_TEXT, abilityOf } from '../../src/engine/progression/ability';
import { regionPacks } from '../../src/game/campaign/regions';
import { TYPE_STYLES } from '../../src/game/ui/types/typeStyle';

function encounterChance(slots: readonly HabitatSlot[], slot: HabitatSlot): string {
  if (slot.chancePerMille !== undefined) return `${slot.chancePerMille / 10}%`;
  const reserved = slots.reduce((sum, s) => sum + (s.chancePerMille ?? 0), 0);
  const total = slots.reduce((sum, s) => sum + (s.chancePerMille ? 0 : s.weight), 0);
  return `${Math.round((slot.weight / total) * (1000 - reserved)) / 10}%`;
}

export async function buildGuide() {
  const packs = [...regionPacks().values()];
  const regions = packs.map((p) => ({ id: p.id, name: p.def.name }));
  const briefs = new Map<string, string>();
  for (const load of Object.values(BRIEF_LOADERS)) {
    const mod = (await load()) as { brief?: { familyId: string; concept: string } };
    if (mod.brief) briefs.set(mod.brief.familyId, mod.brief.concept);
  }
  const sprite = (id: string) => {
    const path = `public/sprites/${id}.webp`;
    if (!existsSync(path)) throw new Error(`Missing sprite: ${path}`);
    return `../sprites/${id}.webp`;
  };
  const forms = [...CONTENT.forms.values()]
    .sort((a, b) => a.index - b.index)
    .map((f) => {
      const family = CONTENT.families.get(f.familyId);
      if (!family) throw new Error(`Missing family: ${f.familyId}`);
      const members = family.forms.map((id) => {
        const member = CONTENT.forms.get(id);
        if (!member) throw new Error(`Missing form: ${id}`);
        return member;
      });
      const evolutions = members.map((member) => {
        const parent = members.find((candidate) =>
          candidate.evolutions.some((edge) => edge.to === member.id),
        );
        const edge = parent?.evolutions.find((e) => e.to === member.id);
        return {
          id: member.id,
          name: member.name,
          sprite: sprite(member.id),
          fromId: parent?.id ?? null,
          condition: edge
            ? [
                `${edge.ep} EP`,
                ...edge.conditions.map((c) =>
                  Object.entries(c)
                    .map(([k, v]) => (k === 'kind' ? String(v) : `${k}: ${v}`))
                    .join(' '),
                ),
              ].join(', ')
            : '',
        };
      });
      const habitats = packs.flatMap((p) =>
        p.habitats.flatMap((h) =>
          h.slots
            .filter((s) => s.formId === f.id)
            .map((s) => ({
              region: p.def.name,
              habitat: h.biome,
              chance: encounterChance(h.slots, s),
              rarity: s.rarity,
              conditions: [
                h.method,
                h.underground ? 'underground' : '',
                s.periods?.join('/'),
                s.weather?.join('/'),
                `relative level ${s.relLevel.join('–')}`,
              ]
                .filter(Boolean)
                .join(', '),
            })),
        ),
      );
      return {
        index: f.index,
        id: f.id,
        name: f.name,
        familyId: f.familyId,
        stage: f.stage,
        isFinal: f.final,
        legendary: !!f.legendary,
        types: f.types,
        sprite: sprite(f.id),
        stats: { ...f.base, total: Object.values(f.base).reduce((a, b) => a + b, 0) },
        homeRegion: family.homeRegion,
        starterRegion: packs.find((p) => p.starters.choices.includes(f.id))?.id,
        catalogRegions: [...CONTENT.catalogs.values()]
          .filter((c) => [...c.exclusive, ...c.shared].includes(f.id))
          .map((c) => c.regionId),
        obtainedBy: f.obtain.includes('legendary')
          ? 'legendary'
          : f.obtain.includes('wild')
            ? 'wild'
            : 'evolution',
        obtainMethods: f.obtain,
        ability: abilityOf(f),
        abilityText: ABILITY_TEXT[abilityOf(f)],
        captureResistance: f.captureResistance,
        talentPaths: f.talentPaths,
        about: [
          f.final
            ? ''
            : f.stage === 1
              ? `${f.name} grows into ${members.find((m) => m.stage === 2)?.name}.`
              : `${f.name} evolves from ${members.find((m) => m.stage === 1)?.name} and can become ${members
                  .filter((m) => m.final)
                  .map((m) => m.name)
                  .join(' or ')}.`,
          `${f.name} favours ${f.base.atk > f.base.spa ? 'physical' : 'special'} attacks.`,
          briefs.get(f.familyId),
        ]
          .filter(Boolean)
          .join(' '),
        evolutions,
        habitats,
        learnset: f.learnset.map((l) => ({ lv: l.level, moveId: l.moveId })),
      };
    });
  const moves = Object.fromEntries(
    [...CONTENT.moves.values()].map((m) => [
      m.id,
      {
        name: m.name,
        type: m.type,
        category: m.category,
        power: m.power,
        accuracy: m.accuracy,
        stamina: STAMINA_COST[m.staminaTier],
        desc: m.description ?? '',
      },
    ]),
  );
  const types = TYPE_IDS.map((id) => ({ id, color: TYPE_STYLES[id].color, ink: TYPE_STYLES[id].ink }));
  const typeChart = Object.fromEntries(
    TYPE_IDS.map((a) => [a, Object.fromEntries(TYPE_IDS.map((d) => [d, CONTENT.typeChart[a]?.[d] ?? 1]))]),
  );
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  const meta = {
    version: 'v0.91',
    commit,
    counts: {
      forms: forms.length,
      families: CONTENT.families.size,
      finals: forms.filter((f) => f.isFinal).length,
      legendaries: forms.filter((f) => f.legendary && f.isFinal).length,
      moves: CONTENT.moves.size,
      types: types.length,
    },
  };
  writeFileSync(
    'public/field-guide/data.json',
    JSON.stringify({ meta, types, typeChart, regions, moves, forms }),
  );
  console.log(JSON.stringify(meta));
}
