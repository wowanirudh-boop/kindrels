import { describe, expect, it } from 'vitest';
import { RENDER_OPTIONS } from './renderOptions';

describe('game canvas render options (PERFBAL)', () => {
  it('turns off canvas multisampling, which cost a third of the world frame on software GPUs', () => {
    expect(RENDER_OPTIONS.antialiasGL).toBe(false);
  });
  it('leaves texture filtering alone, so scaled creature art stays smooth', () => {
    expect('antialias' in RENDER_OPTIONS).toBe(false);
    expect('pixelArt' in RENDER_OPTIONS).toBe(false);
  });
});
