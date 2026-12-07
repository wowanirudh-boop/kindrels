import type { Provenance } from '../../../src/contracts/provenance';

/** Provenance shared by the fixture content. */
export const FIXTURE_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'tests/fixtures/content',
  briefVersion: 1,
  reviewedBatch: 'fixtures',
  date: '2026-12-07',
};
