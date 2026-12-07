/**
 * The content registry. Every content module under content/ registers itself: a new file
 * needs no edit here. Data modules load eagerly in sorted path order; family art
 * (`**\/art.ts`) loads lazily per family, so no art is in the initial chunk. Body-plan modules
 * (`art/`) and family briefs (`brief.ts`) are authoring data for tools, not content entries: they
 * stay out of the boot and load on demand through `BRIEF_LOADERS`.
 *
 * `import.meta.glob` works under Vite and Vitest. The engine never imports this file; the
 * game passes `CONTENT` in, and tests build their own database from fixtures.
 */
import type { FormArtModule } from '../src/contracts/art';
import type { ArtModuleLoaders, ContentDb, ContentIssue } from '../src/contracts/content';
import { artModuleOf, buildContentDb } from './_lib';

const dataModules = import.meta.glob(
  [
    './**/*.ts',
    '!./index.ts',
    '!./_lib/**',
    '!./**/*.test.ts',
    '!./**/art.ts',
    '!./**/*.area.ts',
    '!./art/**',
    '!./**/brief.ts',
  ],
  { eager: true },
);

const build = buildContentDb(dataModules);

export const CONTENT: ContentDb = build.db;
/** Problems found while building `CONTENT`; a contract test requires none. */
export const CONTENT_ISSUES: readonly ContentIssue[] = build.issues;

const artLoaders = import.meta.glob('./**/art.ts');

export const ART_MODULE_LOADERS: ArtModuleLoaders = Object.freeze(
  Object.fromEntries(
    Object.entries(artLoaders).map(([path, load]) => [
      path,
      async (): Promise<FormArtModule> => {
        const mod = artModuleOf(await load());
        if (!mod) throw new Error(`${path} exports no art module`);
        return mod;
      },
    ]),
  ),
);

/** Family briefs, on demand (art review and tools); not part of the boot. */
export const BRIEF_LOADERS: Readonly<Record<string, () => Promise<unknown>>> = import.meta.glob(
  './families/*/brief.ts',
);
