import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { RASTER_SPRITES } from '../../../src/game/art/rasterSprites.generated';

it('ships a battle sprite and a menu icon for every form', () => {
  expect(Object.keys(RASTER_SPRITES).sort()).toEqual([...CONTENT.forms.keys()].sort());
  for (const id of CONTENT.forms.keys()) {
    for (const folder of ['public/sprites', 'public/sprites/icons']) {
      const file = `${folder}/${id}.webp`;
      const bytes = readFileSync(file);
      expect(bytes.toString('ascii', 0, 4), file).toBe('RIFF');
      expect(bytes.toString('ascii', 8, 12), file).toBe('WEBP');
      expect(bytes.readUInt32LE(4) + 8, file).toBe(bytes.length);
    }
  }
});
