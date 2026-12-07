export const REWRITE_ROOTS: string[];
export const CHECK_ROOTS: string[];
export function renameInText(text: string, oldId: string, newId: string): { text: string; count: number };
export function validatePairs(pairs: [string, string][]): string[];
export function leftovers(
  root: string,
  oldIds: string[],
  roots?: string[],
): { file: string; line: number; id: string }[];
export function renameIds(
  root: string,
  pairs: [string, string][],
  roots?: string[],
): { moved: string[]; changed: string[] };
export function main(argv: string[], root?: string): number;
