export const SCAN_ROOTS: string[];
export const EXCLUDED_FILES: string[];
export const MAX_PHRASE: number;
export function sha256(s: string): string;
export function tokens(text: string): string[];
export function camelTokens(text: string): string[];
export function entryForms(entry: string): string[];
export function scanText(text: string, denylist: ReadonlySet<string>): { line: number; hash: string }[];
export function loadDenylist(file?: string | URL): Set<string>;
export function scanRepo(
  root: string,
  denylist?: ReadonlySet<string>,
  roots?: string[],
): { file: string; line: number; hash: string }[];
