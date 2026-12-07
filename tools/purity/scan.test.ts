import { describe, expect, it } from 'vitest';
import { scanRoots, scanText } from './scan.mjs';

describe('purity scan', () => {
  it('flags ambient randomness and clocks', () => {
    expect(scanText('const r = Math.random();')).toHaveLength(1);
    expect(scanText('const t = Date.now();\nconst p = performance.now();')).toHaveLength(2);
    expect(scanText('crypto.getRandomValues(buf)')).toHaveLength(1);
  });

  it('ignores comments', () => {
    expect(scanText('// never call Math.random here')).toHaveLength(0);
    expect(scanText(' * Math.random is banned')).toHaveLength(0);
  });

  it('finds nothing in the pure layers of this repository', () => {
    expect(scanRoots(process.cwd())).toEqual([]);
  });
});
