import { describe, expect, it } from 'vitest';
import type { RegionId } from '../../src/contracts/ids';
import { sha256 } from '../namescan/scan.mjs';
import { checkNames, editDistance, firstSyllable, type NameEntry, syllables } from './names';
import { briefNameEntries } from './sources';

const e = (
  name: string,
  familyId: string,
  stage: 1 | 2 | 3 = 1,
  regions: RegionId[] = ['tidewater'],
): NameEntry => ({
  name,
  formId: name.toLowerCase(),
  familyId,
  stage,
  regions,
});
const rulesOf = (entries: NameEntry[], o = {}) =>
  checkNames(entries, { denylist: new Set(), ...o }).map((i) => i.rule);

describe('name checker', () => {
  it('helpers', () => {
    expect(editDistance('brimbub', 'brimboil')).toBe(3);
    expect(syllables('Spirewhal')).toBe(2);
    expect(syllables('Pennantom')).toBe(3);
    expect(syllables('Grovescarab')).toBe(3);
    expect(firstSyllable('Brimboil')).toBe('brim');
    expect(firstSyllable('Duneloop')).toBe('du');
  });

  it('accepts a well-formed family', () => {
    expect(rulesOf([e('Tovalim', 'tova'), e('Tovaldrin', 'tova', 2)])).toEqual([]);
  });

  it('enforces letters, length, syllables and pronounceability', () => {
    expect(rulesOf([e('Tov-a', 'a')])).toContain('letters');
    expect(rulesOf([e('Tova', 'a')])).toContain('length');
    expect(rulesOf([e('Tovalimbaron', 'a')])).toContain('length');
    expect(rulesOf([e('Glimp', 'a')])).toContain('syllables');
    expect(rulesOf([e('Tovalimaru', 'a')])).toContain('syllables');
    expect(rulesOf([e('Strkzwobin', 'a')])).toContain('pronounceable');
    expect(rulesOf([e('Tooovarn', 'a')])).toContain('pronounceable');
  });

  it('enforces distance, prefixes, family sound and region first syllables', () => {
    expect(rulesOf([e('Tovalim', 'a'), e('Tovalin', 'b')])).toContain('distance');
    expect(rulesOf([e('Tovalim', 'a')], { reserved: ['Tovalum'] })).toContain('distance');
    expect(rulesOf([e('Marlobin', 'a'), e('Marlowest', 'b')])).toContain('prefix');
    expect(rulesOf([e('Tovalim', 'a'), e('Gristomb', 'a', 2)])).toContain('family-sound');
    expect(rulesOf([e('Tovalim', 'a'), e('Toverash', 'b')])).toContain('first-syllable');
    expect(rulesOf([e('Tovalim', 'a'), e('Toverash', 'b', 1, ['fjord'])])).not.toContain('first-syllable');
    expect(rulesOf([e('Tovalim', 'a'), e('Tovalim', 'b')])).toContain('duplicate');
  });

  it('allows at most one diminutive stage-1 name in five', () => {
    const ok = ['Barnpip', 'Corvaso', 'Delmorin', 'Fenwarra', 'Gulvetta'].map((n, i) =>
      e(n, `f${i}`, 1, [REGIONS[i] as RegionId]),
    );
    expect(rulesOf(ok)).not.toContain('diminutive');
    const two = [...ok.slice(0, 4), e('Gulvelet', 'f9', 1, ['canopy'])];
    expect(rulesOf(two)).toContain('diminutive');
  });

  it('runs every name through the hashed franchise-name scan', () => {
    expect(rulesOf([e('Tovalim', 'a')], { denylist: new Set([sha256('tovalim')]) })).toContain('name-scan');
  });

  it('pilot names: only the shared-morpheme rule fails (reported, not gated)', () => {
    const issues = checkNames(briefNameEntries());
    expect(issues.filter((i) => i.rule !== 'family-sound')).toEqual([]);
  });
});

const REGIONS = ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy'];
