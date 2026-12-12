/** The game's form-art manifest and art library (eager manifest, lazy family art). */
import { ART_MODULE_LOADERS } from '../../../../content/_lib/artLoaders';
import type { FormArtManifestEntry } from '../../../contracts/art';
import type { FormId } from '../../../contracts/ids';
import { ArtLibrary } from './bakery';
import { decodeManifest, type FormArtManifest } from './manifest';
import { FORM_ART_MANIFEST_TEXT } from './manifest.generated';

let manifest: FormArtManifest | undefined;
let library: ArtLibrary | undefined;

/** The manifest built at build time from every family's art (decoded once). */
export function gameArtManifest(): FormArtManifest {
  manifest ??= decodeManifest(FORM_ART_MANIFEST_TEXT);
  return manifest;
}

/** creature-design §4: the manifest as a record, for layout and placeholders. */
export function formArtManifest(): Record<FormId, FormArtManifestEntry> {
  return Object.fromEntries(gameArtManifest().forms) as Record<FormId, FormArtManifestEntry>;
}

export function gameArtLibrary(): ArtLibrary {
  library ??= new ArtLibrary(gameArtManifest(), ART_MODULE_LOADERS);
  return library;
}
