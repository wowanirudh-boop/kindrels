// Load the art manifest without importing the full catalog during startup.
import type { FormArtModule } from '../../src/contracts/art';
import type { ArtModuleLoaders } from '../../src/contracts/content';
import { artModuleOf } from './index';

const artLoaders = import.meta.glob('../families/*/art.ts');

export const ART_MODULE_LOADERS: ArtModuleLoaders = Object.freeze(
  Object.fromEntries(
    Object.entries(artLoaders).map(([path, load]) => [
      path.slice(1),
      async (): Promise<FormArtModule> => {
        const mod = artModuleOf(await load());
        if (!mod) throw new Error(`${path} exports no art module`);
        return mod;
      },
    ]),
  ),
);
