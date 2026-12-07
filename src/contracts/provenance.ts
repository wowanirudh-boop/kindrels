/**
 * Provenance for every authored asset (design document §26; REVIEW.md C20: the union of
 * the architecture and creature-design fields). A contract test fails if any is missing.
 */
export interface Provenance {
  /** How the asset was made. All creature art is code-drawn vector art (owner decision v0.54). */
  method: 'code-vector' | 'code-generated' | 'hand-written';
  author: 'assistant' | 'owner';
  /** The brief it was made from, e.g. a family id or a document path. */
  brief: string;
  briefVersion: number;
  /** The review batch that accepted it, e.g. 'pilot-a'; 'unreviewed' until a review passes. */
  reviewedBatch: string;
  /** ISO date, yyyy-mm-dd. */
  date: string;
}
