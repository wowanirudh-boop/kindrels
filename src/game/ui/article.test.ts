import { describe, expect, it } from 'vitest';
import { article, withArticle } from './article';

describe('a or an (FIX-DIALOGUE)', () => {
  it('takes "an" before a vowel', () => {
    expect(withArticle('Artificer')).toBe('an Artificer');
    expect(withArticle('Beastmaster')).toBe('a Beastmaster');
    expect(article('Orb')).toBe('an');
    expect(article('  ember stone')).toBe('an');
  });
});
