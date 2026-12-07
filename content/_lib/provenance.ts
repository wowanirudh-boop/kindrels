import type { Provenance } from '../../src/contracts/provenance';

const METHODS: readonly string[] = ['code-vector', 'code-generated', 'hand-written'];
const AUTHORS: readonly string[] = ['assistant', 'owner'];
const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const nonEmpty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** What is wrong with a provenance record; empty when it is complete (design document §26). */
export function provenanceProblems(p: unknown): string[] {
  if (typeof p !== 'object' || p === null) return ['provenance is missing'];
  const r = p as Partial<Record<keyof Provenance, unknown>>;
  const out: string[] = [];
  if (!METHODS.includes(r.method as string)) out.push('method');
  if (!AUTHORS.includes(r.author as string)) out.push('author');
  if (!nonEmpty(r.brief)) out.push('brief');
  if (!(Number.isInteger(r.briefVersion) && (r.briefVersion as number) >= 1)) out.push('briefVersion');
  if (!nonEmpty(r.reviewedBatch)) out.push('reviewedBatch');
  if (!(typeof r.date === 'string' && ISO_DATE.test(r.date))) out.push('date');
  return out.length ? [`provenance is incomplete: ${out.join(', ')}`] : [];
}
