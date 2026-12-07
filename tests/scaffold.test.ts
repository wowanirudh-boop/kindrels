import { describe, expect, it } from 'vitest';
import { GAME_TITLE } from '../src/contracts/meta';

describe('scaffold', () => {
  it('has the working title', () => {
    expect(GAME_TITLE).toBe('Kindrels: Eight Horizons');
  });
});
