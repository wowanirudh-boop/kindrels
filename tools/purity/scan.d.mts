export const PURE_ROOTS: string[];
export const BANNED: { re: RegExp; why: string }[];
export function scanText(text: string): { line: number; why: string }[];
export function scanRoots(root: string, roots?: string[]): { file: string; line: number; why: string }[];
