/**
 * The form-art manifest (creature-design §3.3, C18): what the UI needs to lay out a form before
 * its art loads. Built at build time from every family's art module (tools/budget/manifest.mjs)
 * and loaded eagerly at boot as one compact string, about 40 bytes per form.
 */
import type { FormArt, FormArtManifestEntry, SizeClass } from '../../../contracts/art';
import { SIZE_CLASSES } from '../../../contracts/art';
import { type FamilyId, type FormId, familyId, formId } from '../../../contracts/ids';
import { artBounds } from '../../../engine/art-render';

/**
 * A manifest entry plus the within-class `scale`, which display height needs. `scale` is not in
 * the contract's `FormArtManifestEntry` yet (proposed contract addition, reported by T11).
 */
export interface ManifestEntry extends FormArtManifestEntry {
  scale: number;
}

export interface FormArtManifest {
  forms: ReadonlyMap<FormId, ManifestEntry>;
  /** Family id → its art module key in `ART_MODULE_LOADERS` (`./families/<folder>/art.ts`). */
  modules: ReadonlyMap<FamilyId, string>;
}

/** The manifest entry for one form: bounding box and ground anchor in art units. */
export function manifestEntryOf(art: FormArt): ManifestEntry {
  const b = artBounds(art);
  return {
    familyId: art.familyId,
    cls: art.size.cls,
    scale: art.size.scale,
    bbox: [Math.round(b.maxX - b.minX), Math.round(b.maxY - b.minY)],
    // The ground point (0, 0) measured from the bounding box's top-left corner.
    anchor: [Math.round(-b.minX), Math.round(-b.minY)],
    colour: art.palette.base.toUpperCase(),
  };
}

/** The module key of a family's art in `ART_MODULE_LOADERS`. */
export const artModuleKey = (folder: string): string => `./families/${folder}/art.ts`;

/** Manifest format version; bump when the encoding changes. */
export const MANIFEST_FORMAT = 1;

/**
 * Encodes the manifest. Line 1: `v<format>`; line 2: `family:folder` pairs (folder omitted when it
 * equals the id) separated by `;`; then one line per form:
 * `formId,familyIndex,classIndex,scale×100,w,h,anchorX,anchorY,RRGGBB`. Forms are sorted by id.
 */
export function encodeManifest(m: FormArtManifest): string {
  const fams = [...m.modules.keys()].sort();
  const famIndex = new Map(fams.map((f, i) => [f, i]));
  const famLine = fams
    .map((f) => {
      const key = m.modules.get(f) as string;
      return key === artModuleKey(f) ? f : `${f}:${key.slice('./families/'.length, -'/art.ts'.length)}`;
    })
    .join(';');
  const lines = [`v${MANIFEST_FORMAT}`, famLine];
  for (const id of [...m.forms.keys()].sort()) {
    const e = m.forms.get(id) as ManifestEntry;
    const fi = famIndex.get(e.familyId);
    if (fi === undefined) throw new Error(`form ${id}: family ${e.familyId} has no art module`);
    lines.push(
      [
        id,
        fi,
        SIZE_CLASSES.indexOf(e.cls),
        Math.round(e.scale * 100),
        e.bbox[0],
        e.bbox[1],
        e.anchor[0],
        e.anchor[1],
        e.colour.slice(1),
      ].join(','),
    );
  }
  return lines.join('\n');
}

export function decodeManifest(text: string): FormArtManifest {
  const lines = text.split('\n');
  if (lines[0] !== `v${MANIFEST_FORMAT}`) throw new Error(`form-art manifest: unknown format ${lines[0]}`);
  const fams: FamilyId[] = [];
  const modules = new Map<FamilyId, string>();
  for (const part of (lines[1] ?? '').split(';')) {
    if (!part) continue;
    const [id, folder] = part.split(':') as [string, string | undefined];
    const f = familyId(id);
    fams.push(f);
    modules.set(f, artModuleKey(folder ?? id));
  }
  const forms = new Map<FormId, ManifestEntry>();
  for (let i = 2; i < lines.length; i++) {
    const c = (lines[i] as string).split(',');
    if (c.length !== 9) throw new Error(`form-art manifest: bad line ${i + 1}`);
    const fam = fams[Number(c[1])];
    const cls = SIZE_CLASSES[Number(c[2])] as SizeClass | undefined;
    if (!fam || !cls) throw new Error(`form-art manifest: bad line ${i + 1}`);
    forms.set(formId(c[0] as string), {
      familyId: fam,
      cls,
      scale: Number(c[3]) / 100,
      bbox: [Number(c[4]), Number(c[5])],
      anchor: [Number(c[6]), Number(c[7])],
      colour: `#${c[8]}`,
    });
  }
  return { forms, modules };
}

/** Builds the manifest from loaded art modules, keyed by module folder. */
export function buildManifest(
  modules: Iterable<{ folder: string; arts: readonly FormArt[] }>,
): FormArtManifest {
  const forms = new Map<FormId, ManifestEntry>();
  const mods = new Map<FamilyId, string>();
  for (const { folder, arts } of modules) {
    for (const art of arts) {
      if (forms.has(art.formId)) throw new Error(`form-art manifest: duplicate form ${art.formId}`);
      const prev = mods.get(art.familyId);
      if (prev && prev !== artModuleKey(folder))
        throw new Error(`form-art manifest: family ${art.familyId} split across modules`);
      mods.set(art.familyId, artModuleKey(folder));
      forms.set(art.formId, manifestEntryOf(art));
    }
  }
  return { forms, modules: mods };
}
